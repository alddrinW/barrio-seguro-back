import { Router } from "express";
import { Role } from "@prisma/client";
import { IncidentsController } from "./incidents.controller.js";
import { authenticateToken, authorizeRoles, requireVerifiedResident } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import {
  createIncidentSchema,
  updateIncidentStatusSchema,
  addIncidentUpdateSchema,
  validateIncidentReportSchema,
  createIncidentDerivationSchema
} from "./incidents.schemas.js";

const router = Router();

// Consultas publicas para mapa y lista
router.get("/geojson", authenticateToken, IncidentsController.getGeoJson);
router.get("/", authenticateToken, IncidentsController.listAll);

// Reportes pendientes de validacion directiva (RF-17)
router.get(
  "/pending-validation",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER),
  IncidentsController.getPendingValidation
);

router.get("/:id", authenticateToken, IncidentsController.getById);

// Emision de alerta (RF-08 a RF-11, requiere vecino verificado RN-01)
router.post(
  "/",
  authenticateToken,
  requireVerifiedResident,
  validateRequest({ body: createIncidentSchema }),
  IncidentsController.create
);

// Validacion de reporte por directiva (RF-17)
router.patch(
  "/:id/validate",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA),
  validateRequest({ body: validateIncidentReportSchema }),
  IncidentsController.validateIncident
);

// Actualizacion formal de estatus (RF-12)
router.patch(
  "/:id/status",
  authenticateToken,
  authorizeRoles(
    Role.SUPERADMIN,
    Role.ADMIN_SECTOR,
    Role.PRESIDENTE,
    Role.DIRECTIVA,
    Role.VECINO_LIDER,
    Role.AUTORIDAD_POLICIAL,
    Role.AUTORIDAD
  ),
  validateRequest({ body: updateIncidentStatusSchema }),
  IncidentsController.updateStatus
);

// Bitacora de comentarios y seguimiento (RF-13)
router.post(
  "/:id/updates",
  authenticateToken,
  validateRequest({ body: addIncidentUpdateSchema }),
  IncidentsController.addUpdate
);

// Derivacion formal a autoridades (RF-15)
router.post(
  "/:id/derivations",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA),
  validateRequest({ body: createIncidentDerivationSchema }),
  IncidentsController.createDerivation
);

router.get("/:id/derivations", authenticateToken, IncidentsController.getDerivations);

export default router;
