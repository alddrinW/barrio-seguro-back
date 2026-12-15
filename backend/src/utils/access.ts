import { Role } from "@prisma/client";
import { forbidden } from "./http-error.js";

export interface Actor {
  userId: string;
  role: Role;
  sectorId: string;
  verificationStatus?: string;
}

export const PRESIDENT_ROLES: Role[] = [Role.ADMIN_SECTOR, Role.PRESIDENTE];
export const DIRECTIVA_ROLES: Role[] = [Role.DIRECTIVA, Role.VECINO_LIDER];
export const SECTOR_STAFF_ROLES: Role[] = [...PRESIDENT_ROLES, ...DIRECTIVA_ROLES];
export const AUTHORITY_ROLES: Role[] = [Role.AUTORIDAD, Role.AUTORIDAD_POLICIAL];
export const RESIDENT_ROLES: Role[] = [Role.RESIDENTE, Role.VECINO_VERIFICADO];

export const isSuperadmin = (a: Actor) => a.role === Role.SUPERADMIN;
export const isPresident = (a: Actor) => PRESIDENT_ROLES.includes(a.role);
export const isSectorStaff = (a: Actor) => SECTOR_STAFF_ROLES.includes(a.role);
export const isAuthority = (a: Actor) => AUTHORITY_ROLES.includes(a.role);

/** Personal del sector (presidencia/directiva) del mismo sector, o superadmin */
export function isStaffOfSector(a: Actor, sectorId: string): boolean {
  return isSuperadmin(a) || (isSectorStaff(a) && a.sectorId === sectorId);
}

export function isPresidentOfSector(a: Actor, sectorId: string): boolean {
  return isSuperadmin(a) || (isPresident(a) && a.sectorId === sectorId);
}

/**
 * Resuelve el sector sobre el que opera el actor. Solo SUPERADMIN puede pedir otro sector;
 * cualquier otro rol que envie un sectorId ajeno recibe 403.
 */
export function resolveSectorScope(a: Actor, requested?: string | null): string | undefined {
  if (isSuperadmin(a)) return requested || undefined;
  if (requested && requested !== a.sectorId) {
    throw forbidden("No puede consultar ni modificar datos de otro sector");
  }
  return a.sectorId;
}

/** Igual que resolveSectorScope pero siempre devuelve un sector (el del token por defecto) */
export function requireSectorScope(a: Actor, requested?: string | null): string {
  return resolveSectorScope(a, requested) || a.sectorId;
}

export function actorFromReq(req: { user?: any }): Actor {
  const u = req.user!;
  return {
    userId: u.userId,
    role: u.role,
    sectorId: u.sectorId,
    verificationStatus: u.verificationStatus
  };
}

export function maskNationalId(nationalId: string): string {
  if (!nationalId) return nationalId;
  const visible = nationalId.slice(-4);
  return `${"*".repeat(Math.max(0, nationalId.length - 4))}${visible}`;
}
