import { Router } from "express";
import { EmergenciesController } from "./emergencies.controller.js";
import { authenticateToken, requireVerifiedResident } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { uuidParam } from "../../utils/pagination.js";
import { panicTriggerSchema, updateNotificationPreferencesSchema, listEmergenciesQuerySchema } from "./emergencies.schemas.js";

const router = Router();

router.post(
  "/panic-trigger",
  authenticateToken,
  requireVerifiedResident,
  validateRequest({ body: panicTriggerSchema }),
  EmergenciesController.triggerPanic
);

// Rutas estaticas antes de /:id
router.get("/", authenticateToken, validateRequest({ query: listEmergenciesQuerySchema }), EmergenciesController.list);
router.get("/active", authenticateToken, EmergenciesController.listActive);
router.get("/preferences", authenticateToken, EmergenciesController.getPreferences);
router.put(
  "/preferences",
  authenticateToken,
  validateRequest({ body: updateNotificationPreferencesSchema }),
  EmergenciesController.updatePreferences
);

router.get("/:id", authenticateToken, validateRequest({ params: uuidParam() }), EmergenciesController.getById);
router.post("/:id/confirm-read", authenticateToken, validateRequest({ params: uuidParam() }), EmergenciesController.confirmRead);

export default router;
