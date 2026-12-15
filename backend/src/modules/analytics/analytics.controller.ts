import { Request, Response, NextFunction } from "express";
import { AnalyticsService } from "./analytics.service.js";
import { sendSuccess } from "../../utils/response.utils.js";
import { actorFromReq, requireSectorScope, resolveSectorScope } from "../../utils/access.js";
import { audit } from "../../utils/audit.js";
import { prisma } from "../../config/database.js";

export class AnalyticsController {
  static async getHotspots(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = requireSectorScope(actorFromReq(req), req.validatedQuery?.sectorId);
      const hotspots = await AnalyticsService.getHotspots(sectorId);
      return sendSuccess(res, hotspots, 200, "Zonas y horarios criticos identificados exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async getSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const q = req.validatedQuery;
      const sectorId = resolveSectorScope(actorFromReq(req), q.sectorId);
      return sendSuccess(res, await AnalyticsService.getSummary(sectorId, q), 200, "Resumen estadistico");
    } catch (error) {
      next(error);
    }
  }

  static async exportReport(req: Request, res: Response, next: NextFunction) {
    try {
      const actor = actorFromReq(req);
      const sectorId = requireSectorScope(actor, req.body.sectorId);
      await audit(prisma, {
        sectorId, userId: actor.userId, action: "EXPORTACION_REPORTE", entity: "Analytics", ipAddress: req.ip,
        details: { format: req.body.format, startDate: req.body.startDate, endDate: req.body.endDate }
      });
      if (req.body.format === "CSV") {
        const { csv, filename } = await AnalyticsService.exportCsv({ ...req.body, sectorId });
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
        return res.status(200).send(csv);
      }
      const report = await AnalyticsService.exportReport({ ...req.body, sectorId });
      return sendSuccess(res, report, 200, "Informe estadistico exportable generado exitosamente");
    } catch (error) {
      next(error);
    }
  }
}
