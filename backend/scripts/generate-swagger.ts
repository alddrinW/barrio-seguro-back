/**
 * Genera src/swagger/swagger.json a partir de las rutas reales de Express.
 * - Recorre cada router montado en src/routes/index.ts.
 * - Toma los esquemas Zod de validateRequest (body, query, params) y los convierte a JSON Schema.
 * - Toma los roles de authorizeRoles y marca seguridad Bearer o X-API-KEY.
 * Uso: npm run swagger:generate
 */
import { writeFileSync, readFileSync } from "fs";
import { join } from "path";
import { z } from "zod";
import { authenticateToken, requireVerifiedResident } from "../src/middlewares/auth.middleware.js";
import authRoutes from "../src/modules/auth/auth.routes.js";
import sectorsRoutes from "../src/modules/sectors/sectors.routes.js";
import usersRoutes from "../src/modules/users/users.routes.js";
import poisRoutes from "../src/modules/pois/pois.routes.js";
import eventsRoutes from "../src/modules/events/events.routes.js";
import vacantHousesRoutes from "../src/modules/vacant-houses/vacant-houses.routes.js";
import incidentsRoutes from "../src/modules/incidents/incidents.routes.js";
import emergenciesRoutes from "../src/modules/emergencies/emergencies.routes.js";
import interbarrialRoutes from "../src/modules/interbarrial/interbarrial.routes.js";
import careRoutes from "../src/modules/care/care.routes.js";
import communityRoutes from "../src/modules/community/community.routes.js";
import adminRoutes from "../src/modules/admin/admin.routes.js";
import analyticsRoutes from "../src/modules/analytics/analytics.routes.js";
import dashboardRoutes from "../src/modules/dashboard/dashboard.routes.js";
import externalRoutes from "../src/modules/external/external.routes.js";
import uploadsRoutes from "../src/modules/uploads/uploads.routes.js";
import invitationsRoutes from "../src/modules/invitations/invitations.routes.js";
import authorityRoutes from "../src/modules/authority/authority.routes.js";

const mounts: Array<[string, any, string]> = [
  ["/auth", authRoutes, "Cuenta y autenticacion"],
  ["/invitations", invitationsRoutes, "Cuenta y autenticacion"],
  ["/users", usersRoutes, "Usuarios, hogar y censo"],
  ["/sectors", sectorsRoutes, "Sectores e invitaciones"],
  ["/uploads", uploadsRoutes, "Archivos"],
  ["/incidents", incidentsRoutes, "Avisos ciudadanos"],
  ["/emergencies", emergenciesRoutes, "Emergencias"],
  ["/vacant-houses", vacantHousesRoutes, "Vivienda vacia"],
  ["/events", eventsRoutes, "Eventos"],
  ["/community", communityRoutes, "Comunidad"],
  ["/care", careRoutes, "Cuidado y contactos"],
  ["/pois", poisRoutes, "Puntos de interes"],
  ["/interbarrial", interbarrialRoutes, "Red interbarrial"],
  ["/analytics", analyticsRoutes, "Analitica"],
  ["/dashboard", dashboardRoutes, "Analitica"],
  ["/admin", adminRoutes, "Administracion"],
  ["/authority", authorityRoutes, "Portal de autoridades"],
  ["/v1/external", externalRoutes, "Integracion externa"]
];

