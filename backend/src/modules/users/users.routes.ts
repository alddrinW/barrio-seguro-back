import { Router } from "express";
import { Role } from "@prisma/client";
import { UsersController } from "./users.controller.js";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import {
  censusResidentSchema,
  registerResidentSchema,
  verifyResidentSchema,
  updateUserRoleSchema
} from "./users.schemas.js";

const router = Router();

// Registro publico de vecino (RF-01)
router.post(
  "/register-resident",
  validateRequest({ body: registerResidentSchema }),
  UsersController.registerResident
);

// Solicitudes pendientes de verificacion (RF-02)
router.get(
  "/pending-verifications",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER),
  UsersController.getPendingVerifications
);

// Aprobacion/Rechazo de vecino (RF-02)
router.patch(
  "/:id/verify",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER),
  validateRequest({ body: verifyResidentSchema }),
  UsersController.verifyResident
);

// Censo barrial
router.post(
  "/census",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.VECINO_LIDER, Role.DIRECTIVA),
  validateRequest({ body: censusResidentSchema }),
  UsersController.censusResident
);

// Consulta de censo
router.get("/sector/:sectorId", authenticateToken, UsersController.listBySector);
router.get("/census/summary/:sectorId", authenticateToken, UsersController.getCensusSummary);

// Gestion de roles
router.patch(
  "/:id/role",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  validateRequest({ body: updateUserRoleSchema }),
  UsersController.updateUserRole
);

export default router;
