import { prisma } from "../../config/database.js";
import { VerificationStatus } from "@prisma/client";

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
  static async removeSanction(sanctionId: string, moderatorId: string) {
    const sanction = await prisma.userSanction.findUnique({
      where: { id: sanctionId }
    });

    if (!sanction) {
      throw { statusCode: 404, message: "Sancion no encontrada" };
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
}
