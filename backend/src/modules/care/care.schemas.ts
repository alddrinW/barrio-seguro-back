import { z } from "zod";
import { paginationQuery } from "../../utils/pagination.js";

const phone = z.string().trim().min(7, "Telefono invalido").max(20);

export const createVulnerablePersonSchema = z.object({
  sectorId: z.string().uuid("sectorId debe ser un UUID valido").optional(),
  fullName: z.string().min(3, "El nombre completo es requerido"),
  nationalId: z.string().min(5, "La cedula es obligatoria"),
  age: z.number().int().min(0).max(120).optional(),
  conditionType: z.string().min(2, "Tipo de condicion/vulnerabilidad requerido"),
  address: z.string().min(5, "La direccion domiciliaria es obligatoria"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  careNotes: z.string().optional(),
  hasInformedConsent: z.boolean().refine((val) => val === true, {
    message: "El consentimiento informado es obligatorio para registrar a una persona vulnerable (RN-11)"
  }),
  supportContacts: z
    .array(z.object({ name: z.string().min(2), phone: z.string().min(7), relationship: z.string().min(2), isPrimary: z.boolean().default(false) }))
    .optional()
});

export const CONTACT_SCOPES = ["EMERGENCIAS", "LLAMADAS", "VISITAS", "TOTAL"] as const;

export const createSupportContactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone,
  relationship: z.string().trim().min(2).max(60),
  isPrimary: z.boolean().default(false),
  accessScope: z.enum(CONTACT_SCOPES).default("EMERGENCIAS"),
  expiresAt: z.string().datetime().optional()
});

export const updateSupportContactSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    phone: phone.optional(),
    relationship: z.string().trim().min(2).max(60).optional(),
    isPrimary: z.boolean().optional(),
    accessScope: z.enum(CONTACT_SCOPES).optional(),
    expiresAt: z.string().datetime().nullable().optional(),
    approve: z.literal(true).optional()
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: "Debe enviar al menos un campo" });

export const contactParamsSchema = z.object({
  id: z.string().uuid(),
  contactId: z.string().uuid()
});

export const HELP_TYPES = ["COMPRAS", "MEDICINAS", "ACOMPANAMIENTO", "TRASLADO", "TRAMITES", "OTRO"] as const;

export const createHelpRequestSchema = z.object({
  helpType: z.enum(HELP_TYPES),
  description: z.string().trim().min(10, "Describa la ayuda que necesita (minimo 10 caracteres)").max(1000),
  vulnerablePersonId: z.string().uuid().optional(),
  safeContactName: z.string().trim().min(3).max(120),
  safeContactPhone: phone,
  preferredSchedule: z.string().trim().min(3, "Indique un horario").max(120),
  consentGiven: z.literal(true, { error: "Se requiere consentimiento para compartir el contacto con la persona asignada" })
});

export const updateHelpRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("ASSIGN"), assignedToUserId: z.string().uuid() }),
  z.object({ action: z.literal("REVOKE_ACCESS"), reason: z.string().trim().max(300).optional() }),
  z.object({ action: z.literal("CLOSE"), reason: z.string().trim().max(300).optional() })
]);

export const listHelpRequestsQuerySchema = z.object({
  ...paginationQuery,
  status: z.enum(["ABIERTA", "ASIGNADA", "CERRADA", "RETIRADA"]).optional(),
  helpType: z.enum(HELP_TYPES).optional()
});

export const INSTITUTION_CATEGORIES = ["POLICIA", "SALUD", "BOMBEROS", "MUNICIPIO", "VIOLENCIA", "GESTION_RIESGOS", "OTRO"] as const;
export const CONTACT_STATUS = ["BORRADOR", "PUBLICO", "OCULTO"] as const;

const institutionalBase = {
  name: z.string().trim().min(3).max(120),
  category: z.enum(INSTITUTION_CATEGORIES),
  phone: z.string().trim().min(3).max(30),
  email: z.string().email().optional(),
  address: z.string().trim().max(200).optional(),
  schedule: z.string().trim().max(120).optional(),
  officialSourceUrl: z.string().url("La fuente oficial debe ser una URL").optional(),
  sourceCheckedAt: z.string().datetime().optional(),
  status: z.enum(CONTACT_STATUS).default("BORRADOR")
};

export const createInstitutionalContactSchema = z.object({
  ...institutionalBase,
  global: z.boolean().default(false) // true = visible para todos los sectores (solo SUPERADMIN)
});

export const updateInstitutionalContactSchema = z
  .object({
    name: institutionalBase.name.optional(),
    category: institutionalBase.category.optional(),
    phone: institutionalBase.phone.optional(),
    email: institutionalBase.email.nullable(),
    address: institutionalBase.address.nullable(),
    schedule: institutionalBase.schedule.nullable(),
    officialSourceUrl: institutionalBase.officialSourceUrl,
    sourceCheckedAt: institutionalBase.sourceCheckedAt,
    status: z.enum(CONTACT_STATUS).optional()
  })
  .strict()
  .refine((d) => Object.keys(d).length > 0, { message: "Debe enviar al menos un campo" });

export const listInstitutionalQuerySchema = z.object({
  ...paginationQuery,
  category: z.enum(INSTITUTION_CATEGORIES).optional(),
  status: z.enum(CONTACT_STATUS).optional()
});

export const sectorQuerySchema = z.object({ sectorId: z.string().uuid().optional() });
