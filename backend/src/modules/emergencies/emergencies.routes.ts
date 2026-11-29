import { Router } from "express";
import { EmergenciesController } from "./emergencies.controller.js";
import { authenticateToken, requireVerifiedResident } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import {
  panicTriggerSchema,
  updateNotificationPreferencesSchema
} from "./emergencies.schemas.js";

const router = Router();

// Disparo de boton de panico (RF-19, RN-02)
router.post(
  "/panic-trigger",
  authenticateToken,
  requireVerifiedResident,
  validateRequest({ body: panicTriggerSchema }),
  EmergenciesController.triggerPanic
);

// Confirmacion de lectura (RF-21)
router.post(
  "/:id/confirm-read",
  authenticateToken,
  EmergenciesController.confirmRead
);

// Listar emergencias activas
router.get(
  "/active",
  authenticateToken,
  EmergenciesController.listActive
);

// Preferencias de notificaciones (RF-22)
router.get(
  "/preferences",
  authenticateToken,
  EmergenciesController.getPreferences
);

router.put(
  "/preferences",
  authenticateToken,
  validateRequest({ body: updateNotificationPreferencesSchema }),
  EmergenciesController.updatePreferences
);

export default router;
