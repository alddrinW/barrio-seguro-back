import { Request, Response, NextFunction } from "express";
import { AuthService } from "./auth.service.js";
import { sendSuccess } from "../../utils/response.utils.js";

type H = (req: Request, res: Response) => Promise<unknown>;
const wrap = (fn: H) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    await fn(req, res);
  } catch (e) {
    next(e);
  }
};

export class AuthController {
  static register = wrap(async (req, res) => sendSuccess(res, await AuthService.register(req.body), 201, "Usuario registrado exitosamente"));
  static login = wrap(async (req, res) => sendSuccess(res, await AuthService.login(req.body), 200, "Inicio de sesion exitoso"));
  static getProfile = wrap(async (req, res) => sendSuccess(res, await AuthService.getProfile(req.user!.userId), 200));
  static changePassword = wrap(async (req, res) =>
    sendSuccess(res, await AuthService.changePassword(req.user!.userId, req.body, req.ip), 200, "Contraseña modificada correctamente")
  );
  static forgotPassword = wrap(async (req, res) => {
    const r = await AuthService.forgotPassword(req.body.email, req.ip);
    sendSuccess(res, null, 200, r.message);
  });
  static resetPassword = wrap(async (req, res) => {
    const r = await AuthService.resetPassword(req.body.token, req.body.newPassword, req.ip);
    sendSuccess(res, null, 200, r.message);
  });
}
