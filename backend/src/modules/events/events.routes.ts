import { Router } from "express";
import { z } from "zod";
import { Role } from "@prisma/client";
import { EventsController as C } from "./events.controller.js";
import { authenticateToken, authorizeRoles } from "../../middlewares/auth.middleware.js";
import { validateRequest } from "../../middlewares/validate.middleware.js";
import { paginationQuery, uuidParam } from "../../utils/pagination.js";
import {
  createEventSchema,
  updateEventSchema,
  updateEventStatusSchema,
  listEventsQuerySchema,
  mineEventsQuerySchema
} from "./events.schemas.js";

const router = Router();
const idParam = validateRequest({ params: uuidParam() });

// Rutas estaticas antes de /:id
router.get("/mine", authenticateToken, validateRequest({ query: mineEventsQuerySchema }), C.listMine);
router.get("/", authenticateToken, validateRequest({ query: listEventsQuerySchema }), C.listAll);
router.get("/:id", authenticateToken, idParam, C.getById);
router.get(
  "/:id/attendees",
  authenticateToken,
  validateRequest({ params: uuidParam(), query: z.object(paginationQuery) }),
  C.attendees
);

router.post(
  "/",
  authenticateToken,
  authorizeRoles(Role.SUPERADMIN, Role.ADMIN_SECTOR, Role.VECINO_LIDER, Role.AUTORIDAD_POLICIAL),
  validateRequest({ body: createEventSchema }),
  C.create
);
router.patch("/:id", authenticateToken, validateRequest({ params: uuidParam(), body: updateEventSchema }), C.update);
router.patch("/:id/status", authenticateToken, validateRequest({ params: uuidParam(), body: updateEventStatusSchema }), C.updateStatus);

router.post("/:id/attend", authenticateToken, idParam, C.attend);
router.delete("/:id/attend", authenticateToken, idParam, C.cancelAttendance);

export default router;
