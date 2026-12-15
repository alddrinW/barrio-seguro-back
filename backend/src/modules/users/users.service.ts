import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Prisma, Role, VerificationStatus } from "@prisma/client";
import { prisma } from "../../config/database.js";
import {
  Actor,
  AUTHORITY_ROLES,
  PRESIDENT_ROLES,
  isStaffOfSector,
  isSuperadmin,
  maskNationalId,
  requireSectorScope,
  resolveSectorScope
} from "../../utils/access.js";
import { badRequest, conflict, forbidden, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";
import { normalizeEcuadorPhone } from "../../utils/phone.js";
import { pageArgs, pageMeta } from "../../utils/pagination.js";
import { householdOf } from "../auth/auth.service.js";

/** Roles que un presidente/directiva puede otorgar dentro de su sector */
const ASSIGNABLE_BY_SECTOR_STAFF: Role[] = [Role.RESIDENTE, Role.VECINO_VERIFICADO, Role.DIRECTIVA, Role.VECINO_LIDER];

function phoneOr400(raw: string) {
  const n = normalizeEcuadorPhone(raw);
  if (!n) throw badRequest("Telefono invalido. Use un numero ecuatoriano (09XXXXXXXX, 0X XXX XXXX o +593...)");
  return n;
}

async function generateFamilyCode(sectorCode: string) {
  const prefix = sectorCode.replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 8);
  for (let i = 0; i < 5; i++) {
    const code = `FAM-${prefix}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const used = await prisma.user.count({ where: { familyUnitCode: code } });
    if (!used) return code;
  }
  return `FAM-${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
}

async function assertFamilyCapacity(sector: { id: string; maxFamilies: number }, familyCode: string, status = 422) {
  const exists = await prisma.user.findFirst({ where: { sectorId: sector.id, familyUnitCode: familyCode }, select: { id: true } });
  if (exists) return;
  const families = await prisma.user.findMany({
    where: { sectorId: sector.id, familyUnitCode: { not: null } },
    distinct: ["familyUnitCode"],
    select: { familyUnitCode: true }
  });
  if (families.length >= sector.maxFamilies) {
    throw { statusCode: status, message: `El sector ha alcanzado su capacidad maxima permitida de ${sector.maxFamilies} familias.` };
  }
}

const publicUserSelect = {
  id: true, firstName: true, lastName: true, email: true, phone: true, address: true, role: true,
  verificationStatus: true, isActive: true, sectorId: true, familyUnitCode: true, nationalId: true, createdAt: true
} satisfies Prisma.UserSelect;

export class UsersService {
  static async registerResident(data: any, ip?: string) {
    const sector = await prisma.sector.findUnique({ where: { id: data.sectorId } });
    if (!sector) throw notFound("El sector no existe");

    const phone = phoneOr400(data.phone);
    const existingUser = await prisma.user.findFirst({ where: { OR: [{ nationalId: data.nationalId }, { email: data.email }] } });
    if (existingUser) throw conflict("Ya existe un usuario registrado con esa cedula o correo electronico");

    const code: string | undefined = data.invitationCode ?? data.inviteCode;
    let invitationId: string | null = null;
    if (code) {
      const invite = await prisma.sectorInvitation.findUnique({ where: { code } });
      if (!invite || !invite.isActive || invite.sectorId !== data.sectorId) {
        throw badRequest("El codigo de invitacion es invalido para este sector");
      }
      if (invite.expiresAt <= new Date()) throw badRequest("El codigo de invitacion ha expirado");
      if (invite.usedCount >= invite.maxUses) throw badRequest("El codigo de invitacion ya alcanzo su limite de usos");
      invitationId = invite.id;
    }

    const familyCode: string = data.familyUnitCode || (await generateFamilyCode(sector.code));
    await assertFamilyCapacity(sector, familyCode);
    const passwordHash = await bcrypt.hash(data.password, 10);

    return prisma.$transaction(async (tx) => {
      if (invitationId) {
        // Consumo atomico del cupo de la invitacion
        const consumed = await tx.$executeRaw`
          UPDATE "sector_invitations" SET "usedCount" = "usedCount" + 1
          WHERE "id" = ${invitationId} AND "usedCount" < "maxUses" AND "isActive" = true AND "expiresAt" > NOW()`;
        if (consumed === 0) throw badRequest("El codigo de invitacion ya no esta disponible");
      }

      const newUser = await tx.user.create({
        data: {
          sectorId: data.sectorId,
          nationalId: data.nationalId,
          email: data.email,
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          phone,
          address: data.address,
          familyUnitCode: familyCode,
          householdName: data.householdName,
          householdSize: data.householdSize,
          householdRelation: data.householdRelation,
          consentAcceptedAt: data.consentAccepted ? new Date() : null,
          consentVersion: data.consentAccepted ? data.consentVersion ?? "v1" : null,
          role: Role.RESIDENTE,
          verificationStatus: VerificationStatus.PENDIENTE_VERIFICACION
        },
        select: {
          id: true, nationalId: true, email: true, firstName: true, lastName: true, phone: true, address: true,
          familyUnitCode: true, householdName: true, householdSize: true, householdRelation: true, consentAcceptedAt: true,
          role: true, verificationStatus: true, sectorId: true, createdAt: true
        }
      });

      await audit(tx, {
        sectorId: data.sectorId, userId: newUser.id, action: "SOLICITUD_REGISTRO_VECINO", entity: "User", entityId: newUser.id, ipAddress: ip,
        details: { email: newUser.email, invitationUsed: !!invitationId, consent: !!data.consentAccepted }
      });
      return newUser;
    });
  }

  static async updateMe(actor: Actor, data: any, ip?: string) {
    const user = await prisma.user.findUnique({ where: { id: actor.userId } });
    if (!user) throw notFound("Usuario no encontrado");

    const update: Prisma.UserUncheckedUpdateInput = {};
    for (const k of ["firstName", "lastName", "householdName", "householdSize", "householdRelation"]) {
      if (data[k] !== undefined) (update as any)[k] = data[k];
    }
    if (data.phone !== undefined) update.phone = phoneOr400(data.phone);

    const addressChanged = data.address !== undefined && data.address.trim() !== user.address.trim();
    const sectorChanged = data.sectorId !== undefined && data.sectorId !== user.sectorId;
    if (addressChanged) update.address = data.address;

    if (sectorChanged) {
      if (user.role === Role.SUPERADMIN || PRESIDENT_ROLES.includes(user.role) || AUTHORITY_ROLES.includes(user.role)) {
        throw conflict("Su rol no permite cambiar de sector desde el perfil (use el traspaso de presidencia o contacte al administrador)");
      }
      const sector = await prisma.sector.findUnique({ where: { id: data.sectorId } });
      if (!sector) throw notFound("El sector indicado no existe");
      const newFamilyCode = await generateFamilyCode(sector.code);
      await assertFamilyCapacity(sector, newFamilyCode, 409);
      update.sectorId = sector.id;
      update.familyUnitCode = newFamilyCode;
      // Un cambio de sector deja de ser directiva del sector anterior
      if (user.role === Role.DIRECTIVA || user.role === Role.VECINO_LIDER) update.role = Role.RESIDENTE;
    }

    const requiresVerification = (addressChanged || sectorChanged) && user.role !== Role.SUPERADMIN;
    if (requiresVerification) {
      update.verificationStatus = VerificationStatus.PENDIENTE_VERIFICACION;
      update.verifiedAt = null;
      update.verifiedById = null;
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: update,
      select: {
        id: true, firstName: true, lastName: true, phone: true, address: true, sectorId: true, familyUnitCode: true,
        householdName: true, householdSize: true, householdRelation: true, role: true, verificationStatus: true, updatedAt: true
      }
    });
    await audit(prisma, {
      sectorId: updated.sectorId, userId: user.id, action: "ACTUALIZACION_PERFIL", entity: "User", entityId: user.id, ipAddress: ip,
      details: { fields: Object.keys(data), requiresVerification, previousSectorId: sectorChanged ? user.sectorId : undefined }
    });
    return { user: updated, requiresVerification };
  }

  static async getFamily(actor: Actor) {
    const user = await prisma.user.findUnique({ where: { id: actor.userId } });
    if (!user) throw notFound("Usuario no encontrado");
    const h = await householdOf(user);
    return {
      familyUnitCode: user.familyUnitCode,
      householdName: user.householdName,
      householdSize: user.householdSize,
      registeredAccounts: h.accounts,
      members: h.members,
      totalMembers: h.accounts.length + h.members.length
    };
  }

  static async addFamilyMember(actor: Actor, data: { fullName: string; relation: string; birthYear?: number; nationalId?: string }, ip?: string) {
    const user = await prisma.user.findUnique({ where: { id: actor.userId }, include: { sector: true } });
    if (!user) throw notFound("Usuario no encontrado");
    let familyUnitCode = user.familyUnitCode;
    if (!familyUnitCode) {
      familyUnitCode = await generateFamilyCode(user.sector.code);
      await prisma.user.update({ where: { id: user.id }, data: { familyUnitCode } });
    }
    const count = await prisma.householdMember.count({ where: { sectorId: user.sectorId, familyUnitCode } });
    if (count >= 30) throw conflict("El hogar alcanzo el maximo de 30 integrantes registrados");
    if (data.nationalId) {
      const dup = await prisma.householdMember.findFirst({ where: { sectorId: user.sectorId, familyUnitCode, nationalId: data.nationalId } });
      if (dup) throw conflict("Ese integrante ya esta registrado en el hogar");
    }
    const member = await prisma.householdMember.create({
      data: { sectorId: user.sectorId, familyUnitCode, createdById: user.id, ...data }
    });
    await audit(prisma, {
      sectorId: user.sectorId, userId: user.id, action: "ALTA_INTEGRANTE_HOGAR", entity: "HouseholdMember", entityId: member.id, ipAddress: ip
    });
    return { ...member, nationalId: member.nationalId ? maskNationalId(member.nationalId) : null };
  }

  /** Listado para directiva (ej. elegir nuevo presidente): solo su sector salvo SUPERADMIN */
  static async listUsers(actor: Actor, q: any) {
    const sectorId = resolveSectorScope(actor, q.sectorId);
    const where: Prisma.UserWhereInput = { isActive: true };
    if (sectorId) where.sectorId = sectorId;
    if (q.status) where.verificationStatus = q.status;
    if (q.role) where.role = q.role;
    if (q.search) {
      where.OR = [
        { firstName: { contains: q.search, mode: "insensitive" } },
        { lastName: { contains: q.search, mode: "insensitive" } },
        { email: { contains: q.search, mode: "insensitive" } }
      ];
    }
    const { skip, take, page, limit } = pageArgs(q);
    const [items, total] = await Promise.all([
      prisma.user.findMany({ where, skip, take, select: publicUserSelect, orderBy: [{ lastName: "asc" }, { firstName: "asc" }] }),
      prisma.user.count({ where })
    ]);
    return {
      items: items.map(({ nationalId, ...u }) => ({ ...u, nationalIdMasked: maskNationalId(nationalId) })),
      pagination: pageMeta(total, page, limit)
    };
  }

  static async getPendingVerifications(actor: Actor, sectorId?: string) {
    const scope = resolveSectorScope(actor, sectorId);
    const where: Prisma.UserWhereInput = { verificationStatus: VerificationStatus.PENDIENTE_VERIFICACION };
    if (scope) where.sectorId = scope;
    return prisma.user.findMany({
      where,
      select: {
        id: true, nationalId: true, email: true, firstName: true, lastName: true, phone: true, address: true,
        familyUnitCode: true, householdName: true, householdSize: true, sectorId: true,
        sector: { select: { name: true, code: true } }, createdAt: true
      },
      orderBy: { createdAt: "desc" }
    });
  }

  static async verifyResident(userId: string, decision: { status: "VERIFICADO" | "RECHAZADO"; notes?: string }, actor: Actor, ip?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw notFound("Usuario no encontrado");
    if (!isStaffOfSector(actor, user.sectorId)) throw forbidden("Solo la directiva del sector del vecino puede verificarlo");
    if (user.id === actor.userId) throw forbidden("No puede verificar su propia cuenta");

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        verificationStatus: decision.status === "VERIFICADO" ? VerificationStatus.VERIFICADO : VerificationStatus.RECHAZADO,
        verifiedAt: new Date(),
        verifiedById: actor.userId
      },
      select: { id: true, email: true, firstName: true, lastName: true, verificationStatus: true, verifiedAt: true, verifiedById: true }
    });
    await audit(prisma, {
      sectorId: user.sectorId, userId: actor.userId,
      action: decision.status === "VERIFICADO" ? "APROBACION_VECINO" : "RECHAZO_VECINO",
      entity: "User", entityId: user.id, ipAddress: ip, details: { status: decision.status, notes: decision.notes }
    });
    return updated;
  }

  static async censusResident(data: any, actor: Actor, ip?: string) {
    const sectorId = requireSectorScope(actor, data.sectorId);
    const sector = await prisma.sector.findUnique({ where: { id: sectorId } });
    if (!sector) throw notFound("El sector no existe");
    if (!isSuperadmin(actor) && data.role && !ASSIGNABLE_BY_SECTOR_STAFF.includes(data.role)) {
      throw forbidden("No puede asignar ese rol desde el censo");
    }
    const existingUser = await prisma.user.findFirst({ where: { OR: [{ nationalId: data.nationalId }, { email: data.email }] } });
    if (existingUser) throw conflict("Ya existe un usuario registrado con esa cedula o correo electronico");
    await assertFamilyCapacity(sector, data.familyUnitCode, 400);

    const passwordHash = await bcrypt.hash(data.password || "VecinoSeguro2026!", 10);
    const newUser = await prisma.user.create({
      data: {
        sectorId,
        nationalId: data.nationalId,
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: normalizeEcuadorPhone(data.phone) ?? data.phone,
        address: data.address,
        familyUnitCode: data.familyUnitCode,
        role: data.role || Role.RESIDENTE,
        verificationStatus: VerificationStatus.VERIFICADO,
        verifiedAt: new Date(),
        verifiedById: actor.userId
      },
      select: {
        id: true, nationalId: true, email: true, firstName: true, lastName: true, phone: true, address: true,
        familyUnitCode: true, role: true, sectorId: true, createdAt: true
      }
    });
    await audit(prisma, {
      sectorId, userId: actor.userId, action: "CENSO_VECINO", entity: "User", entityId: newUser.id, ipAddress: ip, details: { role: newUser.role }
    });
    return newUser;
  }

  static async listBySector(actor: Actor, sectorId: string, page = 1, limit = 20) {
    if (!isStaffOfSector(actor, sectorId)) throw forbidden("Solo la directiva del sector puede consultar el padron");
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: { sectorId },
        skip,
        take: limit,
        select: {
          id: true, nationalId: true, email: true, firstName: true, lastName: true, phone: true, address: true,
          familyUnitCode: true, role: true, verificationStatus: true, isActive: true, createdAt: true
        },
        orderBy: { createdAt: "desc" }
      }),
      prisma.user.count({ where: { sectorId } })
    ]);
    return { users, pagination: pageMeta(total, page, limit) };
  }

  static async getCensusSummary(actor: Actor, sectorId: string) {
    resolveSectorScope(actor, sectorId);
    const sector = await prisma.sector.findUnique({ where: { id: sectorId } });
    if (!sector) throw notFound("El sector no existe");

    const [totalResidents, uniqueFamilies, roleDistribution] = await Promise.all([
      prisma.user.count({ where: { sectorId, isActive: true } }),
      prisma.user.findMany({
        where: { sectorId, isActive: true, familyUnitCode: { not: null } },
        distinct: ["familyUnitCode"],
        select: { familyUnitCode: true }
      }),
      prisma.user.groupBy({ by: ["role"], where: { sectorId, isActive: true }, _count: { id: true } })
    ]);
    const familyCount = uniqueFamilies.length;
    return {
      sectorId: sector.id,
      sectorName: sector.name,
      sectorCode: sector.code,
      maxFamiliesCapacity: sector.maxFamilies,
      currentFamiliesCount: familyCount,
      totalActiveResidents: totalResidents,
      capacityOccupancyPercent: parseFloat(((familyCount / sector.maxFamilies) * 100).toFixed(2)),
      isCapacityAvailable: familyCount < sector.maxFamilies,
      roleDistribution: roleDistribution.map((r) => ({ role: r.role, count: r._count.id }))
    };
  }

  /** Cambio de rol desde el sector: misma comunidad y sin otorgar roles de presidencia, autoridad o superadmin */
  static async updateUserRole(userId: string, data: { role: Role; isActive?: boolean }, actor: Actor, ip?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw notFound("Usuario no encontrado");
    if (user.id === actor.userId) throw forbidden("No puede modificar su propio rol");
    if (!isSuperadmin(actor)) {
      if (user.sectorId !== actor.sectorId) throw forbidden("No puede modificar usuarios de otro sector");
      if (!ASSIGNABLE_BY_SECTOR_STAFF.includes(data.role)) {
        throw forbidden("Ese rol solo lo asigna SUPERADMIN (presidencia: use el traspaso)");
      }
      if (user.role === Role.SUPERADMIN || PRESIDENT_ROLES.includes(user.role)) {
        throw forbidden("No puede modificar el rol de la presidencia o de un superadministrador");
      }
    }
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role: data.role, ...(data.isActive !== undefined && { isActive: data.isActive }) },
      select: { id: true, email: true, firstName: true, lastName: true, role: true, isActive: true, updatedAt: true }
    });
    await audit(prisma, {
      sectorId: user.sectorId, userId: actor.userId, action: "CAMBIO_ROL_USUARIO", entity: "User", entityId: userId, ipAddress: ip,
      details: { from: user.role, to: data.role, isActive: data.isActive }
    });
    return updatedUser;
  }
}
