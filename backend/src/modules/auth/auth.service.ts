import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { Role, VerificationStatus } from "@prisma/client";
import { prisma } from "../../config/database.js";
import { ENV } from "../../config/env.js";
import { maskNationalId } from "../../utils/access.js";
import { badRequest, notFound } from "../../utils/http-error.js";
import { audit } from "../../utils/audit.js";
import { sendMail } from "../../utils/mailer.js";

export const hashToken = (raw: string) => crypto.createHash("sha256").update(raw).digest("hex");

export function signToken(user: { id: string; email: string; role: Role; sectorId: string; familyUnitCode: string | null; tokenVersion: number }) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
      sectorId: user.sectorId,
      familyUnitCode: user.familyUnitCode,
      tv: user.tokenVersion
    },
    ENV.JWT_SECRET,
    { expiresIn: ENV.JWT_EXPIRES_IN as any }
  );
}

/** Integrantes del hogar: cuentas con el mismo codigo familiar + integrantes sin cuenta */
export async function householdOf(user: { id: string; sectorId: string; familyUnitCode: string | null }) {
  if (!user.familyUnitCode) return { accounts: [], members: [] };
  const [accounts, members] = await Promise.all([
    prisma.user.findMany({
      where: { sectorId: user.sectorId, familyUnitCode: user.familyUnitCode, isActive: true },
      select: { id: true, firstName: true, lastName: true, householdRelation: true, verificationStatus: true, role: true },
      orderBy: { createdAt: "asc" }
    }),
    prisma.householdMember.findMany({
      where: { sectorId: user.sectorId, familyUnitCode: user.familyUnitCode },
      select: { id: true, fullName: true, relation: true, birthYear: true, createdAt: true },
      orderBy: { createdAt: "asc" }
    })
  ]);
  return {
    accounts: accounts.map((a) => ({ ...a, isSelf: a.id === user.id })),
    members
  };
}

