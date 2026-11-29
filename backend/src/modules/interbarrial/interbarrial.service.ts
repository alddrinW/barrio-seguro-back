import { prisma } from "../../config/database.js";

export class InterbarrialService {
  /**
   * Solicitar vinculacion bilateral entre barrios (RF-23, RN-05)
   */
  static async requestLink(
    initiatorSectorId: string,
    targetSectorId: string,
    notes?: string
  ) {
    if (initiatorSectorId === targetSectorId) {
      throw { statusCode: 400, message: "No es posible vincular un barrio consigo mismo" };
    }

    const target = await prisma.sector.findUnique({
      where: { id: targetSectorId }
    });

    if (!target) {
      throw { statusCode: 404, message: "El sector objetivo no existe" };
    }

    // Verificar si ya existe una vinculacion previa
    const existing = await prisma.barrioLink.findFirst({
      where: {
        OR: [
          { initiatorSectorId, targetSectorId },
          { initiatorSectorId: targetSectorId, targetSectorId: initiatorSectorId }
        ]
      }
    });

    if (existing && existing.status === "ACEPTADO") {
      throw { statusCode: 409, message: "Los barrios ya se encuentran formalmente vinculados" };
    }

    if (existing && existing.status === "PENDIENTE") {
      throw { statusCode: 409, message: "Ya existe una solicitud de vinculacion pendiente entre estos barrios" };
    }

    const link = await prisma.barrioLink.create({
      data: {
        initiatorSectorId,
        targetSectorId,
        status: "PENDIENTE",
        notes
      },
      include: {
        initiatorSector: { select: { id: true, name: true, code: true } },
        targetSector: { select: { id: true, name: true, code: true } }
      }
    });

    return link;
  }

  /**
   * Obtener solicitudes de vinculacion entrantes
   */
  static async getPendingLinks(sectorId: string) {
    return prisma.barrioLink.findMany({
      where: {
        targetSectorId: sectorId,
        status: "PENDIENTE"
      },
      include: {
        initiatorSector: { select: { id: true, name: true, code: true, city: true } }
      },
      orderBy: { requestedAt: "desc" }
    });
  }

  /**
   * Aceptar solicitud de vinculacion (RF-23)
   */
  static async acceptLink(linkId: string, targetSectorId: string) {
    const link = await prisma.barrioLink.findFirst({
      where: { id: linkId, targetSectorId }
    });

    if (!link) {
      throw { statusCode: 404, message: "Solicitud de vinculacion no encontrada" };
    }

    const updated = await prisma.barrioLink.update({
      where: { id: linkId },
      data: {
        status: "ACEPTADO",
        respondedAt: new Date()
      },
      include: {
        initiatorSector: { select: { name: true, code: true } },
        targetSector: { select: { name: true, code: true } }
      }
    });

    return updated;
  }

  /**
   * Rechazar solicitud de vinculacion
   */
  static async rejectLink(linkId: string, targetSectorId: string) {
    const link = await prisma.barrioLink.findFirst({
      where: { id: linkId, targetSectorId }
    });

    if (!link) {
      throw { statusCode: 404, message: "Solicitud de vinculacion no encontrada" };
    }

    return prisma.barrioLink.update({
      where: { id: linkId },
      data: {
        status: "RECHAZADO",
        respondedAt: new Date()
      }
    });
  }

  /**
   * Difundir alerta a barrios formalmente vinculados (RF-24, RF-25, RN-05)
   */
  static async broadcastIncident(incidentId: string, sectorId: string) {
    const incident = await prisma.incidentAlert.findFirst({
      where: { id: incidentId, sectorId }
    });

    if (!incident) {
      throw { statusCode: 404, message: "Incidente no encontrado en el sector" };
    }

    // Verificar si el sector tiene al menos un vinculo ACEPTADO
    const activeLinks = await prisma.barrioLink.findMany({
      where: {
        OR: [{ initiatorSectorId: sectorId }, { targetSectorId: sectorId }],
        status: "ACEPTADO"
      }
    });

    if (activeLinks.length === 0) {
      throw {
        statusCode: 403,
        message: "No es posible compartir el reporte: el barrio no posee convenios activos con barrios vecinos (RN-05)"
      };
    }

    const updated = await prisma.incidentAlert.update({
      where: { id: incidentId },
      data: { visibility: "BARRIOS_VINCULADOS" }
    });

    return {
      incidentId: updated.id,
      code: updated.code,
      visibility: updated.visibility,
      linkedBarriosCount: activeLinks.length,
      broadcastedAt: new Date()
    };
  }

  /**
   * Canal de mensajeria entre presidentes de barrios vinculados (RF-27)
   */
  static async sendMessage(
    linkId: string,
    senderUserId: string,
    senderSectorId: string,
    message: string
  ) {
    const link = await prisma.barrioLink.findFirst({
      where: {
        id: linkId,
        status: "ACEPTADO",
        OR: [{ initiatorSectorId: senderSectorId }, { targetSectorId: senderSectorId }]
      },
      include: {
        initiatorSector: { select: { id: true, name: true } },
        targetSector: { select: { id: true, name: true } }
      }
    });

    if (!link) {
      throw {
        statusCode: 403,
        message: "No posee un canal de comunicacion activo con el barrio indicado"
      };
    }

    const sectorName =
      link.initiatorSectorId === senderSectorId
        ? link.initiatorSector.name
        : link.targetSector.name;

    const msg = await prisma.interbarrialMessage.create({
      data: {
        linkId,
        senderUserId,
        senderSector: sectorName,
        message
      }
    });

    return msg;
  }

  static async getMessages(linkId: string) {
    return prisma.interbarrialMessage.findMany({
      where: { linkId },
      orderBy: { sentAt: "asc" }
    });
  }

  /**
   * Vista consolidada interbarrial con estadisticas (RF-26)
   */
  static async getConsolidatedStats(sectorId: string) {
    // Obtener todos los barrios vinculados
    const links = await prisma.barrioLink.findMany({
      where: {
        OR: [{ initiatorSectorId: sectorId }, { targetSectorId: sectorId }],
        status: "ACEPTADO"
      }
    });

    const linkedSectorIds = [
      sectorId,
      ...links.map((l) =>
        l.initiatorSectorId === sectorId ? l.targetSectorId : l.initiatorSectorId
      )
    ];

    const [totalIncidents, incidentsByCategory, activeEmergencies, sectors] = await Promise.all([
      prisma.incidentAlert.count({
        where: { sectorId: { in: linkedSectorIds } }
      }),
      prisma.incidentAlert.groupBy({
        by: ["category"],
        where: { sectorId: { in: linkedSectorIds } },
        _count: { id: true }
      }),
      prisma.emergencyAlert.count({
        where: { sectorId: { in: linkedSectorIds }, status: "DISPARADA" }
      }),
      prisma.sector.findMany({
        where: { id: { in: linkedSectorIds } },
        select: { id: true, name: true, code: true, city: true }
      })
    ]);

    return {
      interbarrialNetwork: {
        primarySectorId: sectorId,
        totalLinkedSectors: sectors.length,
        sectors
      },
      consolidatedMetrics: {
        totalIncidents,
        activeEmergencies,
        incidentsByCategory: incidentsByCategory.map((c) => ({
          category: c.category,
          count: c._count.id
        }))
      }
    };
  }
}
