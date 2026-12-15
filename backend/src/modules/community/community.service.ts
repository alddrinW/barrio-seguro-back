import crypto from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database.js";
import { ENV } from "../../config/env.js";
import { Actor, isStaffOfSector, isSuperadmin, requireSectorScope } from "../../utils/access.js";
import { badRequest, conflict, forbidden, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";
import { pageArgs, pageMeta } from "../../utils/pagination.js";

function assertSameSector(actor: Actor, sectorId: string, what: string) {
  if (!isSuperadmin(actor) && actor.sectorId !== sectorId) throw forbidden(`No tiene acceso a ${what} de otro sector`);
}

export class CommunityService {
  // --- GRUPOS (RF-33) ---
  static async createGroup(actor: Actor, data: { name: string; description?: string; category?: string }, ip?: string) {
    const group = await prisma.communityGroup.create({
      data: { sectorId: actor.sectorId, name: data.name, description: data.description, category: data.category ?? "COMISION" }
    });
    await audit(prisma, { sectorId: actor.sectorId, userId: actor.userId, action: "CREACION_GRUPO", entity: "CommunityGroup", entityId: group.id, ipAddress: ip });
    return group;
  }

  static async listGroups(actor: Actor, q: any) {
    const sectorId = requireSectorScope(actor, q.sectorId);
    const where: Prisma.CommunityGroupWhereInput = { sectorId };
    if (q.category) where.category = q.category;
    if (q.isActive) where.isActive = q.isActive === "true";
    if (q.search) where.name = { contains: q.search, mode: "insensitive" };
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.communityGroup.findMany({
        where, skip, take, orderBy: { name: "asc" },
        include: {
          members: { include: { user: { select: { id: true, firstName: true, lastName: true, role: true } } } },
          _count: { select: { members: true } }
        }
      }),
      prisma.communityGroup.count({ where })
    ]);
    return { items, pagination: pageMeta(total, page, limit) };
  }

  static async getGroup(actor: Actor, id: string) {
    const group = await prisma.communityGroup.findUnique({
      where: { id },
      include: {
        members: { include: { user: { select: { id: true, firstName: true, lastName: true, role: true } } }, orderBy: { joinedAt: "asc" } },
        _count: { select: { members: true } }
      }
    });
    if (!group) throw notFound("Grupo no encontrado");
    assertSameSector(actor, group.sectorId, "grupos");
    return { ...group, isMember: group.members.some((m) => m.userId === actor.userId) };
  }

  static async updateGroup(actor: Actor, id: string, data: any, ip?: string) {
    const group = await prisma.communityGroup.findUnique({ where: { id } });
    if (!group) throw notFound("Grupo no encontrado");
    if (!isStaffOfSector(actor, group.sectorId)) throw forbidden("Solo la directiva del sector puede editar el grupo");
    const updated = await prisma.communityGroup.update({ where: { id }, data });
    await audit(prisma, {
      sectorId: group.sectorId, userId: actor.userId, action: "EDICION_GRUPO", entity: "CommunityGroup", entityId: id, ipAddress: ip,
      details: { fields: Object.keys(data) }
    });
    return updated;
  }

  // --- ANUNCIOS (RF-36) ---
  static async createNotice(actor: Actor, data: { title: string; content: string; isPinned?: boolean; expiresAt?: string }, ip?: string) {
    const notice = await prisma.communityNotice.create({
      data: {
        sectorId: actor.sectorId,
        authorId: actor.userId,
        title: data.title,
        content: data.content,
        isPinned: data.isPinned ?? false,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null
      }
    });
    await audit(prisma, { sectorId: actor.sectorId, userId: actor.userId, action: "PUBLICACION_ANUNCIO", entity: "CommunityNotice", entityId: notice.id, ipAddress: ip });
    return notice;
  }

  static async listNotices(actor: Actor, q: any) {
    const sectorId = requireSectorScope(actor, q.sectorId);
    const where: Prisma.CommunityNoticeWhereInput = { sectorId };
    if (q.pinned) where.isPinned = q.pinned === "true";
    const showExpired = q.includeExpired === "true" && isStaffOfSector(actor, sectorId);
    if (!showExpired) where.OR = [{ expiresAt: null }, { expiresAt: { gt: new Date() } }];
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.communityNotice.findMany({ where, skip, take, orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }] }),
      prisma.communityNotice.count({ where })
    ]);
    return { items, pagination: pageMeta(total, page, limit) };
  }

  // --- CONSULTAS Y VOTACIONES (RF-35, RN-06) ---
  static async createPoll(
    actor: Actor,
    data: { title: string; description?: string; pollType?: string; closingDate: string; options: string[] },
    ip?: string
  ) {
    if (new Date(data.closingDate) <= new Date()) throw badRequest("La fecha de cierre debe ser futura");
    if (new Set(data.options.map((o) => o.toLowerCase())).size !== data.options.length) throw badRequest("Las opciones no pueden repetirse");
    const poll = await prisma.communityPoll.create({
      data: {
        sectorId: actor.sectorId,
        createdById: actor.userId,
        title: data.title,
        description: data.description,
        pollType: data.pollType ?? "BINARIA",
        closingDate: new Date(data.closingDate),
        status: "ABIERTA",
        options: { create: data.options.map((text) => ({ text, votesCount: 0 })) }
      },
      include: { options: true }
    });
    await audit(prisma, { sectorId: actor.sectorId, userId: actor.userId, action: "CREACION_CONSULTA", entity: "CommunityPoll", entityId: poll.id, ipAddress: ip });
    return poll;
  }

  private static effectiveStatus(p: { status: string; closingDate: Date }) {
    return p.status === "ABIERTA" && p.closingDate <= new Date() ? "CERRADA" : p.status;
  }

  static async listPolls(actor: Actor, q: any) {
    const sectorId = requireSectorScope(actor, q.sectorId);
    const where: Prisma.CommunityPollWhereInput = { sectorId };
    if (q.status === "ABIERTA") Object.assign(where, { status: "ABIERTA", closingDate: { gt: new Date() } });
    else if (q.status === "CERRADA") where.OR = [{ status: "CERRADA" }, { status: "ABIERTA", closingDate: { lte: new Date() } }];
    else if (q.status) where.status = q.status;
    const { skip, take, page, limit } = pageArgs(q);
    const [polls, total] = await Promise.all([
      prisma.communityPoll.findMany({
        where, skip, take, orderBy: { createdAt: "desc" },
        include: {
          options: { select: { id: true, text: true } },
          voteRecords: { where: { userId: actor.userId }, select: { id: true } },
          _count: { select: { voteRecords: true } }
        }
      }),
      prisma.communityPoll.count({ where })
    ]);
    return {
      items: polls.map(({ voteRecords, _count, ...p }) => ({
        ...p,
        status: CommunityService.effectiveStatus(p),
        hasVoted: voteRecords.length > 0,
        totalVotes: _count.voteRecords
      })),
      pagination: pageMeta(total, page, limit)
    };
  }

  static async getPoll(actor: Actor, id: string) {
    const poll = await prisma.communityPoll.findUnique({
      where: { id },
      include: {
        options: { select: { id: true, text: true } },
        voteRecords: { where: { userId: actor.userId }, select: { receiptCode: true, votedAt: true } },
        _count: { select: { voteRecords: true } }
      }
    });
    if (!poll) throw notFound("Consulta no encontrada");
    assertSameSector(actor, poll.sectorId, "consultas");
    const { voteRecords, _count, ...rest } = poll;
    return {
      ...rest,
      status: CommunityService.effectiveStatus(poll),
      hasVoted: voteRecords.length > 0,
      myReceipt: voteRecords[0] ?? null, // comprobante sin revelar la opcion elegida
      totalVotes: _count.voteRecords
    };
  }

  static async votePoll(pollId: string, actor: Actor, optionId: string) {
    const poll = await prisma.communityPoll.findUnique({ where: { id: pollId } });
    if (!poll) throw notFound("Consulta no encontrada");
    assertSameSector(actor, poll.sectorId, "consultas");
    if (poll.status !== "ABIERTA" || new Date() > poll.closingDate) {
      throw { statusCode: 410, message: "El periodo de votacion ha concluido" };
    }
    const option = await prisma.pollOption.findFirst({ where: { id: optionId, pollId } });
    if (!option) throw badRequest("La opcion no pertenece a esta consulta");

    const existingVote = await prisma.pollVoteRecord.findUnique({ where: { pollId_userId: { pollId, userId: actor.userId } } });
    if (existingVote) throw conflict("El vecino ya ha emitido su voto en esta consulta (Regla RN-06: 1 voto por persona)");

    const receiptCode = `VOT-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
    const vote = await prisma.$transaction(async (tx) => {
      const record = await tx.pollVoteRecord.create({ data: { pollId, userId: actor.userId, optionId, receiptCode } });
      await tx.pollOption.update({ where: { id: optionId }, data: { votesCount: { increment: 1 } } });
      return record;
    });
    return { pollId, receiptCode: vote.receiptCode, votedAt: vote.votedAt };
  }

  /** Solo agregados: nunca se expone quien voto por que opcion */
  static async getPollResults(actor: Actor, pollId: string) {
    const poll = await prisma.communityPoll.findUnique({
      where: { id: pollId },
      include: { options: true, _count: { select: { voteRecords: true } } }
    });
    if (!poll) throw notFound("Consulta no encontrada");
    assertSameSector(actor, poll.sectorId, "consultas");
    const totalVotes = poll._count.voteRecords;
    return {
      pollId: poll.id,
      title: poll.title,
      status: CommunityService.effectiveStatus(poll),
      statusReason: poll.statusReason,
      closingDate: poll.closingDate,
      totalVotes,
      results: poll.options.map((opt) => ({
        id: opt.id,
        text: opt.text,
        votesCount: opt.votesCount,
        percentage: totalVotes > 0 ? parseFloat(((opt.votesCount / totalVotes) * 100).toFixed(1)) : 0
      }))
    };
  }

  static async updatePollStatus(actor: Actor, id: string, data: { status: "ANULADA" | "CERRADA"; reason: string }, ip?: string) {
    const poll = await prisma.communityPoll.findUnique({ where: { id } });
    if (!poll) throw notFound("Consulta no encontrada");
    if (!isStaffOfSector(actor, poll.sectorId)) throw forbidden("Solo la directiva del sector puede cambiar el estado de la consulta");
    if (poll.status === "ANULADA") throw conflict("La consulta ya fue anulada");
    if (data.status === "CERRADA" && poll.status !== "ABIERTA") throw conflict("Solo se puede cerrar una consulta abierta");
    const updated = await prisma.communityPoll.update({
      where: { id },
      data: { status: data.status, statusReason: data.reason, statusChangedAt: new Date(), statusChangedById: actor.userId }
    });
    await audit(prisma, {
      sectorId: poll.sectorId, userId: actor.userId, action: data.status === "ANULADA" ? "ANULACION_CONSULTA" : "CIERRE_CONSULTA",
      entity: "CommunityPoll", entityId: id, ipAddress: ip, details: { from: poll.status, reason: data.reason }
    });
    return updated;
  }

  // --- SOLICITUDES DE INFRAESTRUCTURA (RF-37) ---
  static async createInfrastructureRequest(actor: Actor, data: any, ip?: string) {
    const request = await prisma.infrastructureRequest.create({
      data: {
        sectorId: actor.sectorId,
        createdById: actor.userId,
        title: data.title,
        description: data.description,
        category: data.category,
        latitude: data.latitude,
        longitude: data.longitude,
        referenceUrl: data.referenceUrl ?? data.link,
        signaturesGoal: ENV.INFRA_SIGNATURES_GOAL,
        currentSignaturesCount: 1,
        mediaUrls: data.mediaUrls,
        status: ENV.INFRA_SIGNATURES_GOAL <= 1 ? "META_ALCANZADA" : "RECOLECTANDO_FIRMAS",
        endorsements: { create: { userId: actor.userId } }
      }
    });
    await audit(prisma, { sectorId: actor.sectorId, userId: actor.userId, action: "CREACION_SOLICITUD_OBRA", entity: "InfrastructureRequest", entityId: request.id, ipAddress: ip });
    return request;
  }

  private static infraShape(r: any, actorId: string) {
    const { endorsements, _count, ...rest } = r;
    return {
      ...rest,
      endorsementsCount: _count?.endorsements ?? rest.currentSignaturesCount,
      hasEndorsed: (endorsements ?? []).some((e: any) => e.userId === actorId),
      progressPercent: Math.min(100, Math.round((rest.currentSignaturesCount / rest.signaturesGoal) * 100))
    };
  }

  static async listInfrastructureRequests(actor: Actor, q: any) {
    const sectorId = requireSectorScope(actor, q.sectorId);
    const where: Prisma.InfrastructureRequestWhereInput = { sectorId };
    if (q.status) where.status = q.status;
    if (q.category) where.category = q.category;
    if (q.search) where.OR = [{ title: { contains: q.search, mode: "insensitive" } }, { description: { contains: q.search, mode: "insensitive" } }];
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.infrastructureRequest.findMany({
        where, skip, take, orderBy: { createdAt: "desc" },
        include: { endorsements: { where: { userId: actor.userId }, select: { userId: true } }, _count: { select: { endorsements: true } } }
      }),
      prisma.infrastructureRequest.count({ where })
    ]);
    return { items: items.map((r) => CommunityService.infraShape(r, actor.userId)), pagination: pageMeta(total, page, limit) };
  }

  static async listMyInfrastructureRequests(actor: Actor, q: { page: number; limit: number; scope: string; status?: string }) {
    const where: Prisma.InfrastructureRequestWhereInput =
      q.scope === "endorsed" ? { endorsements: { some: { userId: actor.userId } } } : { createdById: actor.userId };
    if (q.status) where.status = q.status;
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.infrastructureRequest.findMany({
        where, skip, take, orderBy: { createdAt: "desc" },
        include: { endorsements: { where: { userId: actor.userId }, select: { userId: true } }, _count: { select: { endorsements: true } } }
      }),
      prisma.infrastructureRequest.count({ where })
    ]);
    return { items: items.map((r) => CommunityService.infraShape(r, actor.userId)), pagination: pageMeta(total, page, limit) };
  }

  static async getInfrastructureRequest(actor: Actor, id: string) {
    const r = await prisma.infrastructureRequest.findUnique({
      where: { id },
      include: {
        endorsements: { include: { user: { select: { id: true, firstName: true, lastName: true } } }, orderBy: { endorsedAt: "asc" } },
        _count: { select: { endorsements: true } }
      }
    });
    if (!r) throw notFound("Solicitud no encontrada");
    assertSameSector(actor, r.sectorId, "solicitudes");
    const shaped = CommunityService.infraShape(r, actor.userId);
    // Los nombres de quienes firmaron solo los ve la directiva (para el expediente)
    return isStaffOfSector(actor, r.sectorId)
      ? { ...shaped, endorsers: r.endorsements.map((e) => ({ ...e.user, endorsedAt: e.endorsedAt })) }
      : shaped;
  }

  static async updateInfrastructureStatus(
    actor: Actor,
    id: string,
    data: { status: "PRESENTADO_MUNICIPIO" | "OBRA_ATENDIDA"; municipalReference?: string; note?: string },
    ip?: string
  ) {
    const r = await prisma.infrastructureRequest.findUnique({ where: { id } });
    if (!r) throw notFound("Solicitud no encontrada");
    if (!isStaffOfSector(actor, r.sectorId)) throw forbidden("Solo la directiva del sector puede actualizar el estado");
    const required = data.status === "PRESENTADO_MUNICIPIO" ? ["DOCUMENTO_GENERADO", "META_ALCANZADA"] : ["PRESENTADO_MUNICIPIO"];
    if (!required.includes(r.status)) {
      throw conflict(`Transicion no permitida: ${r.status} -> ${data.status} (requiere ${required.join(" o ")})`);
    }
    const now = new Date();
    const updated = await prisma.infrastructureRequest.update({
      where: { id },
      data: {
        status: data.status,
        statusNote: data.note,
        ...(data.status === "PRESENTADO_MUNICIPIO" ? { presentedAt: now, municipalReference: data.municipalReference } : { attendedAt: now })
      }
    });
    await audit(prisma, {
      sectorId: r.sectorId, userId: actor.userId, action: "CAMBIO_ESTADO_SOLICITUD_OBRA", entity: "InfrastructureRequest", entityId: id, ipAddress: ip,
      details: { from: r.status, to: data.status, municipalReference: data.municipalReference }
    });
    return updated;
  }

  static async endorseInfrastructureRequest(requestId: string, actor: Actor) {
    const request = await prisma.infrastructureRequest.findUnique({ where: { id: requestId } });
    if (!request) throw notFound("Solicitud no encontrada");
    assertSameSector(actor, request.sectorId, "solicitudes");
    if (!["RECOLECTANDO_FIRMAS", "META_ALCANZADA"].includes(request.status)) {
      throw conflict("La solicitud ya no recibe firmas");
    }
    const existing = await prisma.infrastructureEndorsement.findUnique({ where: { requestId_userId: { requestId, userId: actor.userId } } });
    if (existing) throw conflict("El vecino ya ha respaldado esta solicitud de obra");

    return prisma.$transaction(async (tx) => {
      const end = await tx.infrastructureEndorsement.create({ data: { requestId, userId: actor.userId } });
      const updated = await tx.infrastructureRequest.update({ where: { id: requestId }, data: { currentSignaturesCount: { increment: 1 } } });
      if (updated.currentSignaturesCount >= updated.signaturesGoal && updated.status === "RECOLECTANDO_FIRMAS") {
        await tx.infrastructureRequest.update({ where: { id: requestId }, data: { status: "META_ALCANZADA" } });
      }
      return end;
    });
  }

  static async generateDossier(requestId: string, actor: Actor, ip?: string) {
    const request = await prisma.infrastructureRequest.findUnique({
      where: { id: requestId },
      include: { sector: true, endorsements: { select: { id: true } } }
    });
    if (!request) throw notFound("Solicitud no encontrada");
    if (!isStaffOfSector(actor, request.sectorId)) throw forbidden("Solo la directiva del sector puede generar el expediente");

    const dossierNumber = `PLIEGO-INFRA-${new Date().getFullYear()}-${request.id.slice(-4).toUpperCase()}`;
    // Pendiente: generacion real del PDF. Se conserva la URL de referencia del contrato anterior.
    const dossierUrl = `https://storage.barrioseguro.ec/dossiers/${dossierNumber}.pdf`;
    const updated = await prisma.infrastructureRequest.update({ where: { id: requestId }, data: { dossierUrl, status: "DOCUMENTO_GENERADO" } });
    await audit(prisma, {
      sectorId: request.sectorId, userId: actor.userId, action: "GENERACION_EXPEDIENTE_OBRA", entity: "InfrastructureRequest", entityId: requestId, ipAddress: ip,
      details: { dossierNumber }
    });
    return {
      requestId: updated.id,
      dossierNumber,
      dossierUrl,
      totalSignaturesCollected: request.endorsements.length,
      status: updated.status,
      generatedAt: new Date()
    };
  }
}

