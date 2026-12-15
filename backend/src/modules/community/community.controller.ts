import { Request, Response, NextFunction } from "express";
import { CommunityService as S } from "./community.service.js";
import { sendSuccess } from "../../utils/response.utils.js";
import { actorFromReq } from "../../utils/access.js";

type H = (req: Request, res: Response) => Promise<unknown>;
const wrap = (fn: H) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    await fn(req, res);
  } catch (e) {
    next(e);
  }
};
const id = (req: Request) => String(req.params.id);
const paged = (msg: string, fn: (req: Request) => Promise<{ items: unknown; pagination: Record<string, unknown> }>) =>
  wrap(async (req, res) => {
    const r = await fn(req);
    sendSuccess(res, r.items, 200, msg, r.pagination);
  });

export class CommunityController {
  static createGroup = wrap(async (req, res) => sendSuccess(res, await S.createGroup(actorFromReq(req), req.body, req.ip), 201, "Comision o grupo barrial creado exitosamente"));
  static listGroups = paged("Grupos comunitarios recuperados", (req) => S.listGroups(actorFromReq(req), req.validatedQuery));
  static getGroup = wrap(async (req, res) => sendSuccess(res, await S.getGroup(actorFromReq(req), id(req)), 200));
  static updateGroup = wrap(async (req, res) => sendSuccess(res, await S.updateGroup(actorFromReq(req), id(req), req.body, req.ip), 200, "Grupo actualizado"));

  static createNotice = wrap(async (req, res) => sendSuccess(res, await S.createNotice(actorFromReq(req), req.body, req.ip), 201, "Aviso publicado en el tablero comunitario"));
  static listNotices = paged("Tablero de anuncios recuperado exitosamente", (req) => S.listNotices(actorFromReq(req), req.validatedQuery));

  static createPoll = wrap(async (req, res) => sendSuccess(res, await S.createPoll(actorFromReq(req), req.body, req.ip), 201, "Consulta comunitaria convocada exitosamente"));
  static listPolls = paged("Consultas barriales recuperadas", (req) => S.listPolls(actorFromReq(req), req.validatedQuery));
  static getPoll = wrap(async (req, res) => sendSuccess(res, await S.getPoll(actorFromReq(req), id(req)), 200));
  static votePoll = wrap(async (req, res) =>
    sendSuccess(res, await S.votePoll(id(req), actorFromReq(req), req.body.optionId), 201, "Voto registrado satisfactoriamente de forma unica e irrevocable")
  );
  static getPollResults = wrap(async (req, res) => sendSuccess(res, await S.getPollResults(actorFromReq(req), id(req)), 200, "Resultados de la consulta recuperados"));
  static updatePollStatus = wrap(async (req, res) => sendSuccess(res, await S.updatePollStatus(actorFromReq(req), id(req), req.body, req.ip), 200, "Estado de la consulta actualizado"));

  static createInfrastructureRequest = wrap(async (req, res) =>
    sendSuccess(res, await S.createInfrastructureRequest(actorFromReq(req), req.body, req.ip), 201, "Solicitud de mejora registrada. Recoleccion de firmas iniciada.")
  );
  static listInfrastructureRequests = paged("Solicitudes de infraestructura recuperadas", (req) => S.listInfrastructureRequests(actorFromReq(req), req.validatedQuery));
  static listMyInfrastructureRequests = paged("Mis solicitudes de infraestructura", (req) => S.listMyInfrastructureRequests(actorFromReq(req), req.validatedQuery));
  static getInfrastructureRequest = wrap(async (req, res) => sendSuccess(res, await S.getInfrastructureRequest(actorFromReq(req), id(req)), 200));
  static updateInfrastructureStatus = wrap(async (req, res) =>
    sendSuccess(res, await S.updateInfrastructureStatus(actorFromReq(req), id(req), req.body, req.ip), 200, "Estado de la solicitud actualizado")
  );
  static endorseInfrastructureRequest = wrap(async (req, res) =>
    sendSuccess(res, await S.endorseInfrastructureRequest(id(req), actorFromReq(req)), 200, "Firma de respaldo vecinal registrada exitosamente")
  );
  static generateDossier = wrap(async (req, res) =>
    sendSuccess(res, await S.generateDossier(id(req), actorFromReq(req), req.ip), 200, "Expediente formal para el Municipio generado exitosamente")
  );
}
