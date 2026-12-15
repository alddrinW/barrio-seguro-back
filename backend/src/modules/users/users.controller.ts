import { Request, Response, NextFunction } from "express";
import { UsersService } from "./users.service.js";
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

export class UsersController {
  static registerResident = wrap(async (req, res) =>
    sendSuccess(res, await UsersService.registerResident(req.body, req.ip), 201, "Registro completado con exito. Solicitud de pertenencia enviada a revision.")
  );

  static updateMe = wrap(async (req, res) => {
    const r = await UsersService.updateMe(actorFromReq(req), req.body, req.ip);
    sendSuccess(res, r, 200, r.requiresVerification ? "Perfil actualizado. Su cuenta vuelve a verificacion por cambio de direccion o sector" : "Perfil actualizado");
  });

  static getFamily = wrap(async (req, res) => sendSuccess(res, await UsersService.getFamily(actorFromReq(req)), 200, "Integrantes del hogar"));

  static addFamilyMember = wrap(async (req, res) =>
    sendSuccess(res, await UsersService.addFamilyMember(actorFromReq(req), req.body, req.ip), 201, "Integrante agregado al hogar")
  );

  static listUsers = wrap(async (req, res) => {
    const r = await UsersService.listUsers(actorFromReq(req), req.validatedQuery);
    sendSuccess(res, r.items, 200, "Usuarios", r.pagination);
  });

  static getPendingVerifications = wrap(async (req, res) =>
    sendSuccess(
      res,
      await UsersService.getPendingVerifications(actorFromReq(req), req.query.sectorId as string | undefined),
      200,
      "Solicitudes de verificacion pendientes recuperadas"
    )
  );

  static verifyResident = wrap(async (req, res) =>
    sendSuccess(res, await UsersService.verifyResident(String(req.params.id), req.body, actorFromReq(req), req.ip), 200, "Estado de verificacion actualizado satisfactoriamente")
  );

  static censusResident = wrap(async (req, res) =>
    sendSuccess(res, await UsersService.censusResident(req.body, actorFromReq(req), req.ip), 201, "Residente censado exitosamente en el sector")
  );

  static listBySector = wrap(async (req, res) => {
    const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit ?? "20"), 10) || 20));
    const result = await UsersService.listBySector(actorFromReq(req), String(req.params.sectorId), page, limit);
    sendSuccess(res, result.users, 200, "Residentes listados exitosamente", result.pagination);
  });

  static getCensusSummary = wrap(async (req, res) =>
    sendSuccess(res, await UsersService.getCensusSummary(actorFromReq(req), String(req.params.sectorId)), 200, "Resumen censal recuperado exitosamente")
  );

  static updateUserRole = wrap(async (req, res) =>
    sendSuccess(res, await UsersService.updateUserRole(String(req.params.id), req.body, actorFromReq(req), req.ip), 200, "Rol y estado de usuario actualizados exitosamente")
  );
}
