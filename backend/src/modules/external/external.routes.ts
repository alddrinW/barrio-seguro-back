import { Router, Request, Response, NextFunction } from "express";
import { prisma } from "../../config/database.js";
import { sendSuccess, sendError } from "../../utils/response.utils.js";
import { IncidentStatus } from "@prisma/client";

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

// Asentar respuesta oficial de la autoridad (RF-42)
router.post("/incidents/:docket/response", requireExternalApiKey, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const docket = String(req.params.docket);
    const { interventionStatus, officialReport, officerInCharge } = req.body;

    const derivation = await prisma.incidentDerivation.findFirst({
      where: { officialDocketNumber: docket }
    });

    if (!derivation) {
      sendError(res, 404, "Expediente o radicado de derivacion no encontrado");
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const dev = await tx.incidentDerivation.update({
        where: { id: derivation.id },
        data: {
          responseReport: officialReport,
          respondedAt: new Date(),
          status: interventionStatus || "ATENDIDO"
        }
      });

      await tx.incidentAlert.update({
        where: { id: derivation.incidentId },
        data: { status: IncidentStatus.ATENDIDO }
      });

      await tx.auditLog.create({
        data: {
          sectorId: derivation.sectorId,
          action: "RESPUESTA_OFICIAL_AUTORIDAD_API",
          entity: "IncidentDerivation",
          entityId: dev.id,
          details: { docket, officer: officerInCharge, report: officialReport }
        }
      });

      return dev;
    });

    sendSuccess(res, updated, 200, "Respuesta institucional asentada exitosamente con resolucion de caso");
  } catch (error) {
    next(error);
  }
});

export default router;
