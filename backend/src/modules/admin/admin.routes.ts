import { Router } from "express";
import { z } from "zod";
import { Role } from "@prisma/client";
import { AdminController as C } from "./admin.controller.js";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { uuidParam } from "../../utils/pagination.js";
import {
  applyUserSanctionSchema,
  adminListUsersQuerySchema,
  adminUpdateRoleSchema,
  createCatalogItemSchema,
  updateCatalogItemSchema,
  listCatalogQuerySchema,
  auditLogsQuerySchema
} from "./admin.schemas.js";

const router = Router();
const PRESIDENCY = [Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE];

router.get("/moderation-dashboard", authenticateToken, authorizeRoles(...PRESIDENCY, Role.DIRECTIVA), C.getModerationDashboard);

router.post(
  "/users/:id/sanctions",
  authenticateToken,
  authorizeRoles(...PRESIDENCY),
  validateRequest({ params: uuidParam(), body: applyUserSanctionSchema }),
  C.applySanction
);
router.delete(
  "/users/:id/sanctions/:sanctionId",
  authenticateToken,
  authorizeRoles(...PRESIDENCY),
  validateRequest({ params: z.object({ id: z.string().uuid(), sanctionId: z.string().uuid() }) }),
  C.removeSanction
);

router.get("/audit-logs", authenticateToken, authorizeRoles(...PRESIDENCY), validateRequest({ query: auditLogsQuerySchema }), C.getAuditLogs);

// Gestion global de usuarios (solo SUPERADMIN)
router.get("/users", authenticateToken, authorizeRoles(Role.SUPERADMIN), validateRequest({ query: adminListUsersQuerySchema }), C.listUsers);
router.patch(
  "/users/:id/role",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN),
  validateRequest({ params: uuidParam(), body: adminUpdateRoleSchema }),
  C.updateUserRole
);

// Catalogos: lectura para cualquier usuario autenticado, escritura SUPERADMIN
router.get("/catalogs", authenticateToken, validateRequest({ query: listCatalogQuerySchema }), C.listCatalogs);
router.post("/catalogs", authenticateToken, authorizeRoles(Role.SUPERADMIN), validateRequest({ body: createCatalogItemSchema }), C.createCatalogItem);
router.patch(
  "/catalogs/:id",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN),
  validateRequest({ params: uuidParam(), body: updateCatalogItemSchema }),
  C.updateCatalogItem
);

export default router;
