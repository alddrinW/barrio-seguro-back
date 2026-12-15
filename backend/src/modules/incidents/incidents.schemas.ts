import { z } from "zod";
import { IncidentCategory, IncidentSeverity, IncidentStatus } from "@prisma/client";
import { paginationQuery } from "../../utils/pagination.js";

export const URGENCY_VALUES = ["INFORMATIVO", "IMPORTANTE", "EMERGENCIA"] as const;
export const VISIBILITY_VALUES = ["SOLO_BARRIO", "BARRIOS_VINCULADOS", "SOLO_AUTORIDADES"] as const;

export const createIncidentSchema = z.object({
  // El sector sale del token; si se envia debe coincidir (solo SUPERADMIN puede indicar otro)
  sectorId: z.string().uuid("El sectorId debe ser un UUID valido").optional(),
  category: z.nativeEnum(IncidentCategory),
  severity: z.nativeEnum(IncidentSeverity).default(IncidentSeverity.MEDIA),
  urgency: z.enum(URGENCY_VALUES).default("INFORMATIVO"),
  visibility: z.enum(VISIBILITY_VALUES).default("SOLO_BARRIO"),
  title: z.string().trim().min(5, "El titulo debe tener al menos 5 caracteres").max(120),
  description: z.string().trim().min(10, "La descripcion debe tener al menos 10 caracteres").max(2000),
  latitude: z.number({ error: "latitude es obligatoria" }).min(-90).max(90),
  longitude: z.number({ error: "longitude es obligatoria" }).min(-180).max(180),
  addressReference: z.string().trim().min(3, "La referencia de ubicacion es obligatoria").max(200),
  isAnonymous: z.boolean().default(false),
  evidenceUrls: z.array(z.string().url("URL de evidencia invalida")).max(10).default([])
});

export const validateIncidentReportSchema = z.object({
  isValidated: z.boolean(),
  validationNotes: z.string().max(500).optional()
});

export const updateIncidentStatusSchema = z.object({
  status: z.nativeEnum(IncidentStatus),
  comment: z.string().min(5, "El comentario de actualizacion es obligatorio"),
  officerBadge: z.string().optional()
});

export const addIncidentUpdateSchema = z.object({
  comment: z.string().min(5, "El comentario u observacion es obligatorio"),
  status: z.nativeEnum(IncidentStatus).optional(),
  officerBadge: z.string().optional()
});

export const createIncidentDerivationSchema = z.object({
  authorityType: z.string().min(2, "Tipo de autoridad requerido"),
  department: z.string().optional(),
  officialDocketNumber: z.string().min(3, "Numero de oficio o radicado obligatorio"),
  priorityLevel: z.string().default("MEDIA"),
  contactEmail: z.string().email().optional(),
  instructions: z.string().optional(),
  assignedAuthorityUserId: z.string().uuid().optional()
});

const dateStr = z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Fecha invalida (use ISO 8601)");

export const mineIncidentsQuerySchema = z
  .object({
    ...paginationQuery,
    search: z.string().trim().max(100).optional(),
    status: z.nativeEnum(IncidentStatus).optional(),
    category: z.nativeEnum(IncidentCategory).optional(),
    from: dateStr.optional(),
    to: dateStr.optional()
  })
  .refine((q) => !q.from || !q.to || new Date(q.from) <= new Date(q.to), {
    message: "'from' debe ser anterior a 'to'",
    path: ["to"]
  });

export const listIncidentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(100),
  sectorId: z.string().uuid().optional(),
  category: z.nativeEnum(IncidentCategory).optional(),
  severity: z.nativeEnum(IncidentSeverity).optional(),
  status: z.nativeEnum(IncidentStatus).optional()
});

export const geoJsonQuerySchema = z.object({
  sectorId: z.string().uuid().optional(),
  severity: z.nativeEnum(IncidentSeverity).optional(),
  status: z.nativeEnum(IncidentStatus).optional()
});

export const sectorQuerySchema = z.object({ sectorId: z.string().uuid().optional() });
