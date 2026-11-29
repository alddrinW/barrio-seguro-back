import { Router } from "express";
import { Role } from "@prisma/client";
import { AdminController } from "./admin.controller.js";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { applyUserSanctionSchema } from "./admin.schemas.js";

const router = Router();

// Consola de moderacion (RF-38)
router.get(
  "/moderation-dashboard",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA),
  AdminController.getModerationDashboard
);

// Aplicar sancion gradual (RF-41, RN-09)
router.post(
  "/users/:id/sanctions",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  validateRequest({ body: applyUserSanctionSchema }),
  AdminController.applySanction
);

router.delete(
  "/users/:id/sanctions/:sanctionId",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  AdminController.removeSanction
);

// Consulta de bitacora inmutable de auditoria (RF-40)
router.get(
  "/audit-logs",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  AdminController.getAuditLogs
);

export default router;
