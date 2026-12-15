import { Request, Response, NextFunction } from "express";
import { AdminService as S } from "./admin.service.js";
import { sendSuccess } from "../../utils/response.utils.js";
import { actorFromReq, resolveSectorScope } from "../../utils/access.js";

type H = (req: Request, res: Response) => Promise<unknown>;
const wrap = (fn: H) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    await fn(req, res);
  } catch (e) {
    next(e);
  }
};

export class AdminController {
  static getModerationDashboard = wrap(async (req, res) => {
    const actor = actorFromReq(req);
    const sectorId = resolveSectorScope(actor, req.query.sectorId as string | undefined) ?? (req.query.sectorId as string | undefined);
    sendSuccess(res, await S.getModerationDashboard(sectorId), 200, "Consola de moderacion recuperada exitosamente");
  });

  static applySanction = wrap(async (req, res) => {
    const actor = actorFromReq(req);
    sendSuccess(res, await S.applySanction(String(req.params.id), actor.userId, actor, req.body), 201, "Sancion disciplinaria aplicada exitosamente");
  });

  static removeSanction = wrap(async (req, res) => {
    const actor = actorFromReq(req);
    sendSuccess(res, await S.removeSanction(String(req.params.id), String(req.params.sanctionId), actor.userId, actor), 200, "Sancion levantada exitosamente");
  });

  static getAuditLogs = wrap(async (req, res) => {
    const q = req.validatedQuery;
    const sectorId = resolveSectorScope(actorFromReq(req), q.sectorId);
    sendSuccess(res, await S.getAuditLogs({ sectorId, action: q.action, limit: q.limit }), 200, "Bitacora de auditoria recuperada exitosamente");
  });

  static listUsers = wrap(async (req, res) => {
    const r = await S.listUsers(req.validatedQuery);
    sendSuccess(res, r.items, 200, "Usuarios de la plataforma", r.pagination);
  });

  static updateUserRole = wrap(async (req, res) =>
    sendSuccess(res, await S.updateUserRole(actorFromReq(req), String(req.params.id), req.body, req.ip), 200, "Rol actualizado")
  );

  static listCatalogs = wrap(async (req, res) => sendSuccess(res, await S.listCatalogs(actorFromReq(req), req.validatedQuery), 200, "Catalogos"));
  static createCatalogItem = wrap(async (req, res) =>
    sendSuccess(res, await S.createCatalogItem(actorFromReq(req), req.body, req.ip), 201, "Elemento de catalogo creado")
  );
  static updateCatalogItem = wrap(async (req, res) =>
    sendSuccess(res, await S.updateCatalogItem(actorFromReq(req), String(req.params.id), req.body, req.ip), 200, "Elemento de catalogo actualizado")
  );
}
