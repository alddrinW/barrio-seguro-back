import { Router, Request, Response, NextFunction } from "express";
import { Role } from "@prisma/client";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { sendSuccess } from "../../utils/response.utils.js";
import { actorFromReq, isSuperadmin } from "../../utils/access.js";
import { AuthorityService, authorityListQuerySchema, authorityResponseSchema, docketParamSchema } from "./authority.service.js";

/**
 * Portal web de autoridades: mismas reglas que /api/v1/external pero con JWT de AUTORIDAD
 * y limitado a los casos asignados. La X-API-KEY institucional nunca llega al navegador.
 */
const router = Router();
const AUTHORITIES = [Role.AUTORIDAD, Role.AUTORIDAD_POLICIAL];

router.get(
  "/incidents",
  authenticateToken,
  authorizeRoles(...AUTHORITIES),
  validateRequest({ query: authorityListQuerySchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const r = await AuthorityService.listAssigned(actorFromReq(req), req.validatedQuery);
      sendSuccess(res, r.items, 200, "Casos asignados", r.pagination);
    } catch (e) {
      next(e);
    }
  }
);

router.post(
  "/incidents/:docket/response",
  authenticateToken,
  authorizeRoles(...AUTHORITIES),
  validateRequest({ params: docketParamSchema, body: authorityResponseSchema }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const actor = actorFromReq(req);
      const where = isSuperadmin(actor)
        ? { officialDocketNumber: String(req.params.docket) }
        : { officialDocketNumber: String(req.params.docket), assignedAuthorityId: actor.userId };
      const r = await AuthorityService.respond(where, req.body, { channel: "PORTAL_AUTORIDAD", userId: actor.userId, ip: req.ip });
      sendSuccess(res, r, 200, "Respuesta institucional registrada");
    } catch (e) {
      next(e);
    }
  }
);

export default router;
