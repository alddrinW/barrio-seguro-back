import { z } from "zod";
import { paginationQuery } from "../../utils/pagination.js";

export const createCommunityGroupSchema = z.object({
  name: z.string().trim().min(3, "El nombre del grupo debe tener al menos 3 caracteres").max(80),
  description: z.string().max(1000).optional(),
  category: z.string().trim().max(60).default("COMISION")
});

export const updateCommunityGroupSchema = z
  .object({
    name: z.string().trim().min(3).max(80).optional(),
    description: z.string().max(1000).nullable().optional(),
    category: z.string().trim().min(2).max(60).optional(),
    isActive: z.boolean().optional()
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: "Debe enviar al menos un campo" });

export const createCommunityNoticeSchema = z.object({
  title: z.string().min(3, "El titulo debe tener al menos 3 caracteres").max(120),
  content: z.string().min(5, "El contenido debe tener al menos 5 caracteres").max(5000),
  isPinned: z.boolean().default(false),
  expiresAt: z.string().datetime().optional()
});

export const createCommunityPollSchema = z.object({
  title: z.string().min(5, "El titulo de la consulta debe tener al menos 5 caracteres").max(200),
  description: z.string().max(2000).optional(),
  pollType: z.enum(["BINARIA", "OPCION_MULTIPLE", "ELECCION_COMITE"]).default("BINARIA"),
  closingDate: z.string().datetime(),
  options: z.array(z.string().trim().min(1).max(120)).min(2, "Debe incluir al menos 2 opciones de votacion").max(20)
});

export const votePollSchema = z.object({
  optionId: z.string().uuid("optionId debe ser un UUID valido")
});

export const updatePollStatusSchema = z.object({
  status: z.enum(["ANULADA", "CERRADA"]),
  reason: z.string().trim().min(10, "El motivo es obligatorio (minimo 10 caracteres)").max(500)
});

export const createInfrastructureRequestSchema = z.object({
  title: z.string().trim().min(5, "El titulo debe tener al menos 5 caracteres").max(80, "El titulo admite maximo 80 caracteres"),
  description: z.string().trim().min(10, "La justificacion debe tener al menos 10 caracteres").max(3000),
  category: z.string().trim().min(2, "Categoria de obra requerida").max(60),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  referenceUrl: z.string().url("Enlace invalido").optional(),
  link: z.string().url("Enlace invalido").optional(),
  // Ignorado: la meta de firmas la fija el sistema (INFRA_SIGNATURES_GOAL). Se acepta por compatibilidad.
  signaturesGoal: z.number().int().optional(),
  mediaUrls: z.array(z.string().url()).max(10).optional()
});

export const updateInfrastructureStatusSchema = z
  .object({
    status: z.enum(["PRESENTADO_MUNICIPIO", "OBRA_ATENDIDA"]),
    municipalReference: z.string().trim().min(3).max(80).optional(),
    note: z.string().trim().max(1000).optional()
  })
  .refine((d) => d.status !== "PRESENTADO_MUNICIPIO" || !!d.municipalReference, {
    message: "Indique el numero de tramite o referencia municipal",
    path: ["municipalReference"]
  });

export const sectorPageQuery = z.object({ ...paginationQuery, sectorId: z.string().uuid().optional() });

export const listGroupsQuerySchema = sectorPageQuery.extend({
  category: z.string().max(60).optional(),
  search: z.string().trim().max(100).optional(),
  isActive: z.enum(["true", "false"]).optional()
});

export const listNoticesQuerySchema = sectorPageQuery.extend({
  pinned: z.enum(["true", "false"]).optional(),
  includeExpired: z.enum(["true", "false"]).optional()
});

export const listPollsQuerySchema = sectorPageQuery.extend({
  status: z.enum(["ABIERTA", "CERRADA", "ANULADA"]).optional()
});

const INFRA_STATUS = ["RECOLECTANDO_FIRMAS", "META_ALCANZADA", "DOCUMENTO_GENERADO", "PRESENTADO_MUNICIPIO", "OBRA_ATENDIDA"] as const;

export const listInfraQuerySchema = sectorPageQuery.extend({
  status: z.enum(INFRA_STATUS).optional(),
  category: z.string().max(60).optional(),
  search: z.string().trim().max(100).optional()
});

export const mineInfraQuerySchema = z.object({
  ...paginationQuery,
  scope: z.enum(["created", "endorsed"]).default("created"),
  status: z.enum(INFRA_STATUS).optional()
});
