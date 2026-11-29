import { Router } from "express";
import { Role } from "@prisma/client";
import { CommunityController } from "./community.controller.js";
import {
  authenticateToken,
  authorizeRoles,
  requireVerifiedResident
} from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import {
  createCommunityGroupSchema,
  createCommunityNoticeSchema,
  createCommunityPollSchema,
  votePollSchema,
  createInfrastructureRequestSchema
} from "./community.schemas.js";

const router = Router();

// Grupos (RF-33)
router.post(
  "/groups",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER),
  validateRequest({ body: createCommunityGroupSchema }),
  CommunityController.createGroup
);

router.get("/groups", authenticateToken, CommunityController.listGroups);

// Anuncios (RF-36)
router.post(
  "/notices",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER),
  validateRequest({ body: createCommunityNoticeSchema }),
  CommunityController.createNotice
);

router.get("/notices", authenticateToken, CommunityController.listNotices);

// Consultas y votaciones (RF-35, RN-06)
router.post(
  "/polls",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA),
  validateRequest({ body: createCommunityPollSchema }),
  CommunityController.createPoll
);

router.get("/polls", authenticateToken, CommunityController.listPolls);

router.post(
  "/polls/:id/vote",
  authenticateToken,
  requireVerifiedResident,
  validateRequest({ body: votePollSchema }),
  CommunityController.votePoll
);

router.get("/polls/:id/results", authenticateToken, CommunityController.getPollResults);

// Solicitudes de infraestructura (RF-37)
router.post(
  "/infrastructure",
  authenticateToken,
  requireVerifiedResident,
  validateRequest({ body: createInfrastructureRequestSchema }),
  CommunityController.createInfrastructureRequest
);

router.get("/infrastructure", authenticateToken, CommunityController.listInfrastructureRequests);

router.post(
  "/infrastructure/:id/endorse",
  authenticateToken,
  requireVerifiedResident,
  CommunityController.endorseInfrastructureRequest
);

router.post(
  "/infrastructure/:id/generate-dossier",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA),
  CommunityController.generateDossier
);

export default router;
