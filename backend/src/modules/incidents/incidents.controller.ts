import { Request, Response, NextFunction } from "express";
import { IncidentsService } from "./incidents.service.js";
import { sendSuccess } from "../../utils/response.utils.js";
import { actorFromReq } from "../../utils/access.js";

const id = (req: Request) => String(req.params.id);

export class IncidentsController {
  static async catalog(_req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await IncidentsService.getCatalog(), 200, "Catalogo de categorias y urgencias");
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const incident = await IncidentsService.create(req.body, actorFromReq(req), req.ip);
      return sendSuccess(res, incident, "Alerta ciudadana emitida exitosamente", 201);
    } catch (error) {
      next(error);
    }
  }

  static async listMine(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await IncidentsService.listMine(actorFromReq(req), req.validatedQuery);
      return sendSuccess(res, { items: result.items, totals: result.totals }, 200, "Mis avisos", result.pagination);
    } catch (error) {
      next(error);
    }
  }

  static async listAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await IncidentsService.listAll(actorFromReq(req), req.validatedQuery);
      return sendSuccess(res, result.items, 200, "Incidentes recuperados exitosamente", result.pagination);
    } catch (error) {
      next(error);
    }
  }

  static async getGeoJson(req: Request, res: Response, next: NextFunction) {
    try {
      const geojson = await IncidentsService.getGeoJson(actorFromReq(req), req.validatedQuery);
      res.setHeader("Content-Type", "application/geo+json");
      return res.status(200).json(geojson);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const incident = await IncidentsService.getById(id(req), actorFromReq(req));
      return sendSuccess(res, incident, "Incidente recuperado exitosamente", 200);
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await IncidentsService.updateStatus(id(req), req.body, actorFromReq(req), req.ip);
      return sendSuccess(res, result, "Estado de alerta actualizado exitosamente", 200);
    } catch (error) {
      next(error);
    }
  }

  static async addUpdate(req: Request, res: Response, next: NextFunction) {
    try {
      const updateLog = await IncidentsService.addUpdate(id(req), req.body, actorFromReq(req));
      return sendSuccess(res, updateLog, "Actualizacion de seguimiento registrada", 201);
    } catch (error) {
      next(error);
    }
  }

  static async getPendingValidation(req: Request, res: Response, next: NextFunction) {
    try {
      const pending = await IncidentsService.getPendingValidation(actorFromReq(req), req.validatedQuery?.sectorId);
      return sendSuccess(res, pending, "Reportes pendientes de validacion recuperados", 200);
    } catch (error) {
      next(error);
    }
  }

  static async validateIncident(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = await IncidentsService.validateIncident(id(req), actorFromReq(req), req.body, req.ip);
      return sendSuccess(res, validated, 200, "Reporte moderado satisfactoriamente");
    } catch (error) {
      next(error);
    }
  }

  static async createDerivation(req: Request, res: Response, next: NextFunction) {
    try {
      const derivation = await IncidentsService.createDerivation(id(req), actorFromReq(req), req.body, req.ip);
      return sendSuccess(res, derivation, 201, "Incidente derivado formalmente a la autoridad");
    } catch (error) {
      next(error);
    }
  }

  static async getDerivations(req: Request, res: Response, next: NextFunction) {
    try {
      const derivations = await IncidentsService.getDerivations(id(req), actorFromReq(req));
      return sendSuccess(res, derivations, 200, "Derivaciones del incidente recuperadas");
    } catch (error) {
      next(error);
    }
  }
}
