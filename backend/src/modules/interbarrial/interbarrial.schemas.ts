import { z } from "zod";

export const requestBarrioLinkSchema = z.object({
  targetSectorId: z.string().uuid("targetSectorId debe ser un UUID valido"),
  notes: z.string().optional()
});

export const broadcastIncidentSchema = z.object({
  incidentId: z.string().uuid("incidentId debe ser un UUID valido")
});

export const sendInterbarrialMessageSchema = z.object({
  linkId: z.string().uuid("linkId debe ser un UUID valido"),
  message: z.string().min(2, "El mensaje debe tener al menos 2 caracteres")
});
