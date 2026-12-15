import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { Role, VerificationStatus } from "@prisma/client";
import { ENV } from "../config/env.js";
import { prisma } from "../config/database.js";
import { sendError } from "../utils/response.utils.js";

export interface AuthUserPayload {
  userId: string;
  email: string;
  role: Role;
  sectorId: string;
  familyUnitCode?: string | null;
  verificationStatus?: VerificationStatus;
  tv?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserPayload;
    }
  }
}

/**
 * Middleware para validar el token JWT en el encabezado Authorization
 */
export async function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    sendError(res, 401, "Cabecera de autenticacion requerida o formato Bearer invalido");
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as AuthUserPayload;

    // Verificacion de existencia y vigencia del usuario en base de datos
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        isActive: true,
        role: true,
        sectorId: true,
        familyUnitCode: true,
        verificationStatus: true,
        suspendedUntil: true,
        tokenVersion: true
      }
    });

    // Sesiones invalidadas por cambio o restablecimiento de contraseña
    if (user && (decoded.tv ?? 0) !== user.tokenVersion) {
      sendError(res, 401, "La sesion fue invalidada. Inicie sesion nuevamente");
      return;
    }

    if (!user || !user.isActive || user.verificationStatus === VerificationStatus.BLOQUEADO) {
      sendError(res, 403, "Usuario inactivo, bloqueado o no encontrado");
      return;
    }

    if (user.verificationStatus === VerificationStatus.SUSPENDIDO && user.suspendedUntil && user.suspendedUntil > new Date()) {
      sendError(res, 403, `Usuario suspendido temporalmente hasta ${user.suspendedUntil.toISOString()}`);
      return;
    }

    req.user = {
      userId: user.id,
      email: decoded.email,
      role: user.role,
      sectorId: user.sectorId,
      familyUnitCode: user.familyUnitCode,
      verificationStatus: user.verificationStatus
    };

    next();
  } catch (error) {
    sendError(res, 401, "Token de autenticacion invalido o expirado");
    return;
  }
}

/**
 * Middleware para autorizacion basada en roles (RBAC)
 */
export function authorizeRoles(...allowedRoles: Role[]) {
  const middleware = (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 401, "Usuario no autenticado");
      return;
    }

    // El rol SUPERADMIN tiene acceso transversal
    if (req.user.role === Role.SUPERADMIN) {
      next();
      return;
    }

    // Compatibilidad para PRESIDENTE con ADMIN_SECTOR
    const userRole = req.user.role;
    const isAllowed = allowedRoles.includes(userRole) ||
      (allowedRoles.includes(Role.ADMIN_SECTOR) && userRole === Role.PRESIDENTE) ||
      (allowedRoles.includes(Role.PRESIDENTE) && userRole === Role.ADMIN_SECTOR) ||
      (allowedRoles.includes(Role.VECINO_LIDER) && userRole === Role.DIRECTIVA) ||
      (allowedRoles.includes(Role.DIRECTIVA) && userRole === Role.VECINO_LIDER) ||
      (allowedRoles.includes(Role.RESIDENTE) && userRole === Role.VECINO_VERIFICADO) ||
      (allowedRoles.includes(Role.VECINO_VERIFICADO) && userRole === Role.RESIDENTE);

    if (!isAllowed) {
      sendError(
        res,
        403,
        "No posee los permisos necesarios para realizar esta operacion"
      );
      return;
    }

    next();
  };
  // Metadatos para generar la documentacion OpenAPI (scripts/generate-swagger.ts)
  (middleware as any).__roles = allowedRoles;
  return middleware;
}

/**
 * Middleware que garantiza que el usuario sea un vecino con estado VERIFICADO (RN-01)
 */
export function requireVerifiedResident(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    sendError(res, 401, "Usuario no autenticado");
    return;
  }

  if (req.user.role === Role.SUPERADMIN || req.user.role === Role.ADMIN_SECTOR || req.user.role === Role.PRESIDENTE) {
    next();
    return;
  }

  if (req.user.verificationStatus !== VerificationStatus.VERIFICADO) {
    sendError(res, 403, "Se requiere ser vecino verificado para realizar esta accion");
    return;
  }

  next();
}
