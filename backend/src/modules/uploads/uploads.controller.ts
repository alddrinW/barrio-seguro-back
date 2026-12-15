import { Request, Response, NextFunction } from "express";
import { UploadsService } from "./uploads.service.js";
import { sendSuccess } from "../../utils/response.utils.js";
import { actorFromReq } from "../../utils/access.js";

export class UploadsController {
  static async upload(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await UploadsService.store(actorFromReq(req), req.file);
      sendSuccess(res, result, 201, "Archivo subido. Use 'url' en evidenceUrls");
    } catch (e) {
      next(e);
    }
  }

  static async metadata(req: Request, res: Response, next: NextFunction) {
    try {
      sendSuccess(res, await UploadsService.getMetadata(actorFromReq(req), String(req.params.id)), 200);
    } catch (e) {
      next(e);
    }
  }

  static async content(req: Request, res: Response, next: NextFunction) {
    try {
      const q = req.validatedQuery as { exp: number; sig: string };
      const { file, absPath } = await UploadsService.resolveSigned(String(req.params.id), q.exp, q.sig);
      res.setHeader("Content-Type", file.mimeType);
      res.setHeader("Cache-Control", "private, max-age=300");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
      res.sendFile(absPath, (err) => {
        if (err && !res.headersSent) next({ statusCode: 404, message: "Archivo no disponible" });
      });
    } catch (e) {
      next(e);
    }
  }
}
