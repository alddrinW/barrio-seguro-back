import { z } from "zod";

export const panicTriggerSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  emergencyType: z.string().min(2, "Tipo de emergencia requerido"),
  detail: z.string().optional()
});

export const updateNotificationPreferencesSchema = z.object({
  pushEnabled: z.boolean().optional(),
  smsEnabled: z.boolean().optional(),
  emailEnabled: z.boolean().optional(),
  categoriesSubscribed: z.array(z.string()).optional()
});
