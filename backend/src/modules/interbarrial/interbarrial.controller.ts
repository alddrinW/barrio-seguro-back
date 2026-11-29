import { Request, Response, NextFunction } from "express";
import { InterbarrialService } from "./interbarrial.service.js";
import { sendSuccess } from "../../utils/response.utils.js";

export class InterbarrialController {
  static async requestLink(req: Request, res: Response, next: NextFunction) {
    try {
      const initiatorSectorId = req.user!.sectorId;
      const { targetSectorId, notes } = req.body;
      const link = await InterbarrialService.requestLink(initiatorSectorId, targetSectorId, notes);
      sendSuccess(res, link, 201, "Solicitud de vinculacion interbarrial enviada");
    } catch (error) {
      next(error);
    }
  }

  static async getPendingLinks(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.user!.sectorId;
      const links = await InterbarrialService.getPendingLinks(sectorId);
      sendSuccess(res, links, 200, "Solicitudes de vinculacion pendientes recuperadas");
    } catch (error) {
      next(error);
    }
  }

  static async acceptLink(req: Request, res: Response, next: NextFunction) {
    try {
      const targetSectorId = req.user!.sectorId;
      const linkId = String(req.params.id);
      const link = await InterbarrialService.acceptLink(linkId, targetSectorId);
      sendSuccess(res, link, 200, "Alianza interbarrial formalizada y activa");
    } catch (error) {
      next(error);
    }
  }

  static async rejectLink(req: Request, res: Response, next: NextFunction) {
    try {
      const targetSectorId = req.user!.sectorId;
      const linkId = String(req.params.id);
      const link = await InterbarrialService.rejectLink(linkId, targetSectorId);
      sendSuccess(res, link, 200, "Solicitud de vinculacion rechazada");
    } catch (error) {
      next(error);
    }
  }

  static async broadcastIncident(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.user!.sectorId;
      const { incidentId } = req.body;
      const result = await InterbarrialService.broadcastIncident(incidentId, sectorId);
      sendSuccess(res, result, 200, "Alerta compartida exitosamente con barrios vinculados");
    } catch (error) {
      next(error);
    }
  }

  static async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const senderUserId = req.user!.userId;
      const senderSectorId = req.user!.sectorId;
      const { linkId, message } = req.body;
      const msg = await InterbarrialService.sendMessage(linkId, senderUserId, senderSectorId, message);
      sendSuccess(res, msg, 201, "Mensaje enviado por el canal interbarrial");
    } catch (error) {
      next(error);
    }
  }

  static async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const linkId = String(req.params.linkId);
      const messages = await InterbarrialService.getMessages(linkId);
      sendSuccess(res, messages, 200, "Mensajes interbarriales recuperados");
    } catch (error) {
      next(error);
    }
  }

  static async getConsolidatedStats(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string) || req.user!.sectorId;
      const stats = await InterbarrialService.getConsolidatedStats(sectorId);
      sendSuccess(res, stats, 200, "Estadisticas consolidadas interbarriales recuperadas");
    } catch (error) {
      next(error);
    }
  }
}
