import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { z } from "zod";
import { UploadsController } from "./uploads.controller.js";
import { MAX_UPLOAD_BYTES } from "./uploads.service.js";
import { authenticateToken, requireVerifiedResident } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { uuidParam } from "../../utils/pagination.js";
import { sendError } from "../../utils/response.utils.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 } });

function singleFile(req: Request, res: Response, next: NextFunction) {
  upload.single("file")(req, res, (err: any) => {
    if (err) {
      const msg = err.code === "LIMIT_FILE_SIZE" ? "El archivo supera el tamaño maximo permitido" : `Carga invalida: ${err.message}`;
      sendError(res, 400, msg);
      return;
    }
    next();
  });
}

router.post("/", authenticateToken, requireVerifiedResident, singleFile, UploadsController.upload);

// Descarga con URL firmada (sin JWT; la firma expira)
router.get(
  "/:id/content",
  validateRequest({
    params: uuidParam(),
    query: z.object({ exp: z.coerce.number().int(), sig: z.string().regex(/^[0-9a-f]{64}$/) })
  }),
  UploadsController.content
);

// Metadatos + nueva URL firmada (con JWT y control de acceso)
router.get("/:id", authenticateToken, validateRequest({ params: uuidParam() }), UploadsController.metadata);

export default router;
