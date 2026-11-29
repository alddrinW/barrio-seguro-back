import { Request, Response, NextFunction } from "express";
import { EmergenciesService } from "./emergencies.service.js";
import { sendSuccess } from "../../utils/response.utils.js";

export class EmergenciesController {
  static async triggerPanic(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const sectorId = req.user!.sectorId;
      const result = await EmergenciesService.triggerPanic(userId, sectorId, req.body);
      sendSuccess(res, result, 201, "Alerta de panico activada exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async confirmRead(req: Request, res: Response, next: NextFunction) {
    try {
      const emergencyId = String(req.params.id);
      const userId = req.user!.userId;
      const result = await EmergenciesService.confirmRead(emergencyId, userId);
      sendSuccess(res, result, 200, "Confirmacion de lectura registrada exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async listActive(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string) || req.user?.sectorId;
      const active = await EmergenciesService.listActive(sectorId);
      sendSuccess(res, active, 200, "Emergencias activas recuperadas exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async getPreferences(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const prefs = await EmergenciesService.getNotificationPreferences(userId);
      sendSuccess(res, prefs, 200, "Preferencias de notificacion recuperadas");
    } catch (error) {
      next(error);
    }
  }

  static async updatePreferences(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const prefs = await EmergenciesService.updateNotificationPreferences(userId, req.body);
      sendSuccess(res, prefs, 200, "Preferencias de notificacion actualizadas");
    } catch (error) {
      next(error);
    }
  }
}
