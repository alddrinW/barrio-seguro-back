import { Request, Response, NextFunction } from "express";
import { CareService } from "./care.service.js";
import { sendSuccess } from "../../utils/response.utils.js";

export class CareController {
  static async createVulnerablePerson(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.body.sectorId || req.user!.sectorId;
      const registeredById = req.user!.userId;
      const person = await CareService.createVulnerablePerson(sectorId, registeredById, req.body);
      sendSuccess(res, person, 201, "Persona vulnerable registrada con resguardo confidencial");
    } catch (error) {
      next(error);
    }
  }

  static async listVulnerablePersons(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string) || req.user!.sectorId;
      const list = await CareService.listVulnerablePersons(sectorId);
      sendSuccess(res, list, 200, "Padron reservado de personas vulnerables recuperado");
    } catch (error) {
      next(error);
    }
  }

  static async getVulnerablePersonById(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.user!.sectorId;
      const person = await CareService.getVulnerablePersonById(String(req.params.id), sectorId);
      sendSuccess(res, person, 200, "Registro de persona vulnerable recuperado");
    } catch (error) {
      next(error);
    }
  }

  static async getDomesticViolenceDirectory(_req: Request, res: Response, next: NextFunction) {
    try {
      const resources = await CareService.getDomesticViolenceDirectory();
      sendSuccess(res, resources, 200, "Directorio de atencion en violencia intrafamiliar recuperado");
    } catch (error) {
      next(error);
    }
  }

  static async getUsefulContacts(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string) || req.user?.sectorId;
      const contacts = await CareService.getUsefulContacts(sectorId);
      sendSuccess(res, contacts, 200, "Directorio de contactos utiles recuperado");
    } catch (error) {
      next(error);
    }
  }
}
