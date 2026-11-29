import { Request, Response, NextFunction } from "express";
import { CommunityService } from "./community.service.js";
import { sendSuccess } from "../../utils/response.utils.js";

export class CommunityController {
  // Grupos
  static async createGroup(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.user!.sectorId;
      const group = await CommunityService.createGroup(sectorId, req.body);
      sendSuccess(res, group, 201, "Comision o grupo barrial creado exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async listGroups(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string) || req.user!.sectorId;
      const groups = await CommunityService.listGroups(sectorId);
      sendSuccess(res, groups, 200, "Grupos comunitarios recuperados");
    } catch (error) {
      next(error);
    }
  }

  // Anuncios
  static async createNotice(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.user!.sectorId;
      const authorId = req.user!.userId;
      const notice = await CommunityService.createNotice(sectorId, authorId, req.body);
      sendSuccess(res, notice, 201, "Aviso publicado en el tablero comunitario");
    } catch (error) {
      next(error);
    }
  }

  static async listNotices(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string) || req.user!.sectorId;
      const notices = await CommunityService.listNotices(sectorId);
      sendSuccess(res, notices, 200, "Tablero de anuncios recuperado exitosamente");
    } catch (error) {
      next(error);
    }
  }

  // Consultas y votaciones
  static async createPoll(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.user!.sectorId;
      const createdById = req.user!.userId;
      const poll = await CommunityService.createPoll(sectorId, createdById, req.body);
      sendSuccess(res, poll, 201, "Consulta comunitaria convocada exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async listPolls(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string) || req.user!.sectorId;
      const polls = await CommunityService.listPolls(sectorId);
      sendSuccess(res, polls, 200, "Consultas barriales recuperadas");
    } catch (error) {
      next(error);
    }
  }

  static async votePoll(req: Request, res: Response, next: NextFunction) {
    try {
      const pollId = String(req.params.id);
      const userId = req.user!.userId;
      const result = await CommunityService.votePoll(pollId, userId, req.body.optionId);
      sendSuccess(res, result, 201, "Voto registrado satisfactoriamente de forma unica e irrevocable");
    } catch (error) {
      next(error);
    }
  }

  static async getPollResults(req: Request, res: Response, next: NextFunction) {
    try {
      const pollId = String(req.params.id);
      const results = await CommunityService.getPollResults(pollId);
      sendSuccess(res, results, 200, "Resultados de la consulta recuperados");
    } catch (error) {
      next(error);
    }
  }

  // Solicitudes de infraestructura
  static async createInfrastructureRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = req.user!.sectorId;
      const createdById = req.user!.userId;
      const request = await CommunityService.createInfrastructureRequest(sectorId, createdById, req.body);
      sendSuccess(res, request, 201, "Solicitud de mejora registrada. Recoleccion de firmas iniciada.");
    } catch (error) {
      next(error);
    }
  }

  static async listInfrastructureRequests(req: Request, res: Response, next: NextFunction) {
    try {
      const sectorId = (req.query.sectorId as string) || req.user!.sectorId;
      const list = await CommunityService.listInfrastructureRequests(sectorId);
      sendSuccess(res, list, 200, "Solicitudes de infraestructura recuperadas");
    } catch (error) {
      next(error);
    }
  }

  static async endorseInfrastructureRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const requestId = String(req.params.id);
      const userId = req.user!.userId;
      const endorsement = await CommunityService.endorseInfrastructureRequest(requestId, userId);
      sendSuccess(res, endorsement, 200, "Firma de respaldo vecinal registrada exitosamente");
    } catch (error) {
      next(error);
    }
  }

  static async generateDossier(req: Request, res: Response, next: NextFunction) {
    try {
      const requestId = String(req.params.id);
      const dossier = await CommunityService.generateDossier(requestId);
      sendSuccess(res, dossier, 200, "Expediente formal para el Municipio generado exitosamente");
    } catch (error) {
      next(error);
    }
  }
}
