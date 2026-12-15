import { Request, Response, NextFunction } from "express";
import { SectorsService } from "./sectors.service.js";
import { sendSuccess } from "../../utils/response.utils.js";
import { actorFromReq, isPresidentOfSector, isStaffOfSector } from "../../utils/access.js";
import { forbidden } from "../../utils/http-error.js";

export class SectorsController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const sector = await SectorsService.create(req.body);
      return sendSuccess(res, sector, 201, "Sector registrado exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async listAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { city, status } = req.query;
      const sectors = await SectorsService.listAll({
        city: city as string,
        status: status as any
      });
      return sendSuccess(res, sectors, 200, "Sectores recuperados exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = String(req.params.id);
      const sector = await SectorsService.getById(sectorId);
      return sendSuccess(res, sector, 200, "Sector recuperado exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = String(req.params.id);
      if (!isPresidentOfSector(actorFromReq(req), sectorId)) throw forbidden("Solo la presidencia del sector puede modificarlo");
      const sector = await SectorsService.update(sectorId, req.body);
      return sendSuccess(res, sector, 200, "Sector actualizado exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = String(req.params.id);
      const stats = await SectorsService.getStats(sectorId);
      return sendSuccess(res, stats, 200, "Estadisticas recuperadas exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async transferPresidency(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = String(req.params.id);
      const result = await SectorsService.transferPresidency(sectorId, actorFromReq(req), req.body, req.ip);
      return sendSuccess(res, result, 200, "Traspaso de presidencia ejecutado exitosamente con respaldo historico");
    } catch (error) {
      next(error);
    }
  }

  static async createInvitation(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = String(req.params.id);
      if (!isStaffOfSector(actorFromReq(req), sectorId)) throw forbidden("Solo la directiva del sector puede generar invitaciones");
      const result = await SectorsService.createInvitation(sectorId, req.body);
      return sendSuccess(res, result, 201, "Invitacion barrial creada exitosamente");
    } catch (error) {
      next(error);
    }
  }
}
