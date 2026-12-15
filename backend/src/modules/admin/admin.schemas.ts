import { z } from "zod";
import { IncidentCategory, IncidentSeverity, Role, VerificationStatus } from "@prisma/client";
import { paginationQuery } from "../../utils/pagination.js";

export const applyUserSanctionSchema = z.object({
  sanctionType: z.enum(["ADVERTENCIA", "SUSPENSION_TEMPORAL", "BLOQUEO_DEFINITIVO"]),
  reason: z.string().min(5, "El motivo de la sancion es obligatorio"),
  durationDays: z.number().int().min(1).max(365).optional(),
  incidentId: z.string().uuid().optional()
});

export const adminListUsersQuerySchema = z.object({
  ...paginationQuery,
  role: z.nativeEnum(Role).optional(),
  status: z.nativeEnum(VerificationStatus).optional(),
  sectorId: z.string().uuid().optional(),
  isActive: z.enum(["true", "false"]).optional(),
  search: z.string().trim().max(100).optional()
});

export const adminUpdateRoleSchema = z.object({
  role: z.nativeEnum(Role).refine((r) => r !== Role.COLABORADOR_EXTERNO, {
    message: "El rol de colaborador externo aun no esta definido (seccion 6)"
  }),
  reason: z.string().trim().min(5, "Indique el motivo del cambio de rol").max(300)
});

export const CATALOG_TYPES = ["INCIDENT_CATEGORY", "INCIDENT_SEVERITY", "INFRASTRUCTURE_CATEGORY", "EMERGENCY_TYPE", "GROUP_CATEGORY"] as const;

export const createCatalogItemSchema = z
  .object({
    type: z.enum(CATALOG_TYPES),
    code: z.string().trim().min(2).max(40).regex(/^[A-Z0-9_]+$/, "El codigo debe ir en MAYUSCULAS_CON_GUIONES_BAJOS"),
    label: z.string().trim().min(2).max(80),
    description: z.string().trim().max(300).optional(),
    sortOrder: z.number().int().min(0).max(999).default(0),
    isActive: z.boolean().default(true)
  })
  .superRefine((d, ctx) => {
    // Las categorias y urgencias de avisos estan atadas a enums de la base
    if (d.type === "INCIDENT_CATEGORY" && !(d.code in IncidentCategory)) {
      ctx.addIssue({ code: "custom", path: ["code"], message: `Codigo no soportado. Valores: ${Object.keys(IncidentCategory).join(", ")}` });
    }
    if (d.type === "INCIDENT_SEVERITY" && !(d.code in IncidentSeverity)) {
      ctx.addIssue({ code: "custom", path: ["code"], message: `Codigo no soportado. Valores: ${Object.keys(IncidentSeverity).join(", ")}` });
    }
  });

export const updateCatalogItemSchema = z
  .object({
    label: z.string().trim().min(2).max(80).optional(),
    description: z.string().trim().max(300).nullable().optional(),
    sortOrder: z.number().int().min(0).max(999).optional(),
    isActive: z.boolean().optional()
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: "Debe enviar al menos un campo" });

export const listCatalogQuerySchema = z.object({
  type: z.enum(CATALOG_TYPES).optional(),
  includeInactive: z.enum(["true", "false"]).optional()
});

export const auditLogsQuerySchema = z.object({
  sectorId: z.string().uuid().optional(),
  action: z.string().max(80).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(50)
});
