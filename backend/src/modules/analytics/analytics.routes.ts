import { Router } from "express";
import { Role } from "@prisma/client";
import { AnalyticsController } from "./analytics.controller.js";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { exportReportSchema } from "./analytics.schemas.js";

const router = Router();

// Analisis de zonas criticas y mapas de calor (RF-16)
router.get(
  "/hotspots",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.AUTORIDAD_POLICIAL, Role.AUTORIDAD),
  AnalyticsController.getHotspots
);

// Exportacion de informes PDF / Excel (RF-39)
router.post(
  "/reports/export",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA),
  validateRequest({ body: exportReportSchema }),
  AnalyticsController.exportReport
);

export default router;
