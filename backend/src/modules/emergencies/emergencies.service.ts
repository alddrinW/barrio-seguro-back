import { Prisma } from "@prisma/client";
import { prisma } from "../../config/database.js";
import { ENV } from "../../config/env.js";
import { Actor, isStaffOfSector, isSuperadmin, resolveSectorScope } from "../../utils/access.js";
import { forbidden, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";
import { pageArgs, pageMeta } from "../../utils/pagination.js";

const ACTIVE = ["DISPARADA", "EN_ATENCION", "ESCALADA"];

function escalationSecondsRemaining(e: { status: string; dispatchedAt: Date }, confirmations: number) {
  if (e.status !== "DISPARADA" || confirmations > 0) return 0;
  const elapsed = Math.floor((Date.now() - e.dispatchedAt.getTime()) / 1000);
  return Math.max(0, ENV.EMERGENCY_ESCALATION_SECONDS - elapsed);
}

/** Visible si: autor, destinatario notificado, personal del sector o superadmin */
function visibilityWhere(actor: Actor): Prisma.EmergencyAlertWhereInput {
  if (isSuperadmin(actor)) return {};
  if (isStaffOfSector(actor, actor.sectorId)) {
    return { OR: [{ sectorId: actor.sectorId }, { userId: actor.userId }, { recipients: { some: { userId: actor.userId } } }] };
  }
  return { OR: [{ userId: actor.userId }, { recipients: { some: { userId: actor.userId } } }] };
}

export class EmergenciesService {
  static async triggerPanic(
    userId: string,
    sectorId: string,
    data: { latitude: number; longitude: number; emergencyType: string; detail?: string },
    ip?: string
  ) {
    const year = new Date().getFullYear();

    const neighbors = await prisma.user.findMany({
      where: { sectorId, id: { not: userId }, verificationStatus: "VERIFICADO", isActive: true },
      select: { id: true }
    });

    const emergency = await prisma.$transaction(async (tx) => {
      const countThisYear = await tx.emergencyAlert.count({ where: { emergencyCode: { startsWith: `EMG-${year}-` } } });
      const created = await tx.emergencyAlert.create({
        data: {
          emergencyCode: `EMG-${year}-${(countThisYear + 1).toString().padStart(4, "0")}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
          sectorId,
          userId,
          latitude: data.latitude,
          longitude: data.longitude,
          emergencyType: data.emergencyType,
          detail: data.detail,
          status: "DISPARADA"
        }
      });
      if (neighbors.length) {
        await tx.emergencyRecipient.createMany({
          data: neighbors.map((n) => ({ emergencyId: created.id, userId: n.id, channel: "PUSH" })),
          skipDuplicates: true
        });
      }
      await tx.emergencyStatusLog.create({
        data: { emergencyId: created.id, status: "DISPARADA", actorId: userId, note: `Notificados ${neighbors.length} vecinos` }
      });
      await audit(tx, {
        sectorId,
        userId,
        action: "DISPARO_BOTON_PANICO",
        entity: "EmergencyAlert",
        entityId: created.id,
        ipAddress: ip,
        details: { emergencyCode: created.emergencyCode, type: data.emergencyType, coords: { lat: data.latitude, lng: data.longitude } }
      });
      return created;
    });

    return {
      emergencyId: emergency.id,
      emergencyCode: emergency.emergencyCode,
      status: emergency.status,
      dispatchedAt: emergency.dispatchedAt,
      notifiedNeighborsCount: neighbors.length,
      escalationSecondsRemaining: ENV.EMERGENCY_ESCALATION_SECONDS,
      officialHotlineWarning: "AVISO OFICIAL: Si su vida corre peligro, llame de inmediato al 911 o a la UPC mas cercana."
    };
  }

  static async confirmRead(emergencyId: string, actor: Actor) {
    const emergency = await prisma.emergencyAlert.findFirst({ where: { id: emergencyId, ...visibilityWhere(actor) } });
    if (!emergency) {
      const exists = await prisma.emergencyAlert.count({ where: { id: emergencyId } });
      if (!exists) throw notFound("Alerta de emergencia no encontrada");
      // Compatibilidad: vecinos verificados del mismo sector pueden confirmar aunque no figuren como notificados
      const sameSector = await prisma.emergencyAlert.count({ where: { id: emergencyId, sectorId: actor.sectorId } });
      if (!sameSector) throw forbidden("Esta alerta no le fue notificada");
    }
    return prisma.emergencyConfirmation.upsert({
      where: { emergencyId_userId: { emergencyId, userId: actor.userId } },
      update: { readAt: new Date() },
      create: { emergencyId, userId: actor.userId, readAt: new Date() }
    });
  }

  static async list(actor: Actor, q: { page: number; limit: number; read?: "true" | "false"; status?: string }) {
    const where: Prisma.EmergencyAlertWhereInput = { AND: [visibilityWhere(actor)] };
    const and = where.AND as Prisma.EmergencyAlertWhereInput[];
    if (q.status) and.push({ status: q.status });
    if (q.read === "true") and.push({ confirmations: { some: { userId: actor.userId } } });
    if (q.read === "false") and.push({ confirmations: { none: { userId: actor.userId } }, userId: { not: actor.userId } });

    const unreadWhere: Prisma.EmergencyAlertWhereInput = {
      AND: [visibilityWhere(actor), { confirmations: { none: { userId: actor.userId } } }, { userId: { not: actor.userId } }]
    };

    const { skip, take, page, limit } = pageArgs(q);
    const [items, total, unreadCount] = await Promise.all([
      prisma.emergencyAlert.findMany({
        where,
        skip,
        take,
        orderBy: { dispatchedAt: "desc" },
        include: {
          user: { select: { id: true, firstName: true, lastName: true } },
          sector: { select: { id: true, name: true } },
          confirmations: { where: { userId: actor.userId }, select: { readAt: true } },
          _count: { select: { confirmations: true, recipients: true } }
        }
      }),
      prisma.emergencyAlert.count({ where }),
      prisma.emergencyAlert.count({ where: unreadWhere })
    ]);

    return {
      items: items.map(({ confirmations, _count, ...e }) => ({
        ...e,
        isOwn: e.userId === actor.userId,
        isRead: e.userId === actor.userId || confirmations.length > 0,
        readAt: confirmations[0]?.readAt ?? null,
        confirmationsCount: _count.confirmations,
        notifiedNeighborsCount: _count.recipients,
        escalationSecondsRemaining: escalationSecondsRemaining(e, _count.confirmations)
      })),
      unreadCount,
      pagination: pageMeta(total, page, limit)
    };
  }

  static async getById(id: string, actor: Actor) {
    const emergency = await prisma.emergencyAlert.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, phone: true } },
        sector: { select: { id: true, name: true, code: true } },
        statusLogs: { orderBy: { createdAt: "asc" } },
        confirmations: { include: { user: { select: { id: true, firstName: true, lastName: true } } }, orderBy: { readAt: "asc" } },
        recipients: { orderBy: { notifiedAt: "asc" } }
      }
    });
    if (!emergency) throw notFound("Alerta de emergencia no encontrada");

    const isOwner = emergency.userId === actor.userId;
    const isRecipient = emergency.recipients.some((r) => r.userId === actor.userId);
    const isStaff = isStaffOfSector(actor, emergency.sectorId);
    if (!isOwner && !isRecipient && !isStaff) throw forbidden("No tiene acceso a esta alerta");

    const recipientUsers = isOwner || isStaff
      ? await prisma.user.findMany({
          where: { id: { in: emergency.recipients.map((r) => r.userId) } },
          select: { id: true, firstName: true, lastName: true }
        })
      : [];
    const confirmedIds = new Set(emergency.confirmations.map((c) => c.userId));

    const { recipients, confirmations, statusLogs, ...base } = emergency;
    return {
      ...base,
      // El telefono del solicitante solo para personal del sector y destinatarios (para auxiliar)
      user: isOwner || isStaff || isRecipient ? emergency.user : { ...emergency.user, phone: null },
      history: statusLogs,
      notifiedNeighborsCount: recipients.length,
      notifiedNeighbors: recipientUsers.map((u) => ({
        ...u,
        notifiedAt: recipients.find((r) => r.userId === u.id)?.notifiedAt,
        confirmed: confirmedIds.has(u.id)
      })),
      confirmationsCount: confirmations.length,
      confirmations: isOwner || isStaff ? confirmations : confirmations.filter((c) => c.userId === actor.userId),
      isRead: isOwner || confirmedIds.has(actor.userId),
      escalationSeconds: ENV.EMERGENCY_ESCALATION_SECONDS,
      escalationSecondsRemaining: escalationSecondsRemaining(emergency, confirmations.length)
    };
  }

  static async listActive(actor: Actor, sectorId?: string) {
    const scope = resolveSectorScope(actor, sectorId);
    const where: Prisma.EmergencyAlertWhereInput = { status: { in: ACTIVE } };
    if (scope) where.sectorId = scope;
    return prisma.emergencyAlert.findMany({
      where,
      include: { user: { select: { id: true, firstName: true, lastName: true, phone: true } }, confirmations: true },
      orderBy: { dispatchedAt: "desc" }
    });
  }

  static async getNotificationPreferences(userId: string) {
    return prisma.userNotificationConfig.upsert({
      where: { userId },
      update: {},
      create: { userId, pushEnabled: true, smsEnabled: true, emailEnabled: true }
    });
  }

  static async updateNotificationPreferences(
    userId: string,
    data: {
      pushEnabled?: boolean;
      smsEnabled?: boolean;
      emailEnabled?: boolean;
      categoriesSubscribed?: string[];
      ownNoticesEnabled?: boolean;
      barrioNoticesEnabled?: boolean;
      linkedBarriosEnabled?: boolean;
      minUrgency?: string;
    }
  ) {
    return prisma.userNotificationConfig.upsert({ where: { userId }, update: data, create: { userId, ...data } });
  }
}
