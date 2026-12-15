import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../../config/database.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { dbRateLimit } from "../../utils/rate-limit.js";
import { sendError, sendSuccess } from "../../utils/response.utils.js";

const router = Router();

const validateInvitationSchema = z.object({
  code: z.string().trim().min(3, "Codigo requerido").max(40)
});

/**
 * Validacion publica de codigo de invitacion (con limite de intentos por IP).
 * Distingue: INVALIDA (404), VENCIDA (409) y AGOTADA (409) mediante 'reason'.
 */
router.post(
  "/validate",
  dbRateLimit("invitation-validate", 10, 15 * 60 * 1000),
  validateRequest({ body: validateInvitationSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const invite = await prisma.sectorInvitation.findUnique({
        where: { code: req.body.code },
        include: { sector: { select: { id: true, name: true, code: true, city: true } } }
      });
      if (!invite || !invite.isActive) {
        sendError(res, 404, "Codigo de invitacion invalido", { reason: "INVALIDA" });
        return;
      }
      if (invite.expiresAt <= new Date()) {
        sendError(res, 409, "El codigo de invitacion esta vencido", { reason: "VENCIDA", expiresAt: invite.expiresAt });
        return;
      }
      if (invite.usedCount >= invite.maxUses) {
        sendError(res, 409, "El codigo de invitacion alcanzo su limite de usos", { reason: "AGOTADA" });
        return;
      }
      sendSuccess(
        res,
        {
          valid: true,
          reason: "VALIDA",
          sector: invite.sector,
          expiresAt: invite.expiresAt,
          remainingUses: invite.maxUses - invite.usedCount
        },
        200,
        "Codigo de invitacion valido"
      );
    } catch (e) {
      next(e);
    }
  }
);

export default router;
