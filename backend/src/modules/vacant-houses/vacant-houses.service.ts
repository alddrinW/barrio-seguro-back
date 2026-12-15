import { Prisma, Role, VacantHouseStatus } from "@prisma/client";
import { prisma } from "../../config/database.js";
import {
  Actor,
  AUTHORITY_ROLES,
  SECTOR_STAFF_ROLES,
  isAuthority,
  isStaffOfSector,
  isSuperadmin,
  requireSectorScope,
  resolveSectorScope
} from "../../utils/access.js";
import { badRequest, conflict, forbidden, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";
import { pageArgs, pageMeta } from "../../utils/pagination.js";
import { normalizeEcuadorPhone } from "../../utils/phone.js";
import { UploadsService } from "../uploads/uploads.service.js";

type HouseRef = { id: string; sectorId: string; residentId: string; assignedToId: string | null };

const residentSelect = { id: true, firstName: true, lastName: true, phone: true, email: true };

function phoneOr400(raw: string, field: string) {
  const n = normalizeEcuadorPhone(raw);
  if (!n) throw badRequest(`Telefono invalido en ${field}. Use formato ecuatoriano (09XXXXXXXX o +593...)`);
  return n;
}

async function hasActiveAccess(houseId: string, userId: string) {
  const grant = await prisma.vacantHouseAccess.findFirst({
    where: { vacantHouseId: houseId, userId, revokedAt: null },
    select: { id: true }
  });
  return !!grant;
}

/** Dueño, directiva/presidencia del sector, autoridad asignada, o persona con acceso vigente */
async function viewLevel(actor: Actor, house: HouseRef): Promise<"OWNER" | "STAFF" | "ASSIGNED" | "ACCESS" | null> {
  if (house.residentId === actor.userId) return "OWNER";
  if (isStaffOfSector(actor, house.sectorId)) return "STAFF";
  if (house.assignedToId === actor.userId) return "ASSIGNED";
  if (await hasActiveAccess(house.id, actor.userId)) return "ACCESS";
  return null;
}

function assertOwnerOrStaff(actor: Actor, house: HouseRef) {
  if (house.residentId !== actor.userId && !isStaffOfSector(actor, house.sectorId)) {
    throw forbidden("Solo el dueño o la directiva del sector pueden gestionar este registro");
  }
}

async function loadHouse(id: string) {
  const house = await prisma.vacantHouse.findUnique({ where: { id } });
  if (!house) throw notFound("Registro de casa vacia no encontrado");
  return house;
}

async function resolveAccessPerson(sectorId: string, p: { userId?: string; fullName?: string; phone?: string; relationship?: string }) {
  if (p.userId) {
    const u = await prisma.user.findFirst({ where: { id: p.userId, sectorId, isActive: true } });
    if (!u) throw badRequest("La persona con acceso debe ser un usuario activo del mismo sector");
    return {
      userId: u.id,
      fullName: p.fullName ?? `${u.firstName} ${u.lastName}`,
      phone: p.phone ? phoneOr400(p.phone, "accessPersons.phone") : u.phone,
      relationship: p.relationship ?? null
    };
  }
  return {
    userId: null,
    fullName: p.fullName!,
    phone: phoneOr400(p.phone!, "accessPersons.phone"),
    relationship: p.relationship ?? null
  };
}

export class VacantHousesService {
  static async create(data: any, actor: Actor, ip?: string) {
    const sectorId = requireSectorScope(actor, data.sectorId);
    const sector = await prisma.sector.findUnique({ where: { id: sectorId } });
    if (!sector) throw notFound("Sector no encontrado");

    const trustedPhones: string[] = (data.trustedPhones ?? []).map((p: string) => phoneOr400(p, "trustedPhones"));
    const accessPersons = await Promise.all((data.accessPersons ?? []).map((p: any) => resolveAccessPerson(sectorId, p)));

    const trustedNeighborPhone = data.trustedNeighborPhone ? phoneOr400(data.trustedNeighborPhone, "trustedNeighborPhone") : trustedPhones[0];
    if (data.trustedNeighborPhone && !trustedPhones.includes(trustedNeighborPhone)) trustedPhones.unshift(trustedNeighborPhone);
    const emergencyContactPhone = data.emergencyContactPhone
      ? phoneOr400(data.emergencyContactPhone, "emergencyContactPhone")
      : trustedPhones[1] ?? trustedPhones[0];
    const trustedNeighborName = data.trustedNeighborName ?? accessPersons[0]?.fullName;

    const house = await prisma.$transaction(async (tx) => {
      const created = await tx.vacantHouse.create({
        data: {
          sectorId,
          residentId: actor.userId,
          houseName: data.houseName,
          propertyAddress: data.propertyAddress ?? data.address,
          latitude: data.latitude,
          longitude: data.longitude,
          departureDate: new Date(data.departureDate),
          returnDate: new Date(data.returnDate),
          trustedNeighborName,
          trustedNeighborPhone,
          emergencyContactPhone,
          trustedPhones,
          specialInstructions: data.specialInstructions,
          status: VacantHouseStatus.EN_REVISION
        }
      });
      if (accessPersons.length) {
        await tx.vacantHouseAccess.createMany({
          data: accessPersons.map((p) => ({ ...p, vacantHouseId: created.id, grantedById: actor.userId }))
        });
      }
      await audit(tx, {
        sectorId,
        userId: actor.userId,
        action: "REGISTRO_VIVIENDA_VACIA",
        entity: "VacantHouse",
        entityId: created.id,
        ipAddress: ip,
        details: { accessPersons: accessPersons.length }
      });
      return created;
    });

    return prisma.vacantHouse.findUnique({
      where: { id: house.id },
      include: { resident: { select: { id: true, firstName: true, lastName: true, phone: true } }, accessGrants: true }
    });
  }

  static async correct(id: string, data: any, actor: Actor, ip?: string) {
    const house = await loadHouse(id);
    if (house.residentId !== actor.userId) throw forbidden("Solo el dueño puede corregir el registro");
    if (house.status !== VacantHouseStatus.SIN_VIGILANCIA && house.status !== VacantHouseStatus.EN_REVISION) {
      throw conflict(`No se puede corregir un registro en estado ${house.status}`);
    }
    const departure = data.departureDate ? new Date(data.departureDate) : house.departureDate;
    const ret = data.returnDate ? new Date(data.returnDate) : house.returnDate;
    if (ret <= departure) throw badRequest("La fecha de retorno debe ser posterior a la fecha de salida");

    const update: Prisma.VacantHouseUpdateInput = {
      ...data,
      departureDate: departure,
      returnDate: ret,
      status: VacantHouseStatus.EN_REVISION,
      reviewDecision: null,
      reviewReason: null
    };
    if (data.trustedNeighborPhone) update.trustedNeighborPhone = phoneOr400(data.trustedNeighborPhone, "trustedNeighborPhone");
    if (data.emergencyContactPhone) update.emergencyContactPhone = phoneOr400(data.emergencyContactPhone, "emergencyContactPhone");
    if (data.trustedPhones) update.trustedPhones = data.trustedPhones.map((p: string) => phoneOr400(p, "trustedPhones"));

    const updated = await prisma.vacantHouse.update({ where: { id }, data: update });
    await audit(prisma, {
      sectorId: house.sectorId, userId: actor.userId, action: "CORRECCION_VIVIENDA_VACIA",
      entity: "VacantHouse", entityId: id, ipAddress: ip, details: { fields: Object.keys(data) }
    });
    return updated;
  }

  static async listMine(actor: Actor, q: { page: number; limit: number; status?: VacantHouseStatus }) {
    const where: Prisma.VacantHouseWhereInput = { residentId: actor.userId };
    if (q.status) where.status = q.status;
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.vacantHouse.findMany({
        where, skip, take, orderBy: { createdAt: "desc" },
        include: { _count: { select: { inspectionLogs: true } }, accessGrants: { where: { revokedAt: null } } }
      }),
      prisma.vacantHouse.count({ where })
    ]);
    return { items, pagination: pageMeta(total, page, limit) };
  }

  /**
   * Directiva/presidencia: viviendas del sector. Autoridad: solo las asignadas.
   * Residentes (compatibilidad con el contrato anterior): solo las propias.
   */
  static async list(actor: Actor, q: { page: number; limit: number; status?: VacantHouseStatus; sectorId?: string; assignedToUserId?: string }) {
    const where: Prisma.VacantHouseWhereInput = {};
    if (q.status) where.status = q.status;

    if (isSuperadmin(actor) || isStaffOfSector(actor, actor.sectorId)) {
      const scope = resolveSectorScope(actor, q.sectorId);
      if (scope) where.sectorId = scope;
      if (q.assignedToUserId) where.assignedToId = q.assignedToUserId;
    } else if (isAuthority(actor)) {
      where.assignedToId = actor.userId;
    } else {
      where.residentId = actor.userId;
    }

    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.vacantHouse.findMany({
        where, skip, take, orderBy: { createdAt: "desc" },
        include: { resident: { select: residentSelect }, _count: { select: { inspectionLogs: true } } }
      }),
      prisma.vacantHouse.count({ where })
    ]);
    return { items, pagination: pageMeta(total, page, limit) };
  }

  static async getById(id: string, actor: Actor) {
    const house = await prisma.vacantHouse.findUnique({
      where: { id },
      include: {
        resident: { select: residentSelect },
        accessGrants: { orderBy: { grantedAt: "desc" } },
        inspectionLogs: {
          include: {
            inspector: { select: { id: true, firstName: true, lastName: true, role: true } },
            clarifications: { orderBy: { createdAt: "asc" } }
          },
          orderBy: { inspectionDate: "desc" }
        }
      }
    });
    if (!house) throw notFound("Registro de casa vacia no encontrado");
    const level = isSuperadmin(actor) ? "STAFF" : await viewLevel(actor, house);
    if (!level) throw forbidden("No posee autorizacion para visualizar este domicilio");

    const assignedTo = house.assignedToId
      ? await prisma.user.findUnique({ where: { id: house.assignedToId }, select: { id: true, firstName: true, lastName: true, role: true } })
      : null;

    if (level === "ACCESS") {
      // Persona con acceso: ve la vivienda y su estado, no la bitacora interna ni otros permisos
      const { inspectionLogs: _l, accessGrants: _a, assignmentNote: _n, ...rest } = house;
      return { ...rest, assignedTo, accessLevel: level };
    }
    return {
      ...house,
      accessGrants: level === "ASSIGNED" ? house.accessGrants.filter((g) => !g.revokedAt) : house.accessGrants,
      assignedTo,
      accessLevel: level
    };
  }

  static async updateStatus(id: string, status: VacantHouseStatus, actor: Actor, ip?: string) {
    const house = await loadHouse(id);
    const isOwner = house.residentId === actor.userId;
    const isStaff = isStaffOfSector(actor, house.sectorId);
    if (!isOwner && !isStaff) throw forbidden("No autorizado para modificar este registro");
    if (isOwner && !isStaff && status !== VacantHouseStatus.FINALIZADA) {
      throw forbidden("El dueño solo puede finalizar la vigilancia (regreso a casa)");
    }
    if (status === VacantHouseStatus.VIGILANCIA_ACTIVA && !house.assignedToId) {
      throw conflict("Para activar la vigilancia use PATCH /:id/assign con un responsable");
    }
    const updated = await prisma.vacantHouse.update({ where: { id }, data: { status } });
    await audit(prisma, {
      sectorId: house.sectorId, userId: actor.userId, action: "CAMBIO_ESTADO_VIVIENDA_VACIA",
      entity: "VacantHouse", entityId: id, ipAddress: ip, details: { from: house.status, to: status }
    });
    return updated;
  }

  static async assign(
    id: string,
    data: { assignedToUserId: string; watchFrom: string; watchUntil: string; frequency: string; priority: string; note?: string },
    actor: Actor,
    ip?: string
  ) {
    const house = await loadHouse(id);
    if (!isStaffOfSector(actor, house.sectorId)) throw forbidden("Solo la directiva del sector puede asignar responsables");
    const assignable: VacantHouseStatus[] = [VacantHouseStatus.EN_REVISION, VacantHouseStatus.VIGILANCIA_ACTIVA];
    if (!assignable.includes(house.status)) throw conflict(`No se puede asignar un registro en estado ${house.status}`);

    const assignee = await prisma.user.findFirst({
      where: {
        id: data.assignedToUserId,
        sectorId: house.sectorId,
        isActive: true,
        role: { in: [...AUTHORITY_ROLES, ...SECTOR_STAFF_ROLES] as Role[] }
      }
    });
    if (!assignee) throw badRequest("El responsable debe ser una autoridad o miembro de la directiva activo del mismo sector");

    const updated = await prisma.vacantHouse.update({
      where: { id },
      data: {
        assignedToId: assignee.id,
        watchFrom: new Date(data.watchFrom),
        watchUntil: new Date(data.watchUntil),
        watchFrequency: data.frequency,
        priority: data.priority,
        assignmentNote: data.note,
        assignedAt: new Date(),
        assignedById: actor.userId,
        status: VacantHouseStatus.VIGILANCIA_ACTIVA,
        reviewDecision: null,
        reviewReason: null
      }
    });
    await audit(prisma, {
      sectorId: house.sectorId, userId: actor.userId, action: "ASIGNACION_VIGILANCIA_VIVIENDA",
      entity: "VacantHouse", entityId: id, ipAddress: ip,
      details: { assignedToId: assignee.id, frequency: data.frequency, priority: data.priority, previousAssignee: house.assignedToId }
    });
    return updated;
  }

  static async review(id: string, data: { decision: "REQUEST_CORRECTION" | "REJECT"; reason: string }, actor: Actor, ip?: string) {
    const house = await loadHouse(id);
    if (!isStaffOfSector(actor, house.sectorId)) throw forbidden("Solo la directiva del sector puede revisar este registro");
    if (house.status !== VacantHouseStatus.EN_REVISION) throw conflict(`Solo se revisan registros EN_REVISION (actual: ${house.status})`);

    const status = data.decision === "REJECT" ? VacantHouseStatus.RECHAZADA : VacantHouseStatus.SIN_VIGILANCIA;
    const updated = await prisma.vacantHouse.update({
      where: { id },
      data: { status, reviewDecision: data.decision, reviewReason: data.reason, reviewedAt: new Date(), reviewedById: actor.userId }
    });
    await audit(prisma, {
      sectorId: house.sectorId, userId: actor.userId,
      action: data.decision === "REJECT" ? "RECHAZO_VIVIENDA_VACIA" : "SOLICITUD_CORRECCION_VIVIENDA",
      entity: "VacantHouse", entityId: id, ipAddress: ip, details: { reason: data.reason }
    });
    return updated;
  }

  static async grantAccess(id: string, data: { userId?: string; fullName?: string; phone?: string; relationship?: string }, actor: Actor, ip?: string) {
    const house = await loadHouse(id);
    assertOwnerOrStaff(actor, house);
    if (data.userId === house.residentId) throw badRequest("El dueño ya tiene acceso");
    const person = await resolveAccessPerson(house.sectorId, data);

    const existing = person.userId
      ? await prisma.vacantHouseAccess.findFirst({ where: { vacantHouseId: id, userId: person.userId, revokedAt: null } })
      : null;

    const grant = existing
      ? await prisma.vacantHouseAccess.update({ where: { id: existing.id }, data: { fullName: person.fullName, phone: person.phone, relationship: person.relationship } })
      : await prisma.vacantHouseAccess.create({ data: { ...person, vacantHouseId: id, grantedById: actor.userId } });

    await audit(prisma, {
      sectorId: house.sectorId, userId: actor.userId, action: "OTORGA_ACCESO_VIVIENDA",
      entity: "VacantHouseAccess", entityId: grant.id, ipAddress: ip, details: { vacantHouseId: id, grantedUserId: person.userId }
    });
    return { grant, created: !existing };
  }

  /** :userId puede ser el id del usuario con acceso o el id del permiso (personas sin cuenta) */
  static async revokeAccess(id: string, userOrGrantId: string, actor: Actor, ip?: string) {
    const house = await loadHouse(id);
    assertOwnerOrStaff(actor, house);
    const grant = await prisma.vacantHouseAccess.findFirst({
      where: { vacantHouseId: id, revokedAt: null, OR: [{ userId: userOrGrantId }, { id: userOrGrantId }] }
    });
    if (!grant) throw notFound("No existe un permiso vigente para esa persona");
    const revoked = await prisma.vacantHouseAccess.update({
      where: { id: grant.id },
      data: { revokedAt: new Date(), revokedById: actor.userId }
    });
    await audit(prisma, {
      sectorId: house.sectorId, userId: actor.userId, action: "RETIRA_ACCESO_VIVIENDA",
      entity: "VacantHouseAccess", entityId: grant.id, ipAddress: ip, details: { vacantHouseId: id, revokedUserId: grant.userId }
    });
    return revoked;
  }

  static async addInspectionLog(
    vacantHouseId: string,
    actor: Actor,
    data: { statusFound: string; notes: string; visitedAt?: string; checkedItems?: string[]; nextReviewAt?: string; photoUrl?: string },
    ip?: string
  ) {
    const house = await loadHouse(vacantHouseId);
    if (!isSuperadmin(actor)) {
      if (isAuthority(actor)) {
        if (house.assignedToId !== actor.userId) throw forbidden("Solo la autoridad asignada puede registrar inspecciones en esta vivienda");
      } else if (actor.sectorId !== house.sectorId) {
        throw forbidden("No puede registrar inspecciones en viviendas de otro sector");
      }
    }
    if (house.status !== VacantHouseStatus.VIGILANCIA_ACTIVA) {
      throw conflict(`Solo se registran inspecciones con vigilancia activa (estado actual: ${house.status})`);
    }
    if (data.photoUrl) await UploadsService.assertOwnedUrls(actor, [data.photoUrl]);

    const log = await prisma.vacantHouseLog.create({
      data: {
        vacantHouseId,
        inspectorId: actor.userId,
        statusFound: data.statusFound,
        notes: data.notes,
        visitedAt: data.visitedAt ? new Date(data.visitedAt) : new Date(),
        checkedItems: data.checkedItems ?? [],
        nextReviewAt: data.nextReviewAt ? new Date(data.nextReviewAt) : null,
        photoUrl: data.photoUrl
      },
      include: { inspector: { select: { id: true, firstName: true, lastName: true, role: true } } }
    });
    await audit(prisma, {
      sectorId: house.sectorId, userId: actor.userId, action: "INSPECCION_VIVIENDA_VACIA",
      entity: "VacantHouseLog", entityId: log.id, ipAddress: ip, details: { vacantHouseId, statusFound: data.statusFound }
    });
    return log;
  }

  static async getInspectionLogs(vacantHouseId: string, actor: Actor) {
    const house = await loadHouse(vacantHouseId);
    const level = isSuperadmin(actor) ? "STAFF" : await viewLevel(actor, house);
    if (!level || level === "ACCESS") throw forbidden("No posee autorizacion para ver la bitacora de este domicilio");
    return prisma.vacantHouseLog.findMany({
      where: { vacantHouseId },
      include: {
        inspector: { select: { id: true, firstName: true, lastName: true, role: true } },
        clarifications: { orderBy: { createdAt: "asc" } }
      },
      orderBy: { inspectionDate: "desc" }
    });
  }

  /** Aclaracion posterior: no modifica la inspeccion original */
  static async addInspectionNote(inspectionId: string, note: string, actor: Actor, ip?: string) {
    const inspection = await prisma.vacantHouseLog.findUnique({ where: { id: inspectionId }, include: { vacantHouse: true } });
    if (!inspection) throw notFound("Inspeccion no encontrada");
    const house = inspection.vacantHouse;
    const allowed = inspection.inspectorId === actor.userId || house.residentId === actor.userId || isStaffOfSector(actor, house.sectorId);
    if (!allowed) throw forbidden("Solo el inspector, el dueño o la directiva pueden aclarar esta inspeccion");

    const created = await prisma.vacantHouseInspectionNote.create({ data: { inspectionId, authorId: actor.userId, note } });
    await audit(prisma, {
      sectorId: house.sectorId, userId: actor.userId, action: "ACLARACION_INSPECCION",
      entity: "VacantHouseInspectionNote", entityId: created.id, ipAddress: ip, details: { inspectionId }
    });
    return created;
  }
}
