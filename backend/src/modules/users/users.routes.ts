import { Router } from "express";
import { Role } from "@prisma/client";
import { UsersController as C } from "./users.controller.js";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { uuidParam } from "../../utils/pagination.js";
import {
  censusResidentSchema,
  registerResidentSchema,
  verifyResidentSchema,
  updateUserRoleSchema,
  updateMeSchema,
  familyMemberSchema,
  listUsersQuerySchema
} from "./users.schemas.js";

const router = Router();
const STAFF = [Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE, Role.DIRECTIVA, Role.VECINO_LIDER];

router.post("/register-resident", validateRequest({ body: registerResidentSchema }), C.registerResident);

// Rutas /me antes de /:id
router.patch("/me", authenticateToken, validateRequest({ body: updateMeSchema }), C.updateMe);
router.get("/me/family", authenticateToken, C.getFamily);
router.post("/me/family", authenticateToken, validateRequest({ body: familyMemberSchema }), C.addFamilyMember);

router.get("/", authenticateToken, authorizeRoles(...STAFF), validateRequest({ query: listUsersQuerySchema }), C.listUsers);
router.get("/pending-verifications", authenticateToken, authorizeRoles(...STAFF), C.getPendingVerifications);
router.post("/census", authenticateToken, authorizeRoles(...STAFF), validateRequest({ body: censusResidentSchema }), C.censusResident);
router.get("/sector/:sectorId", authenticateToken, validateRequest({ params: uuidParam("sectorId") }), C.listBySector);
router.get("/census/summary/:sectorId", authenticateToken, validateRequest({ params: uuidParam("sectorId") }), C.getCensusSummary);

router.patch(
  "/:id/verify",
  authenticateToken,
  authorizeRoles(...STAFF),
  validateRequest({ params: uuidParam(), body: verifyResidentSchema }),
  C.verifyResident
);
router.patch(
  "/:id/role",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.PRESIDENTE),
  validateRequest({ params: uuidParam(), body: updateUserRoleSchema }),
  C.updateUserRole
);

export default router;