const summaries: Record<string, string> = {
  "POST /auth/register": "Registro publico (queda PENDIENTE_VERIFICACION y con rol no privilegiado)",
  "POST /auth/login": "Iniciar sesion con correo y contraseña",
  "GET /auth/profile": "Perfil propio: cedula enmascarada, hogar, verificacion y consentimiento",
  "POST /auth/forgot-password": "Solicitar recuperacion de contraseña (respuesta generica)",
  "POST /auth/reset-password": "Restablecer contraseña con token de un solo uso",
  "PATCH /auth/password": "Cambiar contraseña (invalida sesiones y devuelve token nuevo)",
  "PUT /auth/change-password": "Cambiar contraseña (alias de compatibilidad)",
  "POST /invitations/validate": "Validar codigo de invitacion (VALIDA / INVALIDA / VENCIDA / AGOTADA)",
  "POST /users/register-resident": "Registro de vecino con invitacion, hogar y consentimiento",
  "PATCH /users/me": "Editar mis datos (direccion o sector vuelven a verificacion)",
  "GET /users/me/family": "Ver mi hogar y sus integrantes",
  "POST /users/me/family": "Agregar integrante a mi hogar",
  "GET /users": "Listar usuarios del sector con filtros y paginacion",
  "GET /users/pending-verifications": "Listar solicitudes pendientes de verificacion",
  "POST /users/census": "Registrar familia en el censo",
  "GET /users/sector/{sectorId}": "Listar vecinos de un sector (solo directiva)",
  "GET /users/census/summary/{sectorId}": "Resumen del censo del sector",
  "PATCH /users/{id}/verify": "Aprobar o rechazar verificacion de un vecino",
  "PATCH /users/{id}/role": "Cambiar rol dentro del sector (roles comunitarios)",
  "GET /sectors": "Listar sectores",
  "GET /sectors/{id}": "Detalle de sector",
  "GET /sectors/{id}/stats": "Estadisticas del sector",
  "POST /sectors": "Crear sector",
  "PUT /sectors/{id}": "Actualizar sector",
  "POST /sectors/{id}/transfer-presidency": "Traspasar presidencia (requiere contraseña actual)",
  "POST /sectors/{id}/invitations": "Generar codigo de invitacion del sector",
  "POST /uploads": "Subir foto, audio o video (campo multipart 'file')",
  "GET /uploads/{id}/content": "Descargar archivo con URL firmada temporal",
  "GET /uploads/{id}": "Metadatos del archivo y URL firmada",
  "GET /incidents/catalog": "Catalogo de categorias y urgencias",
  "GET /incidents/geojson": "Avisos del sector en GeoJSON",
  "GET /incidents/mine": "Mis avisos con filtros, totales y paginacion",
  "GET /incidents": "Listar avisos del sector (directiva y autoridades)",
  "GET /incidents/pending-validation": "Avisos pendientes de validacion",
  "GET /incidents/{id}": "Detalle de aviso (completo o limitado segun permiso)",
  "POST /incidents": "Emitir aviso (sector tomado del token)",
  "PATCH /incidents/{id}/validate": "Validar o descartar aviso",
  "PATCH /incidents/{id}/status": "Cambiar estado del aviso",
  "POST /incidents/{id}/updates": "Agregar actualizacion al aviso",
  "POST /incidents/{id}/derivations": "Derivar aviso a una autoridad",
  "GET /incidents/{id}/derivations": "Ver derivaciones del aviso",
  "POST /emergencies/panic-trigger": "Activar boton de panico",
  "GET /emergencies": "Listar emergencias recibidas con filtro de leidas",
  "GET /emergencies/active": "Emergencias activas del sector",
  "GET /emergencies/preferences": "Ver preferencias de notificacion",
  "PUT /emergencies/preferences": "Guardar preferencias de notificacion",
  "GET /emergencies/{id}": "Detalle de emergencia con historial y vecinos notificados",
  "POST /emergencies/{id}/confirm-read": "Confirmar lectura de emergencia",
  "GET /vacant-houses/mine": "Mis solicitudes de vivienda vacia",
  "POST /vacant-houses/inspections/{inspectionId}/notes": "Agregar aclaracion a una inspeccion",
  "GET /vacant-houses": "Listar viviendas vacias (segun rol y sector)",
  "POST /vacant-houses": "Registrar vivienda vacia (nace EN_REVISION)",
  "GET /vacant-houses/{id}": "Detalle de vivienda vacia segun nivel de acceso",
  "PATCH /vacant-houses/{id}": "Corregir solicitud de vivienda vacia (dueño)",
  "PATCH /vacant-houses/{id}/status": "Cambiar estado de la vigilancia",
  "PATCH /vacant-houses/{id}/assign": "Asignar responsable y periodo de vigilancia",
  "PATCH /vacant-houses/{id}/review": "Revisar solicitud: aprobar, rechazar o pedir correccion",
  "PUT /vacant-houses/{id}/access": "Otorgar acceso a una persona",
  "DELETE /vacant-houses/{id}/access/{userId}": "Retirar acceso a una persona",
  "POST /vacant-houses/{id}/inspections": "Registrar inspeccion (autoridad asignada)",
  "GET /vacant-houses/{id}/inspections": "Historial de inspecciones con aclaraciones",
  "GET /events/mine": "Mis eventos (organizados o con asistencia)",
  "GET /events": "Listar eventos con filtros y paginacion",
  "GET /events/{id}": "Detalle de evento con cupo disponible",
  "GET /events/{id}/attendees": "Lista de asistentes (organizador o directiva)",
  "POST /events": "Crear evento",
  "PATCH /events/{id}": "Editar evento",
  "PATCH /events/{id}/status": "Cambiar estado del evento",
  "POST /events/{id}/attend": "Confirmar asistencia (controla cupo)",
  "DELETE /events/{id}/attend": "Cancelar asistencia",
  "POST /community/groups": "Crear grupo comunitario",
  "GET /community/groups": "Listar grupos comunitarios",
  "GET /community/groups/{id}": "Detalle de grupo",
  "PATCH /community/groups/{id}": "Editar grupo",
  "POST /community/notices": "Publicar comunicado",
  "GET /community/notices": "Listar comunicados vigentes",
  "POST /community/polls": "Crear encuesta",
  "GET /community/polls": "Listar encuestas",
  "GET /community/polls/{id}": "Detalle de encuesta y si ya vote",
  "GET /community/polls/{id}/results": "Resultados agregados de encuesta",
  "POST /community/polls/{id}/vote": "Votar en encuesta",
  "PATCH /community/polls/{id}/status": "Cerrar o anular encuesta con motivo",
  "POST /community/infrastructure": "Proponer obra o mejora",
  "GET /community/infrastructure": "Listar propuestas de obra",
  "GET /community/infrastructure/mine": "Mis propuestas de obra",
  "GET /community/infrastructure/{id}": "Detalle de propuesta (firmantes solo para directiva)",
  "PATCH /community/infrastructure/{id}/status": "Marcar presentada al municipio u obra atendida",
  "POST /community/infrastructure/{id}/endorse": "Apoyar propuesta",
  "POST /community/infrastructure/{id}/generate-dossier": "Generar expediente (URL provisional)",
  "GET /care/useful-contacts": "Contactos utiles del sector",
  "GET /care/domestic-violence-directory": "Directorio de atencion a violencia",
  "GET /care/institutional-contacts": "Listar contactos institucionales",
  "POST /care/institutional-contacts": "Crear contacto institucional",
  "PATCH /care/institutional-contacts/{id}": "Editar o publicar contacto institucional",
  "POST /care/help-requests": "Pedir ayuda",
  "GET /care/help-requests": "Listar solicitudes de ayuda visibles para mi",
  "PATCH /care/help-requests/{id}": "Asignar, retirar acceso o cerrar solicitud de ayuda",
  "POST /care/vulnerable-persons": "Registrar persona vulnerable",
  "GET /care/vulnerable-persons": "Listar personas vulnerables del sector",
  "GET /care/vulnerable-persons/{id}": "Detalle de persona vulnerable",
  "POST /care/vulnerable-persons/{id}/contacts": "Agregar contacto de apoyo",
  "PATCH /care/vulnerable-persons/{id}/contacts/{contactId}": "Editar o aprobar contacto de apoyo",
  "DELETE /care/vulnerable-persons/{id}/contacts/{contactId}": "Retirar contacto de apoyo",
  "GET /analytics/hotspots": "Zonas de mayor concentracion de avisos",
  "GET /analytics/summary": "Resumen con totales y serie de 6 meses",
  "POST /analytics/reports/export": "Exportar reporte agregado (CSV real; PDF/Excel provisional)",
  "GET /admin/moderation-dashboard": "Panel de moderacion",
  "POST /admin/users/{id}/sanctions": "Sancionar usuario",
  "DELETE /admin/users/{id}/sanctions/{sanctionId}": "Levantar sancion",
  "GET /admin/audit-logs": "Bitacora de auditoria",
  "GET /admin/users": "Listar usuarios de todos los sectores",
  "PATCH /admin/users/{id}/role": "Cambiar cualquier rol (superadmin, con motivo)",
  "GET /admin/catalogs": "Listar catalogos",
  "POST /admin/catalogs": "Crear elemento de catalogo",
  "PATCH /admin/catalogs/{id}": "Editar elemento de catalogo",
  "GET /authority/incidents": "Casos derivados a mi autoridad",
  "POST /authority/incidents/{docket}/response": "Responder caso derivado",
  "GET /pois/{id}": "Detalle de punto de interes",
  "PUT /pois/{id}": "Actualizar punto de interes",
  "DELETE /pois/{id}": "Eliminar punto de interes",
  "PATCH /pois/{id}/verify": "Verificar punto de interes",
  "POST /interbarrial/links/request": "Solicitar vinculo con otro barrio",
  "GET /interbarrial/links/pending": "Vinculos pendientes",
  "PATCH /interbarrial/links/{id}/accept": "Aceptar vinculo",
  "PATCH /interbarrial/links/{id}/reject": "Rechazar vinculo",
  "POST /interbarrial/broadcast": "Difundir alerta a barrios vinculados",
  "POST /interbarrial/messages": "Enviar mensaje interbarrial",
  "GET /interbarrial/messages/{linkId}": "Mensajes de un vinculo",
  "GET /interbarrial/stats/consolidated": "Estadisticas consolidadas de la red",
  "GET /dashboard/global": "Panel global",
  "GET /dashboard/sector": "Panel del sector propio",
  "GET /v1/external/incidents": "Casos derivados (API key)",
  "POST /v1/external/incidents/{docket}/response": "Responder caso derivado (API key)"
};

