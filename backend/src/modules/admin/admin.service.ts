import { prisma } from "../../config/database.js";
import { Prisma, Role, VerificationStatus } from "@prisma/client";
import { Actor, isSuperadmin, maskNationalId } from "../../utils/access.js";
import { conflict, forbidden, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";
import { pageArgs, pageMeta } from "../../utils/pagination.js";

export class AdminService {
  /**
   * Consola integral de moderacion directiva (RF-38)
   */
  static async getModerationDashboard(sectorId?: string) {
    const whereSector = sectorId ? { sectorId } : {};

    const [
      pendingVerificationsCount,
      pendingValidationReportsCount,
      activeSanctionsCount,
      recentAuditLogs
    ] = await Promise.all([
      prisma.user.count({
        where: { ...whereSector, verificationStatus: VerificationStatus.PENDIENTE_VERIFICACION }
      }),
      prisma.incidentAlert.count({
        where: { ...whereSector, isValidated: false }
      }),
      prisma.userSanction.count({
        where: { isActive: true }
      }),
      prisma.auditLog.findMany({
        where: whereSector,
        take: 10,
        orderBy: { createdAt: "desc" },
        include: {
          user: { select: { firstName: true, lastName: true, role: true } }
        }
      })
    ]);

    return {
      sectorId,
      moderationMetrics: {
        pendingVerificationsCount,
        pendingValidationReportsCount,
        activeSanctionsCount
      },
      recentActivity: recentAuditLogs
    };
  }

  /**
   * Aplicar sancion gradual a usuario (RF-41, RN-09)
   */
  static async applySanction(
    userId: string,
    appliedById: string,
    actor: Actor,
    data: {
      sanctionType: "ADVERTENCIA" | "SUSPENSION_TEMPORAL" | "BLOQUEO_DEFINITIVO";
      reason: string;
      durationDays?: number;
      incidentId?: string;
    }
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw { statusCode: 404, message: "Usuario infractor no encontrado" };
    }
    if (!isSuperadmin(actor) && user.sectorId !== actor.sectorId) {
      throw forbidden("No puede sancionar usuarios de otro sector");
    }
    if (user.id === actor.userId) throw forbidden("No puede sancionarse a si mismo");

    const sanction = await prisma.$transaction(async (tx) => {
      const sanc = await tx.userSanction.create({
        data: {
          userId,
          appliedById,
          sanctionType: data.sanctionType,
          reason: data.reason,
          durationDays: data.durationDays,
          incidentId: data.incidentId,
          isActive: true
        }
      });

      const newWarningCount = user.warningCount + 1;
      let newVerificationStatus: VerificationStatus = user.verificationStatus;
      let suspendedUntil: Date | null = user.suspendedUntil;
      let isActive = user.isActive;

      if (data.sanctionType === "ADVERTENCIA") {
        if (newWarningCount >= 3) {
          // Si acumula 3 advertencias, suspender temporalmente de forma automatica
          newVerificationStatus = VerificationStatus.SUSPENDIDO;
          suspendedUntil = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000);
        }
      } else if (data.sanctionType === "SUSPENSION_TEMPORAL") {
        newVerificationStatus = VerificationStatus.SUSPENDIDO;
        const days = data.durationDays ?? 15;
        suspendedUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
      } else if (data.sanctionType === "BLOQUEO_DEFINITIVO") {
        newVerificationStatus = VerificationStatus.BLOQUEADO;
        isActive = false;
      }

      await tx.user.update({
        where: { id: userId },
        data: {
          warningCount: newWarningCount,
          verificationStatus: newVerificationStatus,
          suspendedUntil,
          isActive
        }
      });

      await tx.auditLog.create({
        data: {
          sectorId: user.sectorId,
          userId: appliedById,
          action: "APLICACION_SANCION",
          entity: "UserSanction",
          entityId: sanc.id,
          details: {
            sanctionType: data.sanctionType,
            reason: data.reason,
            newWarningCount
          }
        }
      });

      return sanc;
    });

    return sanction;
  }

  /**
   * Condonar o levantar sancion
   */
  static async removeSanction(userId: string, sanctionId: string, moderatorId: string, actor: Actor) {
    const sanction = await prisma.userSanction.findUnique({
      where: { id: sanctionId },
      include: { user: { select: { sectorId: true } } }
    });

    if (!sanction || sanction.userId !== userId) {
      throw { statusCode: 404, message: "Sancion no encontrada" };
    }
    if (!isSuperadmin(actor) && sanction.user.sectorId !== actor.sectorId) {
      throw forbidden("No puede levantar sanciones de otro sector");
    }

    await prisma.$transaction(async (tx) => {
      await tx.userSanction.update({
        where: { id: sanctionId },
        data: { isActive: false }
      });

      await tx.user.update({
        where: { id: sanction.userId },
        data: {
          verificationStatus: VerificationStatus.VERIFICADO,
          suspendedUntil: null
        }
      });

      await tx.auditLog.create({
        data: {
          sectorId: sanction.user.sectorId,
          userId: moderatorId,
          action: "LEVANTAMIENTO_SANCION",
          entity: "UserSanction",
          entityId: sanctionId,
          details: { forgivenUserId: sanction.userId }
        }
      });
    });

    return { message: "Sancion revocada y cuenta restaurada a estado verificado" };
  }

  /**
   * Consulta de bitacora inmutable de auditoria (RF-40)
   */
  static async getAuditLogs(filters?: { sectorId?: string; action?: string; limit?: number }) {
    const where: any = {};
    if (filters?.sectorId) {
      where.sectorId = filters.sectorId;
    }
    if (filters?.action) {
      where.action = filters.action;
    }

    return prisma.auditLog.findMany({
      where,
      take: filters?.limit ?? 50,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, role: true } },
        sector: { select: { id: true, name: true, code: true } }
      }
    });
  }

  // ---------------- Gestion global de usuarios (SUPERADMIN) ----------------
  static async listUsers(q: any) {
    const where: Prisma.UserWhereInput = {};
    if (q.role) where.role = q.role;
    if (q.status) where.verificationStatus = q.status;
    if (q.sectorId) where.sectorId = q.sectorId;
    if (q.isActive) where.isActive = q.isActive === "true";
    if (q.search) {
      where.OR = [
        { firstName: { contains: q.search, mode: "insensitive" } },
        { lastName: { contains: q.search, mode: "insensitive" } },
        { email: { contains: q.search, mode: "insensitive" } }
      ];
    }
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where, skip, take, orderBy: { createdAt: "desc" },
        select: {
          id: true, firstName: true, lastName: true, email: true, phone: true, role: true, verificationStatus: true,
          isActive: true, nationalId: true, lastLoginAt: true, createdAt: true, warningCount: true,
          sector: { select: { id: true, name: true, code: true } }
        }
      }),
      prisma.user.count({ where })
    ]);
    return {
      items: items.map(({ nationalId, ...u }) => ({ ...u, nationalIdMasked: maskNationalId(nationalId) })),
      pagination: pageMeta(total, page, limit)
    };
  }

  static async updateUserRole(actor: Actor, userId: string, data: { role: Role; reason: string }, ip?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw notFound("Usuario no encontrado");
    if (user.id === actor.userId) throw forbidden("No puede modificar su propio rol");
    if (user.role === data.role) throw conflict("El usuario ya tiene ese rol");
    if (user.role === Role.SUPERADMIN) {
      const superadmins = await prisma.user.count({ where: { role: Role.SUPERADMIN, isActive: true } });
      if (superadmins <= 1) throw conflict("No se puede quitar el rol al ultimo SUPERADMIN activo");
    }
    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id: userId },
        data: { role: data.role },
        select: { id: true, email: true, firstName: true, lastName: true, role: true, sectorId: true, updatedAt: true }
      });
      // Si deja de ser presidente, el sector queda sin presidencia registrada
      if ((user.role === Role.ADMIN_SECTOR || user.role === Role.PRESIDENTE) && data.role !== Role.ADMIN_SECTOR && data.role !== Role.PRESIDENTE) {
        await tx.sector.updateMany({ where: { id: user.sectorId, presidentId: user.id }, data: { presidentId: null } });
      }
      await audit(tx, {
        sectorId: user.sectorId, userId: actor.userId, action: "CAMBIO_ROL_SUPERADMIN", entity: "User", entityId: userId, ipAddress: ip,
        details: { from: user.role, to: data.role, reason: data.reason }
      });
      return u;
    });
    return updated;
  }

  // ---------------- Catalogos ----------------
  static async listCatalogs(actor: Actor, q: { type?: string; includeInactive?: string }) {
    const where: Prisma.CatalogItemWhereInput = {};
    if (q.type) where.type = q.type;
    if (!(isSuperadmin(actor) && q.includeInactive === "true")) where.isActive = true;
    return prisma.catalogItem.findMany({ where, orderBy: [{ type: "asc" }, { sortOrder: "asc" }, { label: "asc" }] });
  }

  static async createCatalogItem(actor: Actor, data: any, ip?: string) {
    const exists = await prisma.catalogItem.findUnique({ where: { type_code: { type: data.type, code: data.code } } });
    if (exists) throw conflict("Ya existe un elemento con ese tipo y codigo");
    const item = await prisma.catalogItem.create({ data });
    await audit(prisma, { userId: actor.userId, action: "ALTA_CATALOGO", entity: "CatalogItem", entityId: item.id, ipAddress: ip, details: { type: item.type, code: item.code } });
    return item;
  }

  static async updateCatalogItem(actor: Actor, id: string, data: any, ip?: string) {
    const item = await prisma.catalogItem.findUnique({ where: { id } });
    if (!item) throw notFound("Elemento de catalogo no encontrado");
    const updated = await prisma.catalogItem.update({ where: { id }, data });
    await audit(prisma, {
      userId: actor.userId, action: "EDICION_CATALOGO", entity: "CatalogItem", entityId: id, ipAddress: ip,
      details: { type: item.type, code: item.code, fields: Object.keys(data) }
    });
    return updated;
  }
}
