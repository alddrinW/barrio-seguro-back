import bcrypt from "bcryptjs";
import { Prisma, Role, SectorStatus, VerificationStatus } from "@prisma/client";
import { prisma } from "../../config/database.js";
import { Actor, AUTHORITY_ROLES, PRESIDENT_ROLES, isPresident, isPresidentOfSector } from "../../utils/access.js";
import { badRequest, forbidden, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";

export class SectorsService {
  /**
   * Registro independiente de un nuevo sector barrial
   */
  static async create(data: {
    name: string;
    code: string;
    description?: string;
    city: string;
    provinceState: string;
    postalCode?: string;
    centerLat: number;
    centerLng: number;
    maxFamilies?: number;
    boundaryGeoJson?: any;
    status?: SectorStatus;
  }) {
    const existingCode = await prisma.sector.findUnique({
      where: { code: data.code }
    });

    if (existingCode) {
      throw { statusCode: 409, message: "El codigo de sector ya se encuentra registrado" };
    }

    const sector = await prisma.sector.create({
      data: {
        name: data.name,
        code: data.code,
        description: data.description,
        city: data.city,
        provinceState: data.provinceState,
        postalCode: data.postalCode,
        centerLat: data.centerLat,
        centerLng: data.centerLng,
        maxFamilies: data.maxFamilies ?? 250,
        boundaryGeoJson: data.boundaryGeoJson,
        status: data.status ?? SectorStatus.ACTIVO
      }
    });

    return sector;
  }

  /**
   * Listar todos los sectores activos
   */
  static async listAll(filters?: { city?: string; status?: SectorStatus }) {
    const whereClause: Prisma.SectorWhereInput = {};

    if (filters?.city) {
      whereClause.city = { contains: filters.city, mode: "insensitive" };
    }
    if (filters?.status) {
      whereClause.status = filters.status;
    }

    const sectors = await prisma.sector.findMany({
      where: whereClause,
      include: {
        _count: {
          select: {
            users: true,
            pois: true,
            events: true,
            incidents: true
          }
        }
      },
      orderBy: { name: "asc" }
    });

    // Calcular familias unicas para cada sector
    const sectorsWithStats = await Promise.all(
      sectors.map(async (sector) => {
        const distinctFamilies = await prisma.user.findMany({
          where: {
            sectorId: sector.id,
            familyUnitCode: { not: null }
          },
          distinct: ["familyUnitCode"],
          select: { familyUnitCode: true }
        });

        return {
          ...sector,
          currentFamiliesCount: distinctFamilies.length,
          availableFamilySlots: Math.max(0, sector.maxFamilies - distinctFamilies.length),
          occupancyPercentage: Number(
            ((distinctFamilies.length / sector.maxFamilies) * 100).toFixed(1)
          )
        };
      })
    );

    return sectorsWithStats;
  }

  /**
   * Obtener detalle de sector por ID
   */
  static async getById(id: string) {
    const sector = await prisma.sector.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            pois: true,
            events: true,
            vacantHouses: true,
            incidents: true
          }
        }
      }
    });

    if (!sector) {
      throw { statusCode: 404, message: "Sector no encontrado" };
    }

    const distinctFamilies = await prisma.user.findMany({
      where: {
        sectorId: sector.id,
        familyUnitCode: { not: null }
      },
      distinct: ["familyUnitCode"],
      select: { familyUnitCode: true }
    });

    return {
      ...sector,
      currentFamiliesCount: distinctFamilies.length,
      availableFamilySlots: Math.max(0, sector.maxFamilies - distinctFamilies.length),
      occupancyPercentage: Number(
        ((distinctFamilies.length / sector.maxFamilies) * 100).toFixed(1)
      )
    };
  }

  /**
   * Actualizar parametros del sector
   */
  static async update(id: string, data: Partial<Prisma.SectorUpdateInput>) {
    const sector = await prisma.sector.findUnique({ where: { id } });
    if (!sector) {
      throw { statusCode: 404, message: "Sector no encontrado" };
    }

    const updated = await prisma.sector.update({
      where: { id },
      data
    });

    return updated;
  }

  /**
   * Estadisticas territoriales y de censo del sector
   */
  static async getStats(id: string) {
    const sector = await prisma.sector.findUnique({
      where: { id }
    });

    if (!sector) {
      throw { statusCode: 404, message: "Sector no encontrado" };
    }

    const [totalResidents, distinctFamilies, totalPois, totalIncidents, activeVacantHouses] =
      await Promise.all([
        prisma.user.count({ where: { sectorId: id, isActive: true } }),
        prisma.user.findMany({
          where: { sectorId: id, familyUnitCode: { not: null } },
          distinct: ["familyUnitCode"],
          select: { familyUnitCode: true }
        }),
        prisma.poiLocation.groupBy({
          by: ["type"],
          where: { sectorId: id },
          _count: { _all: true }
        }),
        prisma.incidentAlert.groupBy({
          by: ["status"],
          where: { sectorId: id },
          _count: { _all: true }
        }),
        prisma.vacantHouse.count({
          where: { sectorId: id, status: "VIGILANCIA_ACTIVA" }
        })
      ]);

    return {
      sectorId: sector.id,
      sectorName: sector.name,
      capacity: {
        maxFamilies: sector.maxFamilies,
        currentFamilies: distinctFamilies.length,
        availableSlots: Math.max(0, sector.maxFamilies - distinctFamilies.length),
        totalResidents
      },
      poisSummary: totalPois.map((p) => ({ type: p.type, count: p._count._all })),
      incidentsSummary: totalIncidents.map((i) => ({ status: i.status, count: i._count._all })),
      activeVacantHouses
    };
  }

  /**
   * Traspaso legal de presidencia barrial con preservacion historica (RF-05, RN-07).
   * Solo la presidencia del propio sector (o SUPERADMIN), confirmando con su contraseña actual.
   * El sucesor debe ser residente verificado y activo del mismo sector.
   */
  static async transferPresidency(
    sectorId: string,
    actor: Actor,
    data: { newPresidentUserId: string; currentPassword: string; reason: string; documentUrl?: string },
    ip?: string
  ) {
    const sector = await prisma.sector.findUnique({ where: { id: sectorId } });
    if (!sector) throw notFound("Sector no encontrado");
    if (!isPresidentOfSector(actor, sectorId)) throw forbidden("Solo la presidencia de este sector puede traspasarla");

    const caller = await prisma.user.findUnique({ where: { id: actor.userId } });
    if (!caller || !(await bcrypt.compare(data.currentPassword, caller.passwordHash))) {
      throw badRequest("La contraseña actual no es correcta");
    }
    if (data.newPresidentUserId === actor.userId) throw badRequest("El sucesor debe ser una persona distinta");

    const newPresident = await prisma.user.findFirst({
      where: {
        id: data.newPresidentUserId,
        sectorId,
        isActive: true,
        verificationStatus: VerificationStatus.VERIFICADO,
        role: { notIn: [Role.SUPERADMIN, ...AUTHORITY_ROLES] }
      }
    });
    if (!newPresident) {
      throw badRequest("El usuario designado para la presidencia debe ser un vecino verificado y activo del mismo sector");
    }

    // Presidente saliente: el actual del sector (si el que traspasa es SUPERADMIN, se toma sector.presidentId)
    const previousPresidentId = isPresident(actor) ? actor.userId : sector.presidentId;

    const transfer = await prisma.$transaction(async (tx) => {
      const record = await tx.presidencyTransferHistory.create({
        data: {
          sectorId,
          previousPresidentId: previousPresidentId ?? actor.userId,
          newPresidentId: data.newPresidentUserId,
          reason: data.reason,
          documentUrl: data.documentUrl
        }
      });
      await tx.user.update({ where: { id: data.newPresidentUserId }, data: { role: Role.ADMIN_SECTOR } });
      if (previousPresidentId && previousPresidentId !== data.newPresidentUserId) {
        await tx.user.updateMany({
          where: { id: previousPresidentId, role: { in: PRESIDENT_ROLES } },
          data: { role: Role.VECINO_LIDER }
        });
      }
      await tx.sector.update({ where: { id: sectorId }, data: { presidentId: data.newPresidentUserId } });
      await audit(tx, {
        sectorId,
        userId: actor.userId,
        action: "TRASPASO_PRESIDENCIA",
        entity: "Sector",
        entityId: sectorId,
        ipAddress: ip,
        details: { previousPresidentId, newPresidentId: data.newPresidentUserId, reason: data.reason, passwordConfirmed: true }
      });
      return record;
    });

    return {
      sectorId,
      transferId: transfer.id,
      previousPresidentId,
      newPresidentId: data.newPresidentUserId,
      reason: data.reason,
      transferredAt: transfer.transferredAt
    };
  }

  /**
   * Generar invitaciones mediante enlace y codigo alfanumerico (RF-06)
   */
  static async createInvitation(
    sectorId: string,
    data: { maxUses?: number; expiresInDays?: number }
  ) {
    const sector = await prisma.sector.findUnique({
      where: { id: sectorId }
    });

    if (!sector) {
      throw { statusCode: 404, message: "Sector no encontrado" };
    }

    const days = data.expiresInDays ?? 30;
    const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const code = `INV-${sector.code.replace(/[^A-Z0-9]/g, "")}-${randomSuffix}`;

    const invitation = await prisma.sectorInvitation.create({
      data: {
        sectorId,
        code,
        maxUses: data.maxUses ?? 50,
        expiresAt
      }
    });

    return {
      invitationId: invitation.id,
      sectorId,
      code: invitation.code,
      maxUses: invitation.maxUses,
      expiresAt: invitation.expiresAt,
      inviteUrl: `https://app.barrioseguro.ec/join?code=${invitation.code}`
    };
  }
}