export class AuthService {
  static async register(data: {
    sectorId: string;
    nationalId: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    address: string;
    familyUnitCode?: string;
    role?: Role;
  }) {
    const sector = await prisma.sector.findUnique({ where: { id: data.sectorId } });
    if (!sector) throw { statusCode: 404, message: "El sector especificado no existe" };

    const existingEmail = await prisma.user.findUnique({ where: { email: data.email } });
    if (existingEmail) throw { statusCode: 409, message: "El correo electronico ya se encuentra registrado" };
    const existingId = await prisma.user.findUnique({ where: { nationalId: data.nationalId } });
    if (existingId) throw { statusCode: 409, message: "La identificacion/cedula ya se encuentra registrada" };

    if (data.familyUnitCode) {
      const familyExists = await prisma.user.findFirst({ where: { sectorId: data.sectorId, familyUnitCode: data.familyUnitCode } });
      if (!familyExists) {
        const distinctFamilies = await prisma.user.findMany({
          where: { sectorId: data.sectorId, familyUnitCode: { not: null } },
          distinct: ["familyUnitCode"],
          select: { familyUnitCode: true }
        });
        if (distinctFamilies.length >= sector.maxFamilies) {
          throw {
            statusCode: 400,
            message: `El sector ha alcanzado su capacidad maxima permitida de ${sector.maxFamilies} familias. Debe registrar un nuevo sector.`
          };
        }
      }
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    // Registro publico: nunca se acepta un rol privilegiado desde el body
    const safeRole = data.role === Role.RESIDENTE || data.role === Role.VECINO_VERIFICADO ? data.role : Role.RESIDENTE;
    return prisma.user.create({
      data: {
        sectorId: data.sectorId,
        nationalId: data.nationalId,
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        address: data.address,
        familyUnitCode: data.familyUnitCode || `FAM-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
        role: safeRole,
        verificationStatus: VerificationStatus.PENDIENTE_VERIFICACION
      },
      select: {
        id: true, nationalId: true, email: true, firstName: true, lastName: true, phone: true, address: true,
        familyUnitCode: true, role: true, sectorId: true, createdAt: true
      }
    });
  }

  static async login(credentials: { email: string; password: string }) {
    const user = await prisma.user.findUnique({
      where: { email: credentials.email },
      include: { sector: { select: { id: true, name: true, code: true, status: true } } }
    });
    if (!user) throw { statusCode: 401, message: "Credenciales de acceso invalidas" };
    if (!user.isActive) throw { statusCode: 403, message: "Cuenta de usuario inactiva o suspendida" };
    const isPasswordValid = await bcrypt.compare(credentials.password, user.passwordHash);
    if (!isPasswordValid) throw { statusCode: 401, message: "Credenciales de acceso invalidas" };

    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

    return {
      token: signToken(user),
      user: {
        id: user.id,
        nationalId: user.nationalId,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        address: user.address,
        familyUnitCode: user.familyUnitCode,
        role: user.role,
        verificationStatus: user.verificationStatus,
        sector: user.sector
      }
    };
  }

  static async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        sector: { select: { id: true, name: true, code: true, city: true, centerLat: true, centerLng: true, status: true } }
      }
    });
    if (!user) throw { statusCode: 404, message: "Usuario no encontrado" };

    const { passwordHash: _p, tokenVersion: _t, ...userProfile } = user;
    const household = await householdOf(user);
    return {
      ...userProfile,
      nationalIdMasked: maskNationalId(user.nationalId),
      household: {
        familyUnitCode: user.familyUnitCode,
        name: user.householdName,
        size: user.householdSize,
        relation: user.householdRelation,
        registeredAccounts: household.accounts,
        members: household.members,
        totalMembers: household.accounts.length + household.members.length
      },
      verification: {
        status: user.verificationStatus,
        verifiedAt: user.verifiedAt,
        isVerified: user.verificationStatus === VerificationStatus.VERIFICADO
      },
      consent: { acceptedAt: user.consentAcceptedAt, version: user.consentVersion }
    };
  }

  /** Cambio de contraseña: exige la actual e invalida todas las sesiones (incrementa tokenVersion) */
  static async changePassword(userId: string, data: { currentPassword: string; newPassword: string }, ip?: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw notFound("Usuario no encontrado");
    const isMatch = await bcrypt.compare(data.currentPassword, user.passwordHash);
    if (!isMatch) throw badRequest("La contraseña actual no es correcta");

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash: await bcrypt.hash(data.newPassword, 10),
        passwordChangedAt: new Date(),
        tokenVersion: { increment: 1 }
      }
    });
    await audit(prisma, {
      sectorId: user.sectorId, userId, action: "CAMBIO_CONTRASENA", entity: "User", entityId: userId, ipAddress: ip,
      details: { sessionsInvalidated: true }
    });
    return {
      message: "Contraseña actualizada exitosamente. Las demas sesiones fueron cerradas",
      token: signToken(updated)
    };
  }

  static async forgotPassword(email: string, ip?: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user && user.isActive) {
      const raw = crypto.randomBytes(32).toString("base64url");
      const expiresAt = new Date(Date.now() + ENV.PASSWORD_RESET_TTL_MINUTES * 60 * 1000);
      await prisma.$transaction(async (tx) => {
        // Un solo token vigente por usuario
        await tx.passwordResetToken.updateMany({ where: { userId: user.id, usedAt: null }, data: { usedAt: new Date() } });
        await tx.passwordResetToken.create({ data: { userId: user.id, tokenHash: hashToken(raw), expiresAt, requestedIp: ip } });
        await audit(tx, {
          sectorId: user.sectorId, userId: user.id, action: "SOLICITUD_RECUPERACION_CONTRASENA", entity: "User", entityId: user.id, ipAddress: ip
        });
      });
      const link = `${ENV.FRONTEND_URL}/restablecer-contrasena?token=${raw}`;
      await sendMail(
        user.email,
        "Barrio Seguro: restablecer contraseña",
        `Hola ${user.firstName},\n\nPara restablecer tu contraseña abre este enlace (vence en ${ENV.PASSWORD_RESET_TTL_MINUTES} minutos):\n${link}\n\nSi no lo solicitaste, ignora este mensaje.`
      );
    }
    // Respuesta identica exista o no el correo
    return { message: "Si el correo esta registrado, enviaremos instrucciones para restablecer la contraseña" };
  }

  static async resetPassword(token: string, newPassword: string, ip?: string) {
    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
    if (!record || record.usedAt || record.expiresAt < new Date() || !record.user.isActive) {
      throw badRequest("El enlace de recuperacion es invalido, ya fue usado o vencio");
    }
    await prisma.$transaction(async (tx) => {
      // Marcado atomico: si otra peticion lo uso primero, no se aplica dos veces
      const marked = await tx.passwordResetToken.updateMany({ where: { id: record.id, usedAt: null }, data: { usedAt: new Date() } });
      if (marked.count === 0) throw badRequest("El enlace de recuperacion ya fue usado");
      await tx.user.update({
        where: { id: record.userId },
        data: { passwordHash: await bcrypt.hash(newPassword, 10), passwordChangedAt: new Date(), tokenVersion: { increment: 1 } }
      });
      await audit(tx, {
        sectorId: record.user.sectorId, userId: record.userId, action: "RESTABLECIMIENTO_CONTRASENA", entity: "User", entityId: record.userId, ipAddress: ip
      });
    });
    return { message: "Contraseña restablecida. Inicie sesion con su nueva contraseña" };
  }
}
