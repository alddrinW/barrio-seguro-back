import { z } from "zod";
import { paginationQuery } from "../../utils/pagination.js";

export const URGENCY_LEVELS = ["BAJA", "MEDIA", "ALTA", "CRITICA"] as const;

export const panicTriggerSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  emergencyType: z.string().min(2, "Tipo de emergencia requerido").max(60),
  detail: z.string().max(500).optional()
});

export const updateNotificationPreferencesSchema = z.object({
  pushEnabled: z.boolean().optional(),
  smsEnabled: z.boolean().optional(),
  emailEnabled: z.boolean().optional(),
  categoriesSubscribed: z.array(z.string()).optional(),
  ownNoticesEnabled: z.boolean().optional(),
  barrioNoticesEnabled: z.boolean().optional(),
  linkedBarriosEnabled: z.boolean().optional(),
  minUrgency: z.enum(URGENCY_LEVELS).optional()
});

export const listEmergenciesQuerySchema = z.object({
  ...paginationQuery,
  read: z.enum(["true", "false"]).optional(),
  status: z.enum(["DISPARADA", "EN_ATENCION", "ESCALADA", "RESUELTA", "CANCELADA"]).optional()
});