function toOpenApiPath(p: string) {
  return p.replace(/:([A-Za-z0-9_]+)/g, "{$1}");
}

// Quita patrones regex largos (uuid, fecha) y maximos tecnicos que solo ensucian la documentacion
function stripNoise(node: any): any {
  if (Array.isArray(node)) return node.map(stripNoise);
  if (node && typeof node === "object") {
    const out: any = {};
    for (const [k, v] of Object.entries(node)) {
      if (k === "pattern" && (node.format === "uuid" || node.format === "date-time" || node.format === "email")) continue;
      if (k === "maximum" && v === Number.MAX_SAFE_INTEGER) continue;
      out[k] = stripNoise(v);
    }
    return out;
  }
  return node;
}

function jsonSchema(schema: any, io: "input" | "output" = "input") {
  try {
    const out: any = z.toJSONSchema(schema, { io, unrepresentable: "any" } as any);
    delete out.$schema;
    return stripNoise(out);
  } catch {
    return { type: "object" };
  }
}

const existing = JSON.parse(readFileSync(join(process.cwd(), "src/swagger/swagger.json"), "utf8"));
const paths: Record<string, any> = {};

for (const [base, router, tag] of mounts) {
  for (const layer of router.stack as any[]) {
    if (!layer.route) continue;
    const route = layer.route;
    const fullPath = toOpenApiPath(base + (route.path === "/" ? "" : route.path));
    const handlers = route.stack.map((s: any) => s.handle);
    const usesJwt = handlers.includes(authenticateToken);
    const usesApiKey = handlers.some((h: any) => /apikey/i.test(h.name || ""));
    const verified = handlers.includes(requireVerifiedResident);
    const roles: string[] = handlers.flatMap((h: any) => h.__roles || []);
    const schemas = handlers.find((h: any) => h.__schemas)?.__schemas || {};
    const isUpload = handlers.some((h: any) => /multer|singleFile/i.test(h.name || ""));

    for (const method of Object.keys(route.methods)) {
      const key = `${method.toUpperCase()} ${fullPath}`;
      const op: any = {
        tags: [tag],
        summary: summaries[key] || existing.paths?.[fullPath]?.[method]?.summary || key,
        responses: {} as Record<string, any>
      };
      const notes: string[] = [];
      if (roles.length) notes.push(`Roles: ${[...new Set(roles.filter((r) => r !== "SUPERADMIN"))].join(", ") || "SUPERADMIN"} (SUPERADMIN siempre permitido).`);
      if (verified) notes.push("Requiere vecino VERIFICADO.");
      if (usesJwt) notes.push("El usuario y su sector salen del token.");
      if (notes.length) op.description = notes.join(" ");
      if (usesJwt) op.security = [{ BearerAuth: [] }];
      if (usesApiKey) op.security = [{ ExternalApiKey: [] }];

      const parameters: any[] = [];
      const pathParams = [...fullPath.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
      const paramSchema = schemas.params ? jsonSchema(schemas.params) : null;
      for (const name of pathParams) {
        parameters.push({ name, in: "path", required: true, schema: paramSchema?.properties?.[name] || { type: "string" } });
      }
      if (schemas.query) {
        const q = jsonSchema(schemas.query);
        for (const [name, s] of Object.entries<any>(q.properties || {})) {
          parameters.push({ name, in: "query", required: (q.required || []).includes(name), schema: s });
        }
      }
      if (parameters.length) op.parameters = parameters;

      if (isUpload) {
        op.requestBody = {
          required: true,
          content: { "multipart/form-data": { schema: { type: "object", required: ["file"], properties: { file: { type: "string", format: "binary" } } } } }
        };
      } else if (schemas.body) {
        op.requestBody = { required: true, content: { "application/json": { schema: jsonSchema(schemas.body) } } };
      }

      const ok = method === "post" && !/\/(login|validate|forgot-password|reset-password|confirm-read|attend|response|export)$/.test(fullPath) ? "201" : "200";
      op.responses[ok] = { description: "Operacion exitosa", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiResponse" } } } };
      if (schemas.body || schemas.query || schemas.params || isUpload) op.responses["400"] = { description: "Datos invalidos" };
      if (usesJwt || usesApiKey) op.responses["401"] = { description: "Sin token o token invalido" };
      if (usesJwt) op.responses["403"] = { description: "Rol, sector o dueño no autorizado" };
      if (pathParams.length) op.responses["404"] = { description: "Recurso no encontrado" };
      if (["post", "put", "patch"].includes(method)) op.responses["409"] = { description: "Conflicto con el estado actual" };

      paths[fullPath] = paths[fullPath] || {};
      paths[fullPath][method] = op;
    }
  }
}

const doc = {
  ...existing,
  info: { ...existing.info, version: "2.0.0" },
  servers: [{ url: "/api", description: "Servidor actual" }, ...(existing.servers || [])],
  components: {
    ...existing.components,
    securitySchemes: {
      ...existing.components?.securitySchemes,
      ExternalApiKey: { type: "apiKey", in: "header", name: "X-API-KEY" }
    }
  },
  paths
};

writeFileSync(join(process.cwd(), "src/swagger/swagger.json"), JSON.stringify(doc, null, 2) + "\n");
console.log(`swagger.json generado con ${Object.keys(paths).length} rutas y ${Object.values(paths).reduce((n, p: any) => n + Object.keys(p).length, 0)} operaciones`);
process.exit(0);
