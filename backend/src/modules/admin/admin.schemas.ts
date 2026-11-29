import { z } from "zod";

export const applyUserSanctionSchema = z.object({
  sanctionType: z.enum(["ADVERTENCIA", "SUSPENSION_TEMPORAL", "BLOQUEO_DEFINITIVO"]),
  reason: z.string().min(5, "El motivo de la sancion es obligatorio"),
  durationDays: z.number().int().min(1).max(365).optional(),
  incidentId: z.string().uuid().optional()
});
