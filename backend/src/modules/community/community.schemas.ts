import { z } from "zod";

export const createCommunityGroupSchema = z.object({
  name: z.string().min(3, "El nombre del grupo debe tener al menos 3 caracteres"),
  description: z.string().optional(),
  category: z.string().default("COMISION")
});

export const createCommunityNoticeSchema = z.object({
  title: z.string().min(3, "El titulo debe tener al menos 3 caracteres"),
  content: z.string().min(5, "El contenido debe tener al menos 5 caracteres"),
  isPinned: z.boolean().default(false),
  expiresAt: z.string().datetime().optional()
});

export const createCommunityPollSchema = z.object({
  title: z.string().min(5, "El titulo de la consulta debe tener al menos 5 caracteres"),
  description: z.string().optional(),
  pollType: z.string().default("BINARIA"),
  closingDate: z.string().datetime(),
  options: z.array(z.string().min(1)).min(2, "Debe incluir al menos 2 opciones de votacion")
});

export const votePollSchema = z.object({
  optionId: z.string().uuid("optionId debe ser un UUID valido")
});

export const createInfrastructureRequestSchema = z.object({
  title: z.string().min(5, "El titulo debe tener al menos 5 caracteres"),
  description: z.string().min(10, "La justificacion debe tener al menos 10 caracteres"),
  category: z.string().min(2, "Categoria de obra requerida"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  signaturesGoal: z.number().int().min(5).default(30),
  mediaUrls: z.array(z.string().url()).optional()
});
