import { Request, Response, NextFunction } from "express";
import { AnalyticsService } from "./analytics.service.js";
import { sendSuccess } from "../../utils/response.utils.js";

export class AnalyticsController {
  static async getHotspots(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string) || req.user?.sectorId;
      if (!sectorId) {
        return res.status(400).json({ success: false, message: "sectorId es requerido" });
      }
      const hotspots = await AnalyticsService.getHotspots(sectorId);
      return sendSuccess(res, hotspots, 200, "Zonas y horarios criticos identificados exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async exportReport(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.body.sectorId || req.user?.sectorId;
      const report = await AnalyticsService.exportReport({ ...req.body, sectorId });
      return sendSuccess(res, report, 200, "Informe estadistico exportable generado exitosamente");
    } catch (error) {
      next(error);
    }
  }
}
