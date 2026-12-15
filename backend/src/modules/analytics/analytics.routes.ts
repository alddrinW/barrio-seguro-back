import { Router } from "express";
import { Role } from "@prisma/client";
import { AnalyticsController } from "./analytics.controller.js";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { exportReportSchema, summaryQuerySchema, hotspotsQuerySchema } from "./analytics.schemas.js";

const router = Router();
const VIEWERS = [Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.AUTORIDAD_POLICIAL, Role.AUTORIDAD];

router.get("/hotspots", authenticateToken, authorizeRoles(...VIEWERS), validateRequest({ query: hotspotsQuerySchema }), AnalyticsController.getHotspots);
router.get("/summary", authenticateToken, authorizeRoles(...VIEWERS), validateRequest({ query: summaryQuerySchema }), AnalyticsController.getSummary);
router.post(
  "/reports/export",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA),
  validateRequest({ body: exportReportSchema }),
  AnalyticsController.exportReport
);

export default router;
