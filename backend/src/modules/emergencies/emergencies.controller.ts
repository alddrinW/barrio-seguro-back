import { Request, Response, NextFunction } from "express";
import { EmergenciesService } from "./emergencies.service.js";
import { sendSuccess } from "../../utils/response.utils.js";
import { actorFromReq } from "../../utils/access.js";

export class EmergenciesController {
  static async triggerPanic(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await EmergenciesService.triggerPanic(req.user!.userId, req.user!.sectorId, req.body, req.ip);
      sendSuccess(res, result, 201, "Alerta de panico activada exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async confirmRead(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await EmergenciesService.confirmRead(String(req.params.id), actorFromReq(req));
      sendSuccess(res, result, 200, "Confirmacion de lectura registrada exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async list(req: Request, res: Response, next: NextFunction) {
    try {
      const r = await EmergenciesService.list(actorFromReq(req), req.validatedQuery);
      sendSuccess(res, { items: r.items, unreadCount: r.unreadCount }, 200, "Alertas de emergencia", r.pagination);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      sendSuccess(res, await EmergenciesService.getById(String(req.params.id), actorFromReq(req)), 200);
    } catch (error) {
      next(error);
    }
  }

  static async listActive(req: Request, res: Response, next: NextFunction) {
    try {
      const active = await EmergenciesService.listActive(actorFromReq(req), req.query.sectorId as string | undefined);
      sendSuccess(res, active, 200, "Emergencias activas recuperadas exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async getPreferences(req: Request, res: Response, next: NextFunction) {
    try {
      sendSuccess(res, await EmergenciesService.getNotificationPreferences(req.user!.userId), 200, "Preferencias de notificacion recuperadas");
    } catch (error) {
      next(error);
    }
  }

  static async updatePreferences(req: Request, res: Response, next: NextFunction) {
    try {
      const prefs = await EmergenciesService.updateNotificationPreferences(req.user!.userId, req.body);
      sendSuccess(res, prefs, 200, "Preferencias de notificacion actualizadas");
    } catch (error) {
      next(error);
    }
  }
}
