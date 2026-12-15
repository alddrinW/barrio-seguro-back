import { Router, Request, Response, NextFunction } from "express";
import { prisma } from "../../config/database.js";
import { sendSuccess, sendError } from "../../utils/response.utils.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { AuthorityService, authorityResponseSchema, docketParamSchema } from "../authority/authority.service.js";

const router = Router();

// Middleware de autenticacion por X-API-KEY (RF-42)
async function requireExternalApiKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.headers["x-api-key"] as string | undefined;

  if (!apiKey) {
    sendError(res, 401, "Encabezado X-API-KEY institucional requerido");
    return;
  }

  const keyRecord = await prisma.externalApiKey.findUnique({
    where: { apiKey }
  });

  if (!keyRecord || !keyRecord.isActive) {
    sendError(res, 401, "Clave de API institucional invalida o revocada");
    return;
  }

  await prisma.externalApiKey.update({
    where: { id: keyRecord.id },
    data: { lastUsedAt: new Date() }
  });

  next();
}

// Consultar incidentes derivados formalmente a autoridades
router.get("/incidents", requireExternalApiKey, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const derivations = await prisma.incidentDerivation.findMany({
      include: {
        incident: {
          select: {
            id: true,
            code: true,
            category: true,
            severity: true,
            title: true,
            description: true,
            latitude: true,
            longitude: true,
            status: true,
            createdAt: true
          }
        }
      },
      orderBy: { derivationDate: "desc" }
    });

    sendSuccess(res, derivations, 200, "Incidentes derivados recuperados para consumo institucional");
  } catch (error) {
    next(error);
  }
});

// Asentar respuesta oficial de la autoridad (RF-42) — reglas compartidas con el portal de autoridades
router.post(
  "/incidents/:docket/response",
  requireExternalApiKey,
  validateRequest({ params: docketParamSchema, body: authorityResponseSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const updated = await AuthorityService.respond(
        { officialDocketNumber: String(req.params.docket) },
        req.body,
        { channel: "API_EXTERNA", ip: req.ip }
      );
      sendSuccess(res, updated, 200, "Respuesta institucional asentada exitosamente con resolucion de caso");
    } catch (error) {
      next(error);
    }
  }
);

export default router;
