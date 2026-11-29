import bcrypt from "bcryptjs";
import { Role, VerificationStatus } from "@prisma/client";
import { prisma } from "../../config/database.js";

export class UsersService {
  /**
   * Registro nominal de vecino con estado PENDIENTE_VERIFICACION
   */
  static async registerResident(data: {
    sectorId: string;
    nationalId: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    familyUnitCode?: string;
    inviteCode?: string;
  }) {
    const sector = await prisma.sector.findUnique({
      where: { id: data.sectorId }
    });

    if (!sector) {
      throw { statusCode: 404, message: "El sector no existe" };
    }

    // Si se proporciona inviteCode, verificar vigencia
    if (data.inviteCode) {
      const invite = await prisma.sectorInvitation.findFirst({
        where: {
          code: data.inviteCode,
          sectorId: data.sectorId,
          isActive: true,
          expiresAt: { gt: new Date() }
        }
      });
      if (!invite) {
        throw { statusCode: 400, message: "El codigo de invitacion es invalido o ha expirado" };
      }
      await prisma.sectorInvitation.update({
        where: { id: invite.id },
        data: { usedCount: { increment: 1 } }
      });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ nationalId: data.nationalId }, { email: data.email }]
      }
    });

    if (existingUser) {
      throw {
        statusCode: 409,
        message: "Ya existe un usuario registrado con esa cedula o correo electronico"
      };
    }

    const familyCode = data.familyUnitCode || `FAM-${data.nationalId.slice(-4)}`;

    // Control de capacidad barrial
    const familyMemberExists = await prisma.user.findFirst({
      where: {
        sectorId: data.sectorId,
        familyUnitCode: familyCode
      }
    });

    if (!familyMemberExists) {
      const currentFamilies = await prisma.user.findMany({
        where: {
          sectorId: data.sectorId,
          familyUnitCode: { not: null }
        },
        distinct: ["familyUnitCode"],
        select: { familyUnitCode: true }
      });

      if (currentFamilies.length >= sector.maxFamilies) {
        throw {
          statusCode: 422,
          message: `El sector ha alcanzado su capacidad maxima permitida de ${sector.maxFamilies} familias.`
        };
      }
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const newUser = await prisma.user.create({
      data: {
        sectorId: data.sectorId,
        nationalId: data.nationalId,
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        address: data.address,
        familyUnitCode: familyCode,
        role: Role.RESIDENTE,
        verificationStatus: VerificationStatus.PENDIENTE_VERIFICACION
      },
      select: {
        id: true,
        nationalId: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        address: true,
        familyUnitCode: true,
        role: true,
        verificationStatus: true,
        sectorId: true,
        createdAt: true
      }
    });

    await prisma.auditLog.create({
      data: {
        sectorId: data.sectorId,
        userId: newUser.id,
        action: "SOLICITUD_REGISTRO_VECINO",
        entity: "User",
        entityId: newUser.id,
        details: { email: newUser.email, nationalId: newUser.nationalId }
      }
    });

    return newUser;
  }

  /**
   * Obtener solicitudes de verificacion pendientes
   */
  static async getPendingVerifications(sectorId?: string) {
    const whereClause: any = {
      verificationStatus: VerificationStatus.PENDIENTE_VERIFICACION
    };

    if (sectorId) {
      whereClause.sectorId = sectorId;
    }

    const pending = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        nationalId: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        address: true,
        familyUnitCode: true,
        sectorId: true,
        sector: {
          select: { name: true, code: true }
        },
        createdAt: true
      },
      orderBy: { createdAt: "desc" }
    });

    return pending;
  }

  /**
   * Aprobar o rechazar verificacion de vecino
   */
  static async verifyResident(
    userId: string,
    decision: { status: "VERIFICADO" | "RECHAZADO"; notes?: string },
    reviewerId: string
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw { statusCode: 404, message: "Usuario no encontrado" };
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        verificationStatus:
          decision.status === "VERIFICADO"
            ? VerificationStatus.VERIFICADO
            : VerificationStatus.RECHAZADO,
        verifiedAt: new Date(),
        verifiedById: reviewerId
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        verificationStatus: true,
        verifiedAt: true,
        verifiedById: true
      }
    });

    await prisma.auditLog.create({
      data: {
        sectorId: user.sectorId,
        userId: reviewerId,
        action: decision.status === "VERIFICADO" ? "APROBACION_VECINO" : "RECHAZO_VECINO",
        entity: "User",
        entityId: user.id,
        details: { status: decision.status, notes: decision.notes }
      }
    });

    return updated;
  }

  /**
   * Censo de residentes con validacion de capacidad barrial (200 a 250 familias)
   */
  static async censusResident(data: {
    sectorId: string;
    nationalId: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    familyUnitCode: string;
    role?: Role;
    password?: string;
  }) {
    const sector = await prisma.sector.findUnique({
      where: { id: data.sectorId }
    });

    if (!sector) {
      throw { statusCode: 404, message: "El sector no existe" };
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ nationalId: data.nationalId }, { email: data.email }]
      }
    });

    if (existingUser) {
      throw {
        statusCode: 409,
        message: "Ya existe un usuario registrado con esa cedula o correo electronico"
      };
    }

    const familyMemberExists = await prisma.user.findFirst({
      where: {
        sectorId: data.sectorId,
        familyUnitCode: data.familyUnitCode
      }
    });

    if (!familyMemberExists) {
      const currentFamilies = await prisma.user.findMany({
        where: {
          sectorId: data.sectorId,
          familyUnitCode: { not: null }
        },
        distinct: ["familyUnitCode"],
        select: { familyUnitCode: true }
      });

      if (currentFamilies.length >= sector.maxFamilies) {
        throw {
          statusCode: 400,
          message: `El sector ha alcanzado su capacidad maxima permitida de ${sector.maxFamilies} familias. No es posible censar nuevas familias.`
        };
      }
    }

    const defaultPassword = data.password || "VecinoSeguro2026!";
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const newUser = await prisma.user.create({
      data: {
        sectorId: data.sectorId,
        nationalId: data.nationalId,
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        address: data.address,
        familyUnitCode: data.familyUnitCode,
        role: data.role || Role.RESIDENTE,
        verificationStatus: VerificationStatus.VERIFICADO
      },
      select: {
        id: true,
        nationalId: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        address: true,
        familyUnitCode: true,
        role: true,
        sectorId: true,
        createdAt: true
      }
    });

    return newUser;
  }

  static async listBySector(sectorId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: { sectorId },
        skip,
        take: limit,
        select: {
          id: true,
          nationalId: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          address: true,
          familyUnitCode: true,
          role: true,
          verificationStatus: true,
          isActive: true,
          createdAt: true
        },
        orderBy: { createdAt: "desc" }
      }),
      prisma.user.count({ where: { sectorId } })
    ]);

    return {
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  static async getCensusSummary(sectorId: string) {
    const sector = await prisma.sector.findUnique({
      where: { id: sectorId }
    });

    if (!sector) {
      throw { statusCode: 404, message: "El sector no existe" };
    }

    const [totalResidents, uniqueFamilies, roleDistribution] = await Promise.all([
      prisma.user.count({ where: { sectorId, isActive: true } }),
      prisma.user.findMany({
        where: { sectorId, isActive: true, familyUnitCode: { not: null } },
        distinct: ["familyUnitCode"],
        select: { familyUnitCode: true }
      }),
      prisma.user.groupBy({
        by: ["role"],
        where: { sectorId, isActive: true },
        _count: { id: true }
      })
    ]);

    const familyCount = uniqueFamilies.length;
    const capacityOccupancyPercent = parseFloat(
      ((familyCount / sector.maxFamilies) * 100).toFixed(2)
    );

    return {
      sectorId: sector.id,
      sectorName: sector.name,
      sectorCode: sector.code,
      maxFamiliesCapacity: sector.maxFamilies,
      currentFamiliesCount: familyCount,
      totalActiveResidents: totalResidents,
      capacityOccupancyPercent,
      isCapacityAvailable: familyCount < sector.maxFamilies,
      roleDistribution: roleDistribution.map((r) => ({
        role: r.role,
        count: r._count.id
      }))
    };
  }

  static async updateUserRole(userId: string, data: { role: Role; isActive?: boolean }) {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw { statusCode: 404, message: "Usuario no encontrado" };
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        role: data.role,
        ...(data.isActive !== undefined && { isActive: data.isActive })
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        updatedAt: true
      }
    });

    return updatedUser;
  }
}
