import { Request, Response, NextFunction } from "express";
import { UsersService } from "./users.service.js";
import { sendSuccess } from "../../utils/response.utils.js";

export class UsersController {
  static async registerResident(req: Request, res: Response, next: NextFunction) {
    try {
      const newUser = await UsersService.registerResident(req.body);
      sendSuccess(res, newUser, 201, "Registro completado con exito. Solicitud de pertenencia enviada a revision.");
    } catch (error) {
      next(error);
    }
  }

  static async getPendingVerifications(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string | undefined) || req.user?.sectorId;
      const pending = await UsersService.getPendingVerifications(sectorId);
      sendSuccess(res, pending, 200, "Solicitudes de verificacion pendientes recuperadas");
    } catch (error) {
      next(error);
    }
  }

  static async verifyResident(req: Request, res: Response, next: NextFunction) {
    try {
      const reviewerId = req.user!.userId;
      const verified = await UsersService.verifyResident(String(req.params.id), req.body, reviewerId);
      sendSuccess(res, verified, 200, "Estado de verificacion actualizado satisfactoriamente");
    } catch (error) {
      next(error);
    }
  }

  static async censusResident(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UsersService.censusResident(req.body);
      sendSuccess(res, user, 201, "Residente censado exitosamente en el sector");
    } catch (error) {
      next(error);
    }
  }

  static async listBySector(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const result = await UsersService.listBySector(String(req.params.sectorId), page, limit);
      sendSuccess(res, result.users, 200, "Residentes listados exitosamente", result.pagination);
    } catch (error) {
      next(error);
    }
  }

  static async getCensusSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const summary = await UsersService.getCensusSummary(String(req.params.sectorId));
      sendSuccess(res, summary, 200, "Resumen censal recuperado exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async updateUserRole(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UsersService.updateUserRole(String(req.params.id), req.body);
      sendSuccess(res, user, 200, "Rol y estado de usuario actualizados exitosamente");
    } catch (error) {
      next(error);
    }
  }
}
