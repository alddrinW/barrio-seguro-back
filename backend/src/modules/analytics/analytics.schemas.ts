import { z } from "zod";
import { IncidentCategory, IncidentStatus } from "@prisma/client";

export const exportReportSchema = z
  .object({
    sectorId: z.string().uuid("sectorId debe ser un UUID valido").optional(),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    format: z.enum(["PDF", "EXCEL", "CSV"]).default("PDF"),
    includeInterbarrialData: z.boolean().default(false)
  })
  .refine((d) => !d.startDate || !d.endDate || new Date(d.startDate) <= new Date(d.endDate), {
    message: "startDate debe ser anterior a endDate",
    path: ["endDate"]
  });

const dateStr = z.string().refine((v) => !Number.isNaN(Date.parse(v)), "Fecha invalida");

export const summaryQuerySchema = z
  .object({
    period: z.enum(["7d", "30d", "90d", "6m", "12m", "all"]).default("6m"),
    from: dateStr.optional(),
    to: dateStr.optional(),
    category: z.nativeEnum(IncidentCategory).optional(),
    sectorId: z.string().uuid().optional(),
    urgency: z.enum(["BAJA", "MEDIA", "ALTA", "CRITICA"]).optional(),
    status: z.nativeEnum(IncidentStatus).optional()
  })
  .refine((q) => !q.from || !q.to || new Date(q.from) <= new Date(q.to), { message: "'from' debe ser anterior a 'to'", path: ["to"] });

export const hotspotsQuerySchema = z.object({ sectorId: z.string().uuid().optional() });
