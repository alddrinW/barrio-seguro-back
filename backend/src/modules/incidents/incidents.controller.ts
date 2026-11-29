import { Request, Response, NextFunction } from "express";
import { IncidentsService } from "./incidents.service.js";
import { sendSuccess } from "../../utils/response.utils.js";

export class IncidentsController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const reporterId = req.user!.userId;
      const incident = await IncidentsService.create(req.body, reporterId);
      return sendSuccess(res, incident, "Alerta ciudadana emitida exitosamente", 201);
    } catch (error) {
      next(error);
    }
  }

  static async listAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { sectorId, category, severity, status } = req.query;
      const incidents = await IncidentsService.listAll({
        sectorId: sectorId as string,
        category: category as any,
        severity: severity as any,
        status: status as any
      });
      return sendSuccess(res, incidents, "Incidentes recuperados exitosamente", 200);
    } catch (error) {
      next(error);
    }
  }

  static async getGeoJson(req: Request, res: Response, next: NextFunction) {
    try {
      const { sectorId, severity, status } = req.query;
      const geojson = await IncidentsService.getGeoJson({
        sectorId: sectorId as string,
        severity: severity as any,
        status: status as any
      });
      res.setHeader("Content-Type", "application/geo+json");
      return res.status(200).json(geojson);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const incidentId = String(req.params.id);
      const incident = await IncidentsService.getById(incidentId);
      return sendSuccess(res, incident, "Incidente recuperado exitosamente", 200);
    } catch (error) {
      next(error);
    }
  }

  static async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const incidentId = String(req.params.id);
      const user = {
        userId: req.user!.userId,
        role: req.user!.role
      };
      const result = await IncidentsService.updateStatus(incidentId, req.body, user);
      return sendSuccess(res, result, "Estado de alerta actualizado exitosamente", 200);
    } catch (error) {
      next(error);
    }
  }

  static async addUpdate(req: Request, res: Response, next: NextFunction) {
    try {
      const incidentId = String(req.params.id);
      const userId = req.user!.userId;
      const updateLog = await IncidentsService.addUpdate(incidentId, req.body, userId);
      return sendSuccess(res, updateLog, "Actualizacion de seguimiento registrada", 201);
    } catch (error) {
      next(error);
    }
  }

  static async getPendingValidation(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.query.sectorId as string | undefined || req.user?.sectorId;
      const pending = await IncidentsService.getPendingValidation(sectorId);
      return sendSuccess(res, pending, "Reportes pendientes de validacion recuperados", 200);
    } catch (error) {
      next(error);
    }
  }

  static async validateIncident(req: Request, res: Response, next: NextFunction) {
    try {
      const reviewerId = req.user!.userId;
      const validated = await IncidentsService.validateIncident(String(req.params.id), reviewerId, req.body);
      return sendSuccess(res, validated, 200, "Reporte moderado satisfactoriamente");
    } catch (error) {
      next(error);
    }
  }

  static async createDerivation(req: Request, res: Response, next: NextFunction) {
    try {
      const derivedById = req.user!.userId;
      const derivation = await IncidentsService.createDerivation(String(req.params.id), derivedById, req.body);
      return sendSuccess(res, derivation, 201, "Incidente derivado formalmente a la autoridad");
    } catch (error) {
      next(error);
    }
  }

  static async getDerivations(req: Request, res: Response, next: NextFunction) {
    try {
      const derivations = await IncidentsService.getDerivations(String(req.params.id));
      return sendSuccess(res, derivations, 200, "Derivaciones del incidente recuperadas");
    } catch (error) {
      next(error);
    }
  }
}
