import { Router } from "express";
import { Role } from "@prisma/client";
import { CareController as C } from "./care.controller.js";
import { authenticateToken, authorizeRoles, requireVerifiedResident } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { uuidParam } from "../../utils/pagination.js";
import {
  createVulnerablePersonSchema,
  createSupportContactSchema,
  updateSupportContactSchema,
  contactParamsSchema,
  createHelpRequestSchema,
  updateHelpRequestSchema,
  listHelpRequestsQuerySchema,
  createInstitutionalContactSchema,
  updateInstitutionalContactSchema,
  listInstitutionalQuerySchema,
  sectorQuerySchema
} from "./care.schemas.js";

const router = Router();
const STAFF = [Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER];

// Directorio publico de auxilio (RF-32)
router.get("/useful-contacts", authenticateToken, validateRequest({ query: sectorQuerySchema }), C.getUsefulContacts);

// Directorio reservado de violencia intrafamiliar (RF-31, RN-04)
router.get("/domestic-violence-directory", authenticateToken, authorizeRoles(...STAFF), C.getDomesticViolenceDirectory);

// Contactos institucionales: BORRADOR / PUBLICO / OCULTO
router.get("/institutional-contacts", authenticateToken, validateRequest({ query: listInstitutionalQuerySchema }), C.listInstitutionalContacts);
router.post("/institutional-contacts", authenticateToken, authorizeRoles(...STAFF), validateRequest({ body: createInstitutionalContactSchema }), C.createInstitutionalContact);
router.patch(
  "/institutional-contacts/:id",
  authenticateToken,
  authorizeRoles(...STAFF),
  validateRequest({ params: uuidParam(), body: updateInstitutionalContactSchema }),
  C.updateInstitutionalContact
);

// Solicitudes de ayuda
router.post("/help-requests", authenticateToken, requireVerifiedResident, validateRequest({ body: createHelpRequestSchema }), C.createHelpRequest);
router.get("/help-requests", authenticateToken, validateRequest({ query: listHelpRequestsQuerySchema }), C.listHelpRequests);
router.patch("/help-requests/:id", authenticateToken, validateRequest({ params: uuidParam(), body: updateHelpRequestSchema }), C.updateHelpRequest);

// Padron reservado de personas vulnerables (RF-29, RF-30, RN-04, RN-11)
router.post("/vulnerable-persons", authenticateToken, authorizeRoles(...STAFF), validateRequest({ body: createVulnerablePersonSchema }), C.createVulnerablePerson);
router.get("/vulnerable-persons", authenticateToken, authorizeRoles(...STAFF), validateRequest({ query: sectorQuerySchema }), C.listVulnerablePersons);
router.get("/vulnerable-persons/:id", authenticateToken, authorizeRoles(...STAFF), validateRequest({ params: uuidParam() }), C.getVulnerablePersonById);
router.post(
  "/vulnerable-persons/:id/contacts",
  authenticateToken,
  authorizeRoles(...STAFF),
  validateRequest({ params: uuidParam(), body: createSupportContactSchema }),
  C.addSupportContact
);
router.patch(
  "/vulnerable-persons/:id/contacts/:contactId",
  authenticateToken,
  authorizeRoles(...STAFF),
  validateRequest({ params: contactParamsSchema, body: updateSupportContactSchema }),
  C.updateSupportContact
);
router.delete(
  "/vulnerable-persons/:id/contacts/:contactId",
  authenticateToken,
  authorizeRoles(...STAFF),
  validateRequest({ params: contactParamsSchema }),
  C.deleteSupportContact
);

export default router;
