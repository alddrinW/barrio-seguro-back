import { Router } from "express";
import swaggerUi from "swagger-ui-express";
import { readFileSync, existsSync } from "fs";
import { join } from "path";
import authRoutes from "../modules/auth/auth.routes.js";
import sectorsRoutes from "../modules/sectors/sectors.routes.js";
import usersRoutes from "../modules/users/users.routes.js";
import poisRoutes from "../modules/pois/pois.routes.js";
import eventsRoutes from "../modules/events/events.routes.js";
import vacantHousesRoutes from "../modules/vacant-houses/vacant-houses.routes.js";
import incidentsRoutes from "../modules/incidents/incidents.routes.js";
import emergenciesRoutes from "../modules/emergencies/emergencies.routes.js";
import interbarrialRoutes from "../modules/interbarrial/interbarrial.routes.js";
import careRoutes from "../modules/care/care.routes.js";
import communityRoutes from "../modules/community/community.routes.js";
import adminRoutes from "../modules/admin/admin.routes.js";
import analyticsRoutes from "../modules/analytics/analytics.routes.js";
import dashboardRoutes from "../modules/dashboard/dashboard.routes.js";
import externalRoutes from "../modules/external/external.routes.js";
import uploadsRoutes from "../modules/uploads/uploads.routes.js";
import invitationsRoutes from "../modules/invitations/invitations.routes.js";
import authorityRoutes from "../modules/authority/authority.routes.js";

const router = Router();

// Carga resiliente de la especificacion OpenAPI 3.0 para desarrollo y contenedor
const swaggerCandidates = [
  join(process.cwd(), "src/swagger/swagger.json"),
  join(process.cwd(), "dist/swagger/swagger.json"),
  join(process.cwd(), "swagger.json")
];

let swaggerDocument: any = {};
for (const candPath of swaggerCandidates) {
  if (existsSync(candPath)) {
    try {
      swaggerDocument = JSON.parse(readFileSync(candPath, "utf8"));
      break;
    } catch {
      // Ignorar si hay error de formato puntual
    }
  }
}

// Documentacion interactiva Swagger UI
router.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Enrutamiento modular por dominios de negocio
router.use("/auth", authRoutes);
router.use("/sectors", sectorsRoutes);
router.use("/users", usersRoutes);
router.use("/pois", poisRoutes);
router.use("/events", eventsRoutes);
router.use("/vacant-houses", vacantHousesRoutes);
router.use("/incidents", incidentsRoutes);
router.use("/emergencies", emergenciesRoutes);
router.use("/interbarrial", interbarrialRoutes);
router.use("/care", careRoutes);
router.use("/community", communityRoutes);
router.use("/admin", adminRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/v1/external", externalRoutes);
router.use("/uploads", uploadsRoutes);
router.use("/invitations", invitationsRoutes);
router.use("/authority", authorityRoutes);

// Endpoint de verificacion de salud (Health check)
router.get("/health", (_req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    service: "Barrio Seguro Backend - Sistema de Reportes Interbarrial",
    version: "1.0.0"
  });
});

export default router;
