import { Router } from "express";
import { Role } from "@prisma/client";
import { CommunityController as C } from "./community.controller.js";
import { authenticateToken, authorizeRoles, requireVerifiedResident } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { uuidParam } from "../../utils/pagination.js";
import {
  createCommunityGroupSchema,
  updateCommunityGroupSchema,
  createCommunityNoticeSchema,
  createCommunityPollSchema,
  votePollSchema,
  updatePollStatusSchema,
  createInfrastructureRequestSchema,
  updateInfrastructureStatusSchema,
  listGroupsQuerySchema,
  listNoticesQuerySchema,
  listPollsQuerySchema,
  listInfraQuerySchema,
  mineInfraQuerySchema
} from "./community.schemas.js";

const router = Router();
const STAFF = [Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER];
const BOARD = [Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA];
const idP = validateRequest({ params: uuidParam() });

// Grupos (RF-33)
router.post("/groups", authenticateToken, authorizeRoles(...STAFF), validateRequest({ body: createCommunityGroupSchema }), C.createGroup);
router.get("/groups", authenticateToken, validateRequest({ query: listGroupsQuerySchema }), C.listGroups);
router.get("/groups/:id", authenticateToken, idP, C.getGroup);
router.patch("/groups/:id", authenticateToken, authorizeRoles(...STAFF), validateRequest({ params: uuidParam(), body: updateCommunityGroupSchema }), C.updateGroup);

// Anuncios (RF-36)
router.post("/notices", authenticateToken, authorizeRoles(...STAFF), validateRequest({ body: createCommunityNoticeSchema }), C.createNotice);
router.get("/notices", authenticateToken, validateRequest({ query: listNoticesQuerySchema }), C.listNotices);

// Consultas y votaciones (RF-35, RN-06)
router.post("/polls", authenticateToken, authorizeRoles(...BOARD), validateRequest({ body: createCommunityPollSchema }), C.createPoll);
router.get("/polls", authenticateToken, validateRequest({ query: listPollsQuerySchema }), C.listPolls);
router.get("/polls/:id", authenticateToken, idP, C.getPoll);
router.get("/polls/:id/results", authenticateToken, idP, C.getPollResults);
router.post("/polls/:id/vote", authenticateToken, requireVerifiedResident, validateRequest({ params: uuidParam(), body: votePollSchema }), C.votePoll);
router.patch("/polls/:id/status", authenticateToken, authorizeRoles(...BOARD), validateRequest({ params: uuidParam(), body: updatePollStatusSchema }), C.updatePollStatus);

// Solicitudes de infraestructura (RF-37) — /mine antes de /:id
router.post("/infrastructure", authenticateToken, requireVerifiedResident, validateRequest({ body: createInfrastructureRequestSchema }), C.createInfrastructureRequest);
router.get("/infrastructure", authenticateToken, validateRequest({ query: listInfraQuerySchema }), C.listInfrastructureRequests);
router.get("/infrastructure/mine", authenticateToken, validateRequest({ query: mineInfraQuerySchema }), C.listMyInfrastructureRequests);
router.get("/infrastructure/:id", authenticateToken, idP, C.getInfrastructureRequest);
router.patch(
  "/infrastructure/:id/status",
  authenticateToken,
  authorizeRoles(...BOARD),
  validateRequest({ params: uuidParam(), body: updateInfrastructureStatusSchema }),
  C.updateInfrastructureStatus
);
router.post("/infrastructure/:id/endorse", authenticateToken, requireVerifiedResident, idP, C.endorseInfrastructureRequest);
router.post("/infrastructure/:id/generate-dossier", authenticateToken, authorizeRoles(...BOARD), idP, C.generateDossier);

export default router;
