import { Request, Response, NextFunction } from "express";
import { AdminService } from "./admin.service.js";
import { sendSuccess } from "../../utils/response.utils.js";

export class AdminController {
  static async getModerationDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string) || req.user?.sectorId;
      const dashboard = await AdminService.getModerationDashboard(sectorId);
      sendSuccess(res, dashboard, 200, "Consola de moderacion recuperada exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async applySanction(req: Request, res: Response, next: NextFunction) {
    try {
      const targetUserId = String(req.params.id);
      const appliedById = req.user!.userId;
      const sanction = await AdminService.applySanction(targetUserId, appliedById, req.body);
      sendSuccess(res, sanction, 201, "Sancion disciplinaria aplicada exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async removeSanction(req: Request, res: Response, next: NextFunction) {
    try {
      const sanctionId = String(req.params.sanctionId);
      const moderatorId = req.user!.userId;
      const result = await AdminService.removeSanction(sanctionId, moderatorId);
      sendSuccess(res, result, 200, "Sancion levantada exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async getAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.query.sectorId as string | undefined;
      const action = req.query.action as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
      const logs = await AdminService.getAuditLogs({ sectorId, action, limit });
      sendSuccess(res, logs, 200, "Bitacora de auditoria recuperada exitosamente");
    } catch (error) {
      next(error);
    }
  }
}
