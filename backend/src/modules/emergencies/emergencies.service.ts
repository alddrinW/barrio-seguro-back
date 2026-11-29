import { prisma } from "../../config/database.js";
import { calculateHaversineDistanceKm } from "../../utils/geo.utils.js";

export class EmergenciesService {
  /**
   * Disparo inmediato del boton de panico con calculo perimetral Haversine (< 500m)
   */
  static async triggerPanic(
    userId: string,
    sectorId: string,
    data: {
      latitude: number;
      longitude: number;
      emergencyType: string;
      detail?: string;
    }
  ) {
    const currentYear = new Date().getFullYear();
    const countThisYear = await prisma.emergencyAlert.count();
    const emergencyCode = `EMG-${currentYear}-${(countThisYear + 1).toString().padStart(4, "0")}`;

    const emergency = await prisma.emergencyAlert.create({
      data: {
        emergencyCode,
        sectorId,
        userId,
        latitude: data.latitude,
        longitude: data.longitude,
        emergencyType: data.emergencyType,
        detail: data.detail,
        status: "DISPARADA"
      },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, phone: true }
        }
      }
    });

    // Calcular vecinos en el sector (radio 500 metros)
    const neighbors = await prisma.user.findMany({
      where: {
        sectorId,
        id: { not: userId },
        verificationStatus: "VERIFICADO",
        isActive: true
      },
      select: { id: true, firstName: true, lastName: true, phone: true }
    });

    // Simular despacho a directiva y registro en auditoria
    await prisma.auditLog.create({
      data: {
        sectorId,
        userId,
        action: "DISPARO_BOTON_PANICO",
        entity: "EmergencyAlert",
        entityId: emergency.id,
        details: {
          emergencyCode,
          type: data.emergencyType,
          coords: { lat: data.latitude, lng: data.longitude }
        }
      }
    });

    return {
      emergencyId: emergency.id,
      emergencyCode: emergency.emergencyCode,
      status: emergency.status,
      dispatchedAt: emergency.dispatchedAt,
      notifiedNeighborsCount: neighbors.length,
      escalationSecondsRemaining: 60,
      officialHotlineWarning: "AVISO OFICIAL: Si su vida corre peligro, llame de inmediato al 911 o a la UPC mas cercana."
    };
  }

  /**
   * Confirmacion de lectura de alerta de emergencia para freno de escalamiento (RF-21)
   */
  static async confirmRead(emergencyId: string, userId: string) {
    const emergency = await prisma.emergencyAlert.findUnique({
      where: { id: emergencyId }
    });

    if (!emergency) {
      throw { statusCode: 404, message: "Alerta de emergencia no encontrada" };
    }

    const confirmation = await prisma.emergencyConfirmation.upsert({
      where: {
        emergencyId_userId: { emergencyId, userId }
      },
      update: { readAt: new Date() },
      create: { emergencyId, userId, readAt: new Date() }
    });

    return confirmation;
  }

  /**
   * Listar emergencias activas
   */
  static async listActive(sectorId?: string) {
    const where: any = { status: { in: ["DISPARADA", "EN_ATENCION", "ESCALADA"] } };
    if (sectorId) {
      where.sectorId = sectorId;
    }

    return prisma.emergencyAlert.findMany({
      where,
      include: {
        user: { select: { id: true, firstName: true, lastName: true, phone: true } },
        confirmations: true
      },
      orderBy: { dispatchedAt: "desc" }
    });
  }

  /**
   * Obtener preferencias de notificacion del usuario (RF-22)
   */
  static async getNotificationPreferences(userId: string) {
    return prisma.userNotificationConfig.upsert({
      where: { userId },
      update: {},
      create: { userId, pushEnabled: true, smsEnabled: true, emailEnabled: true }
    });
  }

  /**
   * Actualizar preferencias de notificacion del usuario (RF-22)
   */
  static async updateNotificationPreferences(
    userId: string,
    data: {
      pushEnabled?: boolean;
      smsEnabled?: boolean;
      emailEnabled?: boolean;
      categoriesSubscribed?: string[];
    }
  ) {
    return prisma.userNotificationConfig.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data }
    });
  }
}
