import { Router } from "express";
import { Role } from "@prisma/client";
import { InterbarrialController } from "./interbarrial.controller.js";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import {
  requestBarrioLinkSchema,
  broadcastIncidentSchema,
  sendInterbarrialMessageSchema
} from "./interbarrial.schemas.js";

const router = Router();

// Solicitud de alianza interbarrial (RF-23, RN-05)
router.post(
  "/links/request",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  validateRequest({ body: requestBarrioLinkSchema }),
  InterbarrialController.requestLink
);

// Solicitudes entrantes pendientes
router.get(
  "/links/pending",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  InterbarrialController.getPendingLinks
);

// Aceptar / Rechazar alianza (RF-23)
router.patch(
  "/links/:id/accept",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  InterbarrialController.acceptLink
);

router.patch(
  "/links/:id/reject",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  InterbarrialController.rejectLink
);

// Compartir reporte con barrios vinculados (RF-24, RF-25)
router.post(
  "/broadcast",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA),
  validateRequest({ body: broadcastIncidentSchema }),
  InterbarrialController.broadcastIncident
);

// Canal de comunicacion entre presidentes (RF-27)
router.post(
  "/messages",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  validateRequest({ body: sendInterbarrialMessageSchema }),
  InterbarrialController.sendMessage
);

router.get(
  "/messages/:linkId",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  InterbarrialController.getMessages
);

// Vista consolidada con estadisticas (RF-26)
router.get(
  "/stats/consolidated",
  authenticateToken,
  InterbarrialController.getConsolidatedStats
);

export default router;
