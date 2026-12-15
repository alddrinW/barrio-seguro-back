import { Request, Response, NextFunction } from "express";
import { VacantHousesService } from "./vacant-houses.service.js";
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

export class VacantHousesController {
  static create = wrap(async (req, res) =>
    sendSuccess(res, await VacantHousesService.create(req.body, actorFromReq(req), req.ip), 201, "Notificacion de casa vacia registrada (EN_REVISION)")
  );

  static correct = wrap(async (req, res) =>
    sendSuccess(res, await VacantHousesService.correct(id(req), req.body, actorFromReq(req), req.ip), 200, "Registro corregido y enviado a revision")
  );

  static listMine = wrap(async (req, res) => {
    const r = await VacantHousesService.listMine(actorFromReq(req), req.validatedQuery);
    sendSuccess(res, r.items, 200, "Mis viviendas registradas", r.pagination);
  });

  static list = wrap(async (req, res) => {
    const r = await VacantHousesService.list(actorFromReq(req), req.validatedQuery);
    sendSuccess(res, r.items, 200, "Viviendas vacias", r.pagination);
  });

  static getById = wrap(async (req, res) => sendSuccess(res, await VacantHousesService.getById(id(req), actorFromReq(req)), 200));

  static updateStatus = wrap(async (req, res) =>
    sendSuccess(res, await VacantHousesService.updateStatus(id(req), req.body.status, actorFromReq(req), req.ip), 200, "Estado de vigilancia actualizado")
  );

  static assign = wrap(async (req, res) =>
    sendSuccess(res, await VacantHousesService.assign(id(req), req.body, actorFromReq(req), req.ip), 200, "Responsable asignado. Vigilancia activa")
  );

  static review = wrap(async (req, res) =>
    sendSuccess(res, await VacantHousesService.review(id(req), req.body, actorFromReq(req), req.ip), 200, "Revision registrada")
  );

  static grantAccess = wrap(async (req, res) => {
    const r = await VacantHousesService.grantAccess(id(req), req.body, actorFromReq(req), req.ip);
    sendSuccess(res, r.grant, r.created ? 201 : 200, r.created ? "Permiso de acceso otorgado" : "Permiso de acceso actualizado");
  });

  static revokeAccess = wrap(async (req, res) =>
    sendSuccess(res, await VacantHousesService.revokeAccess(id(req), String(req.params.userId), actorFromReq(req), req.ip), 200, "Permiso de acceso retirado")
  );

  static addInspectionLog = wrap(async (req, res) =>
    sendSuccess(res, await VacantHousesService.addInspectionLog(id(req), actorFromReq(req), req.body, req.ip), 201, "Ronda de patrullaje registrada en bitacora")
  );

  static getInspectionLogs = wrap(async (req, res) =>
    sendSuccess(res, await VacantHousesService.getInspectionLogs(id(req), actorFromReq(req)), 200)
  );

  static addInspectionNote = wrap(async (req, res) =>
    sendSuccess(
      res,
      await VacantHousesService.addInspectionNote(String(req.params.inspectionId), req.body.note, actorFromReq(req), req.ip),
      201,
      "Aclaracion registrada sin modificar la inspeccion original"
    )
  );
}
