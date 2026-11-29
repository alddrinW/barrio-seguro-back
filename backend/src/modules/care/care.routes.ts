import { Router } from "express";
import { Role } from "@prisma/client";
import { CareController } from "./care.controller.js";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { createVulnerablePersonSchema } from "./care.schemas.js";

const router = Router();

// Directorio publico de auxilio (RF-32)
router.get("/useful-contacts", authenticateToken, CareController.getUsefulContacts);

// Directorio reservado de violencia intrafamiliar (RF-31, RN-04)
router.get(
  "/domestic-violence-directory",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER),
  CareController.getDomesticViolenceDirectory
);

// Padron reservado de personas vulnerables (RF-29, RF-30, RN-04, RN-11)
router.post(
  "/vulnerable-persons",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER),
  validateRequest({ body: createVulnerablePersonSchema }),
  CareController.createVulnerablePerson
);

router.get(
  "/vulnerable-persons",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER),
  CareController.listVulnerablePersons
);

router.get(
  "/vulnerable-persons/:id",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER),
  CareController.getVulnerablePersonById
);

export default router;
