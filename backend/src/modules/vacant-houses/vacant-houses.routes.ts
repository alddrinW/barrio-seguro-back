import { Router } from "express";
import { Role } from "@prisma/client";
import { VacantHousesController as C } from "./vacant-houses.controller.js";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { uuidParam } from "../../utils/pagination.js";
import {
  createVacantHouseSchema,
  correctVacantHouseSchema,
  updateVacantHouseStatusSchema,
  createInspectionLogSchema,
  assignVacantHouseSchema,
  reviewVacantHouseSchema,
  grantAccessSchema,
  accessParamsSchema,
  inspectionNoteSchema,
  listVacantHousesQuerySchema,
  mineVacantHousesQuerySchema
} from "./vacant-houses.schemas.js";

const router = Router();
const STAFF = [Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER];

// Rutas estaticas antes de /:id
router.get("/mine", authenticateToken, validateRequest({ query: mineVacantHousesQuerySchema }), C.listMine);
router.post(
  "/inspections/:inspectionId/notes",
  authenticateToken,
  validateRequest({ params: uuidParam("inspectionId"), body: inspectionNoteSchema }),
  C.addInspectionNote
);
router.get("/", authenticateToken, validateRequest({ query: listVacantHousesQuerySchema }), C.list);
router.post("/", authenticateToken, validateRequest({ body: createVacantHouseSchema }), C.create);

router.get("/:id", authenticateToken, validateRequest({ params: uuidParam() }), C.getById);
router.patch("/:id", authenticateToken, validateRequest({ params: uuidParam(), body: correctVacantHouseSchema }), C.correct);
router.patch("/:id/status", authenticateToken, validateRequest({ params: uuidParam(), body: updateVacantHouseStatusSchema }), C.updateStatus);
router.patch(
  "/:id/assign",
  authenticateToken,
  authorizeRoles(...STAFF),
  validateRequest({ params: uuidParam(), body: assignVacantHouseSchema }),
  C.assign
);
router.patch(
  "/:id/review",
  authenticateToken,
  authorizeRoles(...STAFF),
  validateRequest({ params: uuidParam(), body: reviewVacantHouseSchema }),
  C.review
);
router.put("/:id/access", authenticateToken, validateRequest({ params: uuidParam(), body: grantAccessSchema }), C.grantAccess);
router.delete("/:id/access/:userId", authenticateToken, validateRequest({ params: accessParamsSchema }), C.revokeAccess);

// Inspecciones: solo autoridad, como hoy (seccion 6)
router.post(
  "/:id/inspections",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.AUTORIDAD_POLICIAL),
  validateRequest({ params: uuidParam(), body: createInspectionLogSchema }),
  C.addInspectionLog
);
router.get("/:id/inspections", authenticateToken, validateRequest({ params: uuidParam() }), C.getInspectionLogs);

export default router;
