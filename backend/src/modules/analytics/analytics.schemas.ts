import { z } from "zod";

export const exportReportSchema = z.object({
  sectorId: z.string().uuid("sectorId debe ser un UUID valido").optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  format: z.enum(["PDF", "EXCEL"]).default("PDF"),
  includeInterbarrialData: z.boolean().default(false)
});
