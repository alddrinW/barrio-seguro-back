import { Router } from "express";
import { Role } from "@prisma/client";
import { IncidentsController } from "./incidents.controller.js";
import { authenticateToken, authorizeRoles, requireVerifiedResident } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { uuidParam } from "../../utils/pagination.js";
import {
  createIncidentSchema,
  updateIncidentStatusSchema,
  addIncidentUpdateSchema,
  validateIncidentReportSchema,
  createIncidentDerivationSchema,
  mineIncidentsQuerySchema,
  listIncidentsQuerySchema,
  geoJsonQuerySchema,
  sectorQuerySchema
} from "./incidents.schemas.js";

const router = Router();
const idParam = validateRequest({ params: uuidParam() });

// Rutas estaticas antes de /:id
router.get("/catalog", authenticateToken, IncidentsController.catalog);
router.get("/geojson", authenticateToken, validateRequest({ query: geoJsonQuerySchema }), IncidentsController.getGeoJson);
router.get("/mine", authenticateToken, validateRequest({ query: mineIncidentsQuerySchema }), IncidentsController.listMine);
router.get("/", authenticateToken, validateRequest({ query: listIncidentsQuerySchema }), IncidentsController.listAll);

router.get(
  "/pending-validation",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER),
  validateRequest({ query: sectorQuerySchema }),
  IncidentsController.getPendingValidation
);

router.get("/:id", authenticateToken, idParam, IncidentsController.getById);

router.post(
  "/",
  authenticateToken,
  requireVerifiedResident,
  validateRequest({ body: createIncidentSchema }),
  IncidentsController.create
);

router.patch(
  "/:id/validate",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA),
  validateRequest({ params: uuidParam(), body: validateIncidentReportSchema }),
  IncidentsController.validateIncident
);

router.patch(
  "/:id/status",
  authenticateToken,
  authorizeRoles(
    Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER, Role.AUTORIDAD_POLICIAL, Role.AUTORIDAD
  ),
  validateRequest({ params: uuidParam(), body: updateIncidentStatusSchema }),
  IncidentsController.updateStatus
);

router.post(
  "/:id/updates",
  authenticateToken,
  validateRequest({ params: uuidParam(), body: addIncidentUpdateSchema }),
  IncidentsController.addUpdate
);

router.post(
  "/:id/derivations",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA),
  validateRequest({ params: uuidParam(), body: createIncidentDerivationSchema }),
  IncidentsController.createDerivation
);

router.get("/:id/derivations", authenticateToken, idParam, IncidentsController.getDerivations);

export default router;
