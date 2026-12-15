import request from "supertest";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";
import app from "../src/app.js";
import { prisma } from "../src/config/database.js";
import { ENV } from "../src/config/env.js";

/**
 * Suite V2 (wireframes web): por cada endpoint nuevo o ajustado se prueba
 * caso correcto, sin token (401), rol incorrecto (403), recurso ajeno (403/404) y datos invalidos (400).
 * Corre contra PostgreSQL real, despues de la suite original de 15 fases.
 */

let passed = 0;
const created = {
  userIds: [] as string[],
  uploadIds: [] as string[],
  incidentIds: [] as string[],
  emergencyIds: [] as string[],
  vacantIds: [] as string[],
  eventIds: [] as string[],
  pollIds: [] as string[],
  infraIds: [] as string[],
  helpIds: [] as string[],
  vulnerableIds: [] as string[],
  institutionalIds: [] as string[],
  catalogIds: [] as string[],
  invitationIds: [] as string[],
  groupIds: [] as string[]
};

function expect(label: string, res: request.Response, status: number | number[], extra?: (body: any) => boolean | string) {
  const statuses = Array.isArray(status) ? status : [status];
  if (!statuses.includes(res.status)) {
    throw new Error(`${label}: se esperaba HTTP ${statuses.join("/")}, recibido ${res.status} ${JSON.stringify(res.body).slice(0, 600)}`);
  }
  if (extra) {
    const r = extra(res.body);
    if (r !== true) throw new Error(`${label}: verificacion fallida ${typeof r === "string" ? r : ""} ${JSON.stringify(res.body).slice(0, 600)}`);
  }
  passed++;
  console.log(`  ✓ HTTP ${res.status}: ${label}`);
}

const auth = (t: string) => ({ Authorization: `Bearer ${t}` });
const PNG = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082",
  "hex"
);

async function login(email: string, password = "Password123!") {
  const res = await request(app).post("/api/auth/login").send({ email, password });
  if (res.status !== 200) throw new Error(`Login fallido para ${email}: ${JSON.stringify(res.body)}`);
  return { token: res.body.data.token as string, id: res.body.data.user.id as string, sectorId: res.body.data.user.sector.id as string };
}

async function upload(token: string, buf = PNG, mime = "image/png", name = "foto.png") {
  return request(app).post("/api/uploads").set(auth(token)).attach("file", buf, { filename: name, contentType: mime });
}

async function run() {
  console.log("==================================================================");
  console.log("SUITE V2: ENDPOINTS PARA WIREFRAMES WEB (POSTGRESQL REAL)");
  console.log("==================================================================");

  await prisma.rateLimitHit.deleteMany();
  await prisma.user.updateMany({ where: { email: "directiva.floresta@barrioseguro.ec" }, data: { role: "DIRECTIVA" } });
  await prisma.user.updateMany({ where: { email: "admin.floresta@barrioseguro.ec" }, data: { role: "ADMIN_SECTOR" } });

  const superadmin = await login("superadmin@barrioseguro.ec");
  const admin = await login("admin.floresta@barrioseguro.ec");
  const adminBV = await login("admin.bellavista@barrioseguro.ec");
  const directiva = await login("directiva.floresta@barrioseguro.ec");
  const elena = await login("residente.floresta@barrioseguro.ec");
  const carlos = await login("carlos.mendoza@barrioseguro.ec");
  const police = await login("policia.comunitaria@barrioseguro.ec");
  const unverified = await login("solicitante.nuevo@barrioseguro.ec");
  const floresta = admin.sectorId;
  const bellavista = adminBV.sectorId;

  // Usuario temporal para flujos de contraseña y perfil
  const tempEmail = "v2.temporal@barrioseguro.ec";
  await prisma.user.deleteMany({ where: { OR: [{ email: tempEmail }, { nationalId: "1700999001" }] } });
  const tempUser = await prisma.user.create({
    data: {
      sectorId: floresta, nationalId: "1700999001", email: tempEmail, passwordHash: await bcrypt.hash("Password123!", 10),
      firstName: "Temporal", lastName: "Pruebas", phone: "+593990000001", address: "Calle de Pruebas 123",
      familyUnitCode: "FAM-V2-TEMP", role: "RESIDENTE", verificationStatus: "VERIFICADO"
    }
  });
  created.userIds.push(tempUser.id);

  // ================================================================
  console.log("\n[FASE 16] Uploads privados con URL firmada");
  expect("POST /uploads sin token", await request(app).post("/api/uploads"), 401);
  expect("POST /uploads usuario sin verificar", await upload(unverified.token), 403);
  expect("POST /uploads sin archivo", await request(app).post("/api/uploads").set(auth(elena.token)), 400);
  expect("POST /uploads tipo no permitido", await upload(elena.token, Buffer.from("hola"), "text/plain", "a.txt"), 400);
  expect("POST /uploads contenido no coincide con el tipo", await upload(elena.token, Buffer.from("no-es-png-de-verdad"), "image/png"), 400);
  const upElena = await upload(elena.token);
  expect("POST /uploads foto valida", upElena, 201, (b) => b.data.url.includes("/api/uploads/") && b.data.signedUrl.includes("sig="));
  created.uploadIds.push(upElena.body.data.id);
  const upCarlos = await upload(carlos.token);
  created.uploadIds.push(upCarlos.body.data.id);
  expect("GET /uploads/:id dueño", await request(app).get(`/api/uploads/${upElena.body.data.id}`).set(auth(elena.token)), 200);
  expect("GET /uploads/:id vecino ajeno", await request(app).get(`/api/uploads/${upElena.body.data.id}`).set(auth(carlos.token)), 403);
  expect("GET /uploads/:id otro sector", await request(app).get(`/api/uploads/${upElena.body.data.id}`).set(auth(adminBV.token)), 403);
  expect("GET /uploads/:id id invalido", await request(app).get(`/api/uploads/no-uuid`).set(auth(elena.token)), 400);
  const signedPath = new URL(upElena.body.data.signedUrl).pathname + new URL(upElena.body.data.signedUrl).search;
  expect("GET contenido con URL firmada", await request(app).get(signedPath), 200, (b) => Buffer.isBuffer(b) || true);
  expect("GET contenido con firma alterada", await request(app).get(signedPath.replace(/sig=[0-9a-f]{4}/, "sig=0000")), 403);

  // ================================================================
  console.log("\n[FASE 17] Avisos: catalogo, mis avisos y detalle con privacidad");
  expect("GET /incidents/catalog", await request(app).get("/api/incidents/catalog").set(auth(elena.token)), 200,
    (b) => b.data.categories.length === 6 && b.data.severities.map((s: any) => s.code).join() === "BAJA,MEDIA,ALTA,CRITICA");
  const incBase = {
    category: "SEGURIDAD", severity: "ALTA", title: "Persona sospechosa revisando autos",
    description: "Se observa a una persona revisando puertas de vehiculos estacionados.",
    latitude: -3.97112, longitude: -79.20456, addressReference: "Parque de Jipiro"
  };
  expect("POST /incidents sin token", await request(app).post("/api/incidents").send(incBase), 401);
  expect("POST /incidents sector ajeno en body", await request(app).post("/api/incidents").set(auth(elena.token)).send({ ...incBase, sectorId: bellavista }), 403);
  const { latitude: _lat, ...noLat } = incBase;
  expect("POST /incidents sin latitude", await request(app).post("/api/incidents").set(auth(elena.token)).send(noLat), 400);
  expect("POST /incidents con archivo de otro usuario", await request(app).post("/api/incidents").set(auth(elena.token)).send({ ...incBase, evidenceUrls: [upCarlos.body.data.url] }), 403);
  const inc = await request(app).post("/api/incidents").set(auth(elena.token)).send({ ...incBase, evidenceUrls: [upElena.body.data.url] });
  expect("POST /incidents con evidencia propia (sector del token)", inc, 201, (b) => b.data.sectorId === floresta);
  created.incidentIds.push(inc.body.data.id);
  expect("GET /incidents/mine", await request(app).get("/api/incidents/mine?status=EMITIDA&search=sospechosa&limit=5").set(auth(elena.token)), 200,
    (b) => b.data.items.some((i: any) => i.id === inc.body.data.id) && typeof b.data.totals.open === "number" && b.meta.limit === 5);
  expect("GET /incidents/mine sin token", await request(app).get("/api/incidents/mine"), 401);
  expect("GET /incidents/mine fecha invalida", await request(app).get("/api/incidents/mine?from=ayer").set(auth(elena.token)), 400);
  expect("GET /incidents/mine no incluye avisos ajenos", await request(app).get("/api/incidents/mine").set(auth(carlos.token)), 200,
    (b) => !b.data.items.some((i: any) => i.id === inc.body.data.id));
  expect("GET /incidents/:id dueño ve ubicacion exacta y evidencias firmadas", await request(app).get(`/api/incidents/${inc.body.data.id}`).set(auth(elena.token)), 200,
    (b) => b.data.accessLevel === "COMPLETO" && b.data.latitude === incBase.latitude && !!b.data.evidence[0].signedUrl && Array.isArray(b.data.history));
  expect("GET /incidents/:id vecino ve ubicacion aproximada sin archivos", await request(app).get(`/api/incidents/${inc.body.data.id}`).set(auth(carlos.token)), 200,
    (b) => b.data.accessLevel === "LIMITADO" && b.data.evidenceUrls.length === 0 && b.data.latitude !== incBase.latitude && b.data.reportedBy.phone === null);
  expect("GET /incidents/:id directiva ve completo", await request(app).get(`/api/incidents/${inc.body.data.id}`).set(auth(directiva.token)), 200, (b) => b.data.accessLevel === "COMPLETO");
  expect("GET /incidents/:id otro sector", await request(app).get(`/api/incidents/${inc.body.data.id}`).set(auth(adminBV.token)), 403);
  expect("GET /incidents/:id id invalido", await request(app).get(`/api/incidents/abc`).set(auth(elena.token)), 400);
  expect("PATCH /incidents/:id/status presidente de otro sector", await request(app).patch(`/api/incidents/${inc.body.data.id}/status`).set(auth(adminBV.token)).send({ status: "EN_REVISION", comment: "Intento ajeno" }), 403);

  // ================================================================
  console.log("\n[FASE 18] Emergencias: listado, no leidas y detalle");
  const panic = await request(app).post("/api/emergencies/panic-trigger").set(auth(elena.token)).send({ latitude: -3.971, longitude: -79.204, emergencyType: "SOS_GENERAL" });
  expect("POST panic-trigger guarda destinatarios", panic, 201, (b) => b.data.notifiedNeighborsCount >= 1);
  const emgId = panic.body.data.emergencyId;
  created.emergencyIds.push(emgId);
  expect("GET /emergencies sin token", await request(app).get("/api/emergencies"), 401);
  expect("GET /emergencies filtro read invalido", await request(app).get("/api/emergencies?read=quizas").set(auth(carlos.token)), 400);
  expect("GET /emergencies?read=false vecino notificado", await request(app).get("/api/emergencies?read=false").set(auth(carlos.token)), 200,
    (b) => b.data.unreadCount >= 1 && b.data.items.some((e: any) => e.id === emgId && e.isRead === false));
  expect("GET /emergencies otro sector no la ve", await request(app).get("/api/emergencies").set(auth(adminBV.token)), 200, (b) => !b.data.items.some((e: any) => e.id === emgId));
  expect("GET /emergencies/:id destinatario", await request(app).get(`/api/emergencies/${emgId}`).set(auth(carlos.token)), 200,
    (b) => typeof b.data.escalationSecondsRemaining === "number" && b.data.history.length >= 1);
  expect("GET /emergencies/:id dueño ve vecinos notificados", await request(app).get(`/api/emergencies/${emgId}`).set(auth(elena.token)), 200,
    (b) => b.data.notifiedNeighbors.some((n: any) => n.id === carlos.id));
  expect("GET /emergencies/:id otro sector", await request(app).get(`/api/emergencies/${emgId}`).set(auth(adminBV.token)), 403);
  expect("GET /emergencies/:id id invalido", await request(app).get(`/api/emergencies/xyz`).set(auth(carlos.token)), 400);
  expect("POST confirm-read", await request(app).post(`/api/emergencies/${emgId}/confirm-read`).set(auth(carlos.token)), 200);
  expect("GET /emergencies?read=true", await request(app).get("/api/emergencies?read=true").set(auth(carlos.token)), 200,
    (b) => b.data.items.some((e: any) => e.id === emgId && e.isRead === true));
  expect("PUT preferences urgencia invalida", await request(app).put("/api/emergencies/preferences").set(auth(elena.token)).send({ minUrgency: "URGENTE" }), 400);
  expect("PUT preferences nuevas opciones", await request(app).put("/api/emergencies/preferences").set(auth(elena.token))
    .send({ ownNoticesEnabled: false, barrioNoticesEnabled: true, linkedBarriosEnabled: true, minUrgency: "ALTA" }), 200,
    (b) => b.data.minUrgency === "ALTA" && b.data.linkedBarriosEnabled === true);

  // ================================================================
  console.log("\n[FASE 19] Vivienda vacia: revision, asignacion, accesos e inspecciones");
  const vhBase = {
    houseName: "Casa Proaño", propertyAddress: "Av. Salvador Bustamante Celi y Jipiro", latitude: -3.9705, longitude: -79.2031,
    departureDate: "2026-12-20T08:00:00.000Z", returnDate: "2027-01-05T20:00:00.000Z",
    trustedPhones: ["0991234567"], accessPersons: [{ userId: carlos.id, relationship: "Vecino" }], emergencyContactPhone: "0987654321"
  };
  expect("POST /vacant-houses sin token", await request(app).post("/api/vacant-houses").send(vhBase), 401);
  expect("POST /vacant-houses retorno antes de salida", await request(app).post("/api/vacant-houses").set(auth(elena.token)).send({ ...vhBase, returnDate: "2026-12-01T00:00:00.000Z" }), 400);
  expect("POST /vacant-houses persona con acceso de otro sector", await request(app).post("/api/vacant-houses").set(auth(elena.token)).send({ ...vhBase, accessPersons: [{ userId: adminBV.id }] }), 400);
  const vh = await request(app).post("/api/vacant-houses").set(auth(elena.token)).send(vhBase);
  expect("POST /vacant-houses nace EN_REVISION con telefonos normalizados", vh, 201,
    (b) => b.data.status === "EN_REVISION" && b.data.trustedPhones[0] === "+593991234567" && b.data.accessGrants.length === 1);
  const vhId = vh.body.data.id;
  created.vacantIds.push(vhId);
  expect("GET /vacant-houses/mine", await request(app).get("/api/vacant-houses/mine").set(auth(elena.token)), 200, (b) => b.data.some((h: any) => h.id === vhId));
  expect("GET /vacant-houses/mine sin token", await request(app).get("/api/vacant-houses/mine"), 401);
  expect("GET /vacant-houses directiva", await request(app).get(`/api/vacant-houses?status=EN_REVISION`).set(auth(directiva.token)), 200, (b) => b.data.some((h: any) => h.id === vhId));
  expect("GET /vacant-houses autoridad solo asignadas", await request(app).get("/api/vacant-houses").set(auth(police.token)), 200, (b) => !b.data.some((h: any) => h.id === vhId));
  expect("GET /vacant-houses sector ajeno por query", await request(app).get(`/api/vacant-houses?sectorId=${bellavista}`).set(auth(directiva.token)), 403);
  expect("GET /vacant-houses/:id persona con acceso", await request(app).get(`/api/vacant-houses/${vhId}`).set(auth(carlos.token)), 200, (b) => b.data.accessLevel === "ACCESS" && !b.data.inspectionLogs);
  expect("GET /vacant-houses/:id otro sector", await request(app).get(`/api/vacant-houses/${vhId}`).set(auth(adminBV.token)), 403);
  expect("PATCH review rol incorrecto", await request(app).patch(`/api/vacant-houses/${vhId}/review`).set(auth(elena.token)).send({ decision: "REJECT", reason: "Datos incompletos del domicilio" }), 403);
  expect("PATCH review sin motivo", await request(app).patch(`/api/vacant-houses/${vhId}/review`).set(auth(directiva.token)).send({ decision: "REJECT" }), 400);
  expect("PATCH review otro sector", await request(app).patch(`/api/vacant-houses/${vhId}/review`).set(auth(adminBV.token)).send({ decision: "REJECT", reason: "Intento desde otro barrio" }), 403);
  expect("PATCH review REQUEST_CORRECTION", await request(app).patch(`/api/vacant-houses/${vhId}/review`).set(auth(directiva.token)).send({ decision: "REQUEST_CORRECTION", reason: "Falta referencia de la casa" }), 200,
    (b) => b.data.status === "SIN_VIGILANCIA" && b.data.reviewReason === "Falta referencia de la casa");
  expect("PATCH /vacant-houses/:id correccion por el dueño", await request(app).patch(`/api/vacant-houses/${vhId}`).set(auth(elena.token)).send({ specialInstructions: "Casa esquinera portón verde" }), 200, (b) => b.data.status === "EN_REVISION");
  const assignBody = { assignedToUserId: police.id, watchFrom: "2026-12-20T08:00:00.000Z", watchUntil: "2027-01-05T20:00:00.000Z", frequency: "DIARIA", priority: "ALTA", note: "Rondas nocturnas" };
  expect("PATCH assign sin token", await request(app).patch(`/api/vacant-houses/${vhId}/assign`).send(assignBody), 401);
  expect("PATCH assign otro sector", await request(app).patch(`/api/vacant-houses/${vhId}/assign`).set(auth(adminBV.token)).send(assignBody), 403);
  expect("PATCH assign responsable no autorizado", await request(app).patch(`/api/vacant-houses/${vhId}/assign`).set(auth(directiva.token)).send({ ...assignBody, assignedToUserId: carlos.id }), 400);
  expect("PATCH assign hasta antes de desde", await request(app).patch(`/api/vacant-houses/${vhId}/assign`).set(auth(directiva.token)).send({ ...assignBody, watchUntil: "2026-12-01T00:00:00.000Z" }), 400);
  expect("PATCH assign", await request(app).patch(`/api/vacant-houses/${vhId}/assign`).set(auth(directiva.token)).send(assignBody), 200, (b) => b.data.status === "VIGILANCIA_ACTIVA" && b.data.assignedToId === police.id);
  expect("GET /vacant-houses autoridad ve la asignada", await request(app).get("/api/vacant-houses").set(auth(police.token)), 200, (b) => b.data.some((h: any) => h.id === vhId));

  const upPolice = await upload(police.token);
  created.uploadIds.push(upPolice.body.data.id);
  const inspBody = {
    statusFound: "SIN_NOVEDAD", notes: "Puertas y ventanas aseguradas, luces encendidas", visitedAt: new Date(Date.now() - 3600_000).toISOString(),
    checkedItems: ["PUERTAS", "VENTANAS", "ILUMINACION"], nextReviewAt: new Date(Date.now() + 86400_000).toISOString(), photoUrl: upPolice.body.data.url
  };
  expect("POST inspection rol incorrecto (vecino)", await request(app).post(`/api/vacant-houses/${vhId}/inspections`).set(auth(elena.token)).send(inspBody), 403);
  expect("POST inspection siguiente revision antes de la visita", await request(app).post(`/api/vacant-houses/${vhId}/inspections`).set(auth(police.token)).send({ ...inspBody, nextReviewAt: "2020-01-01T00:00:00.000Z" }), 400);
  const insp = await request(app).post(`/api/vacant-houses/${vhId}/inspections`).set(auth(police.token)).send(inspBody);
  expect("POST inspection con fecha, items, proxima revision y foto", insp, 201, (b) => b.data.checkedItems.length === 3 && b.data.photoUrl === upPolice.body.data.url);
  const vh2 = await request(app).post("/api/vacant-houses").set(auth(elena.token)).send({ ...vhBase, accessPersons: [] , trustedNeighborName: "Carlos Mendoza"});
  created.vacantIds.push(vh2.body.data.id);
  expect("POST inspection en vivienda no asignada a la autoridad", await request(app).post(`/api/vacant-houses/${vh2.body.data.id}/inspections`).set(auth(police.token)).send(inspBody), 403);
  const inspId = insp.body.data.id;
  expect("POST nota de aclaracion sin token", await request(app).post(`/api/vacant-houses/inspections/${inspId}/notes`).send({ note: "Aclaracion" }), 401);
  expect("POST nota de aclaracion muy corta", await request(app).post(`/api/vacant-houses/inspections/${inspId}/notes`).set(auth(police.token)).send({ note: "ok" }), 400);
  expect("POST nota de aclaracion por persona solo con acceso", await request(app).post(`/api/vacant-houses/inspections/${inspId}/notes`).set(auth(carlos.token)).send({ note: "Quiero aclarar algo" }), 403);
  expect("POST nota de aclaracion por el inspector", await request(app).post(`/api/vacant-houses/inspections/${inspId}/notes`).set(auth(police.token)).send({ note: "La luz del patio estaba apagada, no la del frente" }), 201);
  expect("La inspeccion original no cambia", await request(app).get(`/api/vacant-houses/${vhId}/inspections`).set(auth(elena.token)), 200,
    (b) => b.data[0].notes === inspBody.notes && b.data[0].clarifications.length === 1);
  expect("PUT access por quien no es dueño", await request(app).put(`/api/vacant-houses/${vhId}/access`).set(auth(carlos.token)).send({ userId: directiva.id }), 403);
  expect("PUT access datos invalidos", await request(app).put(`/api/vacant-houses/${vhId}/access`).set(auth(elena.token)).send({ fullName: "Sin telefono" }), 400);
  expect("PUT access otorga permiso", await request(app).put(`/api/vacant-houses/${vhId}/access`).set(auth(elena.token)).send({ userId: directiva.id, relationship: "Directiva" }), 201);
  expect("DELETE access sin token", await request(app).delete(`/api/vacant-houses/${vhId}/access/${carlos.id}`), 401);
  expect("DELETE access otro sector", await request(app).delete(`/api/vacant-houses/${vhId}/access/${carlos.id}`).set(auth(adminBV.token)), 403);
  expect("DELETE access retira permiso", await request(app).delete(`/api/vacant-houses/${vhId}/access/${carlos.id}`).set(auth(elena.token)), 200, (b) => !!b.data.revokedAt);
  expect("DELETE access inexistente", await request(app).delete(`/api/vacant-houses/${vhId}/access/${carlos.id}`).set(auth(elena.token)), 404);
  expect("GET /vacant-houses/:id tras retirar permiso", await request(app).get(`/api/vacant-houses/${vhId}`).set(auth(carlos.token)), 403);
  expect("PATCH status dueño solo puede finalizar", await request(app).patch(`/api/vacant-houses/${vhId}/status`).set(auth(elena.token)).send({ status: "VIGILANCIA_ACTIVA" }), 403);
  expect("PATCH status estado legado rechazado", await request(app).patch(`/api/vacant-houses/${vhId}/status`).set(auth(elena.token)).send({ status: "REGISTRADA" }), 400);
  expect("PATCH status dueño finaliza", await request(app).patch(`/api/vacant-houses/${vhId}/status`).set(auth(elena.token)).send({ status: "FINALIZADA" }), 200);

  // ================================================================
  console.log("\n[FASE 20] Eventos: CRUD, cupo, asistentes y visibilidad");
  const evBase = {
    title: "Minga de limpieza del parque", eventType: "MINGA_COMUNITARIA",
    description: "Jornada comunitaria para limpiar el parque lineal de Jipiro con apoyo municipal.",
    startDate: "2027-01-10T14:00:00.000Z", endDate: "2027-01-10T18:00:00.000Z", address: "Parque lineal Jipiro",
    latitude: -3.97, longitude: -79.2, capacity: 1, organizerName: "Comision de ambiente", visibility: "PUBLICO"
  };
  expect("POST /events sin token", await request(app).post("/api/events").send(evBase), 401);
  expect("POST /events rol incorrecto", await request(app).post("/api/events").set(auth(elena.token)).send(evBase), 403);
  expect("POST /events descripcion corta", await request(app).post("/api/events").set(auth(directiva.token)).send({ ...evBase, description: "Muy corta" }), 400);
  expect("POST /events fin igual al inicio", await request(app).post("/api/events").set(auth(directiva.token)).send({ ...evBase, endDate: evBase.startDate }), 400);
  expect("POST /events sector ajeno", await request(app).post("/api/events").set(auth(directiva.token)).send({ ...evBase, sectorId: bellavista }), 403);
  const ev = await request(app).post("/api/events").set(auth(directiva.token)).send(evBase);
  expect("POST /events", ev, 201, (b) => b.data.capacity === 1 && b.data.sectorId === floresta && b.data.availableSpots === 1);
  const evId = ev.body.data.id;
  created.eventIds.push(evId);
  expect("GET /events paginado", await request(app).get(`/api/events?limit=50&search=Minga`).set(auth(elena.token)), 200, (b) => b.data.some((e: any) => e.id === evId) && b.meta.limit === 50);
  expect("GET /events filtro invalido", await request(app).get(`/api/events?status=ABIERTO`).set(auth(elena.token)), 400);
  expect("GET /events/:id sin lista de asistentes", await request(app).get(`/api/events/${evId}`).set(auth(elena.token)), 200, (b) => b.data.attendances === undefined);
  expect("POST attend", await request(app).post(`/api/events/${evId}/attend`).set(auth(carlos.token)), 200);
  expect("POST attend sin cupo", await request(app).post(`/api/events/${evId}/attend`).set(auth(elena.token)), 409);
  expect("GET /events/mine", await request(app).get(`/api/events/mine?role=attendee`).set(auth(carlos.token)), 200, (b) => b.data.some((e: any) => e.id === evId && e.isAttending));
  expect("GET /events/mine sin token", await request(app).get(`/api/events/mine`), 401);
  expect("GET attendees por vecino", await request(app).get(`/api/events/${evId}/attendees`).set(auth(carlos.token)), 403);
  expect("GET attendees por organizador", await request(app).get(`/api/events/${evId}/attendees`).set(auth(directiva.token)), 200, (b) => b.data.items.length === 1);
  expect("PATCH /events/:id otro sector", await request(app).patch(`/api/events/${evId}`).set(auth(adminBV.token)).send({ capacity: 10 }), 403);
  expect("PATCH /events/:id cupo invalido", await request(app).patch(`/api/events/${evId}`).set(auth(directiva.token)).send({ capacity: 0 }), 400);
  expect("PATCH /events/:id campo no editable", await request(app).patch(`/api/events/${evId}`).set(auth(directiva.token)).send({ attendeesCount: 99 }), 400);
  expect("PATCH /events/:id", await request(app).patch(`/api/events/${evId}`).set(auth(directiva.token)).send({ capacity: 2, visibility: "SOLO_BARRIO" }), 200,
    (b) => b.data.capacity === 2 && b.data.isPublic === false);
  expect("GET /events/:id evento solo barrio desde otro sector", await request(app).get(`/api/events/${evId}`).set(auth(adminBV.token)), 403);
  expect("DELETE attend", await request(app).delete(`/api/events/${evId}/attend`).set(auth(carlos.token)), 200);
  expect("DELETE attend sin confirmacion previa", await request(app).delete(`/api/events/${evId}/attend`).set(auth(carlos.token)), 404);
  expect("PATCH status vecino", await request(app).patch(`/api/events/${evId}/status`).set(auth(elena.token)).send({ status: "CANCELADO" }), 403);
  expect("PATCH status invalido", await request(app).patch(`/api/events/${evId}/status`).set(auth(directiva.token)).send({ status: "SUSPENDIDO" }), 400);
  expect("PATCH status CANCELADO", await request(app).patch(`/api/events/${evId}/status`).set(auth(directiva.token)).send({ status: "CANCELADO", reason: "Lluvia" }), 200);
  expect("PATCH status transicion no permitida", await request(app).patch(`/api/events/${evId}/status`).set(auth(directiva.token)).send({ status: "EN_CURSO" }), 409);

  // ================================================================
  console.log("\n[FASE 21] Cuenta: recuperacion, cambio de contraseña, perfil, hogar e invitaciones");
  expect("POST forgot-password correo existente", await request(app).post("/api/auth/forgot-password").send({ email: tempEmail }), 200);
  const msgUnknown = await request(app).post("/api/auth/forgot-password").send({ email: "no.existe@barrioseguro.ec" });
  expect("POST forgot-password correo inexistente (misma respuesta)", msgUnknown, 200, (b) => b.message.startsWith("Si el correo"));
  expect("POST forgot-password correo invalido", await request(app).post("/api/auth/forgot-password").send({ email: "no-es-correo" }), 400);
  const stored = await prisma.passwordResetToken.findFirst({ where: { userId: tempUser.id }, orderBy: { createdAt: "desc" } });
  if (!stored || stored.tokenHash.length !== 64) throw new Error("El token de recuperacion debe guardarse como hash SHA-256");
  passed++;
  console.log("  ✓ Token de recuperacion guardado como hash (no en texto plano)");

  const tempLogin = await login(tempEmail);
  const raw = crypto.randomBytes(32).toString("base64url");
  await prisma.passwordResetToken.updateMany({ where: { userId: tempUser.id, usedAt: null }, data: { usedAt: new Date() } });
  await prisma.passwordResetToken.create({
    data: { userId: tempUser.id, tokenHash: crypto.createHash("sha256").update(raw).digest("hex"), expiresAt: new Date(Date.now() + 600_000) }
  });
  expect("POST reset-password token mal formado", await request(app).post("/api/auth/reset-password").send({ token: "abc", newPassword: "NuevaClave123" }), 400);
  expect("POST reset-password contraseña debil", await request(app).post("/api/auth/reset-password").send({ token: raw, newPassword: "debil" }), 400);
  expect("POST reset-password token inexistente", await request(app).post("/api/auth/reset-password").send({ token: crypto.randomBytes(32).toString("base64url"), newPassword: "NuevaClave123" }), 400);
  expect("POST reset-password", await request(app).post("/api/auth/reset-password").send({ token: raw, newPassword: "NuevaClave123" }), 200);
  expect("POST reset-password token de un solo uso", await request(app).post("/api/auth/reset-password").send({ token: raw, newPassword: "OtraClave456" }), 400);
  expect("Sesion previa invalidada tras restablecer", await request(app).get("/api/auth/profile").set(auth(tempLogin.token)), 401);
  const tempLogin2 = await login(tempEmail, "NuevaClave123");

  expect("PATCH /auth/password sin token", await request(app).patch("/api/auth/password").send({ currentPassword: "x", newPassword: "ClaveNueva789" }), 401);
  expect("PATCH /auth/password contraseña actual incorrecta", await request(app).patch("/api/auth/password").set(auth(tempLogin2.token)).send({ currentPassword: "Incorrecta1", newPassword: "ClaveNueva789" }), 400);
  const changed = await request(app).patch("/api/auth/password").set(auth(tempLogin2.token)).send({ currentPassword: "NuevaClave123", newPassword: "ClaveNueva789" });
  expect("PATCH /auth/password devuelve token nuevo", changed, 200, (b) => typeof b.data.token === "string");
  expect("Token anterior invalidado", await request(app).get("/api/auth/profile").set(auth(tempLogin2.token)), 401);
  const tempToken = changed.body.data.token as string;

  expect("GET /auth/profile ampliado", await request(app).get("/api/auth/profile").set(auth(tempToken)), 200,
    (b) => b.data.nationalIdMasked === "******9001" && !!b.data.household && b.data.verification.status === "VERIFICADO" && b.data.passwordHash === undefined && b.data.tokenVersion === undefined);
  expect("PATCH /users/me sin token", await request(app).patch("/api/users/me").send({ firstName: "Otro" }), 401);
  expect("PATCH /users/me cedula no editable", await request(app).patch("/api/users/me").set(auth(tempToken)).send({ nationalId: "1111111111" }), 400);
  expect("PATCH /users/me rol no editable", await request(app).patch("/api/users/me").set(auth(tempToken)).send({ role: "SUPERADMIN" }), 400);
  expect("PATCH /users/me telefono invalido", await request(app).patch("/api/users/me").set(auth(tempToken)).send({ phone: "12345" }), 400);
  expect("PATCH /users/me nombre y telefono", await request(app).patch("/api/users/me").set(auth(tempToken)).send({ firstName: "Temporalito", phone: "0991112233" }), 200,
    (b) => b.data.requiresVerification === false && b.data.user.phone === "+593991112233");
  expect("PATCH /users/me cambio de direccion vuelve a verificacion", await request(app).patch("/api/users/me").set(auth(tempToken)).send({ address: "Nueva direccion 456 y Jipiro" }), 200,
    (b) => b.data.requiresVerification === true && b.data.user.verificationStatus === "PENDIENTE_VERIFICACION");
  expect("GET /users/me/family", await request(app).get("/api/users/me/family").set(auth(tempToken)), 200, (b) => b.data.familyUnitCode === "FAM-V2-TEMP");
  expect("POST /users/me/family parentesco invalido", await request(app).post("/api/users/me/family").set(auth(tempToken)).send({ fullName: "Hijo Pruebas", relation: "PRIMO_LEJANO" }), 400);
  expect("POST /users/me/family sin token", await request(app).post("/api/users/me/family").send({ fullName: "Hijo Pruebas", relation: "HIJO_A" }), 401);
  expect("POST /users/me/family", await request(app).post("/api/users/me/family").set(auth(tempToken)).send({ fullName: "Hijo Pruebas", relation: "HIJO_A", birthYear: 2015, nationalId: "1100223344" }), 201,
    (b) => b.data.nationalId === "******3344");
  expect("GET /users/me/family incluye integrante", await request(app).get("/api/users/me/family").set(auth(tempToken)), 200, (b) => b.data.members.length === 1);

  const inv = await request(app).post(`/api/sectors/${floresta}/invitations`).set(auth(admin.token)).send({ maxUses: 1, expiresInDays: 7 });
  created.invitationIds.push(inv.body.data.invitationId);
  expect("POST invitations de otro sector", await request(app).post(`/api/sectors/${floresta}/invitations`).set(auth(adminBV.token)).send({ maxUses: 1 }), 403);
  expect("POST /invitations/validate valida", await request(app).post("/api/invitations/validate").send({ code: inv.body.data.code }), 200, (b) => b.data.reason === "VALIDA" && b.data.remainingUses === 1);
  expect("POST /invitations/validate invalida", await request(app).post("/api/invitations/validate").send({ code: "INV-NO-EXISTE" }), 404, (b) => b.error.reason === "INVALIDA");
  expect("POST /invitations/validate sin codigo", await request(app).post("/api/invitations/validate").send({}), 400);

  const regBase = {
    sectorId: floresta, nationalId: "1700999002", email: "v2.registro@barrioseguro.ec", password: "Password123!",
    firstName: "Lucia", lastName: "Registro", phone: "0987001122", address: "Calle Registro 22",
    invitationCode: inv.body.data.code, householdName: "Familia Registro", householdSize: 4, householdRelation: "JEFE_HOGAR", consentAccepted: true
  };
  await prisma.user.deleteMany({ where: { OR: [{ email: regBase.email }, { nationalId: regBase.nationalId }] } });
  expect("POST register-resident sin consentimiento", await request(app).post("/api/users/register-resident").send({ ...regBase, consentAccepted: false }), 400);
  expect("POST register-resident telefono invalido", await request(app).post("/api/users/register-resident").send({ ...regBase, phone: "123" }), 400);
  const reg = await request(app).post("/api/users/register-resident").send(regBase);
  expect("POST register-resident con invitacion, hogar y consentimiento", reg, 201,
    (b) => b.data.phone === "+593987001122" && b.data.familyUnitCode.startsWith("FAM-") && !!b.data.consentAcceptedAt && b.data.householdSize === 4);
  created.userIds.push(reg.body.data.id);
  expect("POST /invitations/validate agotada", await request(app).post("/api/invitations/validate").send({ code: inv.body.data.code }), 409, (b) => b.error.reason === "AGOTADA");
  expect("POST register-resident con invitacion agotada", await request(app).post("/api/users/register-resident").send({ ...regBase, email: "v2.otro@barrioseguro.ec", nationalId: "1700999003" }), 400);
  await prisma.sectorInvitation.update({ where: { id: inv.body.data.invitationId }, data: { usedCount: 0, expiresAt: new Date(Date.now() - 1000) } });
  expect("POST /invitations/validate vencida", await request(app).post("/api/invitations/validate").send({ code: inv.body.data.code }), 409, (b) => b.error.reason === "VENCIDA");

  expect("GET /users?status=VERIFICADO&sectorId (presidencia)", await request(app).get(`/api/users?status=VERIFICADO&sectorId=${floresta}`).set(auth(admin.token)), 200,
    (b) => b.data.length > 0 && b.data.every((u: any) => u.verificationStatus === "VERIFICADO" && u.sectorId === floresta && !u.nationalId));
  expect("GET /users rol incorrecto", await request(app).get(`/api/users?status=VERIFICADO`).set(auth(elena.token)), 403);
  expect("GET /users sector ajeno", await request(app).get(`/api/users?sectorId=${floresta}`).set(auth(adminBV.token)), 403);
  expect("GET /users estado invalido", await request(app).get(`/api/users?status=ACTIVO`).set(auth(admin.token)), 400);
  expect("GET /users sin token", await request(app).get(`/api/users`), 401);
  expect("PATCH /users/:id/role presidente no puede otorgar SUPERADMIN", await request(app).patch(`/api/users/${carlos.id}/role`).set(auth(admin.token)).send({ role: "SUPERADMIN" }), 403);
  expect("PATCH /users/:id/verify otro sector", await request(app).patch(`/api/users/${reg.body.data.id}/verify`).set(auth(adminBV.token)).send({ status: "VERIFICADO" }), 403);

  const transferBase = { newPresidentUserId: directiva.id, currentPassword: "Password123!", reason: "Prueba de validaciones de traspaso" };
  expect("POST transfer-presidency sin contraseña", await request(app).post(`/api/sectors/${floresta}/transfer-presidency`).set(auth(admin.token)).send({ ...transferBase, currentPassword: undefined }), 400);
  expect("POST transfer-presidency contraseña incorrecta", await request(app).post(`/api/sectors/${floresta}/transfer-presidency`).set(auth(admin.token)).send({ ...transferBase, currentPassword: "Mala12345" }), 400);
  expect("POST transfer-presidency desde otro sector", await request(app).post(`/api/sectors/${floresta}/transfer-presidency`).set(auth(adminBV.token)).send(transferBase), 403);
  expect("POST transfer-presidency sucesor no verificado", await request(app).post(`/api/sectors/${floresta}/transfer-presidency`).set(auth(admin.token)).send({ ...transferBase, newPresidentUserId: unverified.id }), 400);
  expect("POST transfer-presidency rol incorrecto", await request(app).post(`/api/sectors/${floresta}/transfer-presidency`).set(auth(elena.token)).send(transferBase), 403);

  // ================================================================
  console.log("\n[FASE 22] Comunidad: grupos, avisos, encuestas y obras");
  const grp = await request(app).post("/api/community/groups").set(auth(directiva.token)).send({ name: "Comision V2 de pruebas", category: "SEGURIDAD" });
  created.groupIds.push(grp.body.data.id);
  expect("GET /community/groups", await request(app).get("/api/community/groups?limit=50").set(auth(elena.token)), 200, (b) => b.data.some((g: any) => g.id === grp.body.data.id));
  expect("GET /community/groups sector ajeno", await request(app).get(`/api/community/groups?sectorId=${bellavista}`).set(auth(elena.token)), 403);
  expect("GET /community/groups sin token", await request(app).get("/api/community/groups"), 401);
  expect("GET /community/groups/:id", await request(app).get(`/api/community/groups/${grp.body.data.id}`).set(auth(elena.token)), 200);
  expect("GET /community/groups/:id otro sector", await request(app).get(`/api/community/groups/${grp.body.data.id}`).set(auth(adminBV.token)), 403);
  expect("PATCH /community/groups/:id rol incorrecto", await request(app).patch(`/api/community/groups/${grp.body.data.id}`).set(auth(elena.token)).send({ name: "Hackeado" }), 403);
  expect("PATCH /community/groups/:id otro sector", await request(app).patch(`/api/community/groups/${grp.body.data.id}`).set(auth(adminBV.token)).send({ name: "Hackeado" }), 403);
  expect("PATCH /community/groups/:id invalido", await request(app).patch(`/api/community/groups/${grp.body.data.id}`).set(auth(directiva.token)).send({ name: "X" }), 400);
  expect("PATCH /community/groups/:id", await request(app).patch(`/api/community/groups/${grp.body.data.id}`).set(auth(directiva.token)).send({ description: "Actualizada", isActive: false }), 200);
  expect("GET /community/notices", await request(app).get("/api/community/notices?pinned=true").set(auth(elena.token)), 200, (b) => Array.isArray(b.data) && !!b.meta);
  expect("GET /community/notices sector ajeno", await request(app).get(`/api/community/notices?sectorId=${bellavista}`).set(auth(elena.token)), 403);

  const poll = await request(app).post("/api/community/polls").set(auth(admin.token)).send({ title: "¿Instalamos alarmas comunitarias?", closingDate: "2027-02-01T00:00:00.000Z", options: ["Sí", "No"] });
  created.pollIds.push(poll.body.data.id);
  const otherPoll = await request(app).post("/api/community/polls").set(auth(admin.token)).send({ title: "Encuesta auxiliar de pruebas", closingDate: "2027-02-01T00:00:00.000Z", options: ["A", "B"] });
  created.pollIds.push(otherPoll.body.data.id);
  expect("POST /community/polls cierre en el pasado", await request(app).post("/api/community/polls").set(auth(admin.token)).send({ title: "Encuesta pasada de prueba", closingDate: "2020-01-01T00:00:00.000Z", options: ["A", "B"] }), 400);
  expect("GET /community/polls", await request(app).get("/api/community/polls?status=ABIERTA").set(auth(elena.token)), 200, (b) => b.data.some((p: any) => p.id === poll.body.data.id && p.hasVoted === false));
  expect("GET /community/polls/:id", await request(app).get(`/api/community/polls/${poll.body.data.id}`).set(auth(elena.token)), 200, (b) => b.data.options[0].votesCount === undefined);
  expect("GET /community/polls/:id otro sector", await request(app).get(`/api/community/polls/${poll.body.data.id}`).set(auth(adminBV.token)), 403);
  expect("POST vote con opcion de otra encuesta", await request(app).post(`/api/community/polls/${poll.body.data.id}/vote`).set(auth(carlos.token)).send({ optionId: otherPoll.body.data.options[0].id }), 400);
  expect("POST vote", await request(app).post(`/api/community/polls/${poll.body.data.id}/vote`).set(auth(carlos.token)).send({ optionId: poll.body.data.options[0].id }), 201);
  expect("GET results solo agregados", await request(app).get(`/api/community/polls/${poll.body.data.id}/results`).set(auth(elena.token)), 200,
    (b) => b.data.totalVotes === 1 && !JSON.stringify(b.data).includes(carlos.id));
  expect("GET results otro sector", await request(app).get(`/api/community/polls/${poll.body.data.id}/results`).set(auth(adminBV.token)), 403);
  expect("PATCH polls status rol incorrecto", await request(app).patch(`/api/community/polls/${poll.body.data.id}/status`).set(auth(elena.token)).send({ status: "ANULADA", reason: "Irregularidades en la votacion" }), 403);
  expect("PATCH polls status otro sector", await request(app).patch(`/api/community/polls/${poll.body.data.id}/status`).set(auth(adminBV.token)).send({ status: "ANULADA", reason: "Irregularidades en la votacion" }), 403);
  expect("PATCH polls status sin motivo", await request(app).patch(`/api/community/polls/${poll.body.data.id}/status`).set(auth(admin.token)).send({ status: "ANULADA" }), 400);
  expect("PATCH polls status sin token", await request(app).patch(`/api/community/polls/${poll.body.data.id}/status`).send({ status: "ANULADA", reason: "x" }), 401);
  expect("PATCH polls status ANULADA", await request(app).patch(`/api/community/polls/${poll.body.data.id}/status`).set(auth(admin.token)).send({ status: "ANULADA", reason: "Irregularidades en la votacion" }), 200);
  expect("POST vote en encuesta anulada", await request(app).post(`/api/community/polls/${poll.body.data.id}/vote`).set(auth(elena.token)).send({ optionId: poll.body.data.options[1].id }), 410);

  const infraBase = { title: "Reductor de velocidad en la calle principal", description: "Los autos pasan muy rapido frente a la escuela del barrio.", category: "REDUCTOR_VELOCIDAD", latitude: -3.97, longitude: -79.2, link: "https://maps.example.com/punto", signaturesGoal: 2 };
  expect("POST infrastructure titulo > 80", await request(app).post("/api/community/infrastructure").set(auth(elena.token)).send({ ...infraBase, title: "x".repeat(81) }), 400);
  const infra = await request(app).post("/api/community/infrastructure").set(auth(elena.token)).send(infraBase);
  expect("POST infrastructure meta fijada por el sistema y enlace", infra, 201, (b) => b.data.signaturesGoal === ENV.INFRA_SIGNATURES_GOAL && b.data.referenceUrl === infraBase.link);
  created.infraIds.push(infra.body.data.id);
  expect("GET infrastructure sin nombres de firmantes", await request(app).get("/api/community/infrastructure").set(auth(carlos.token)), 200,
    (b) => b.data.some((r: any) => r.id === infra.body.data.id && r.endorsements === undefined));
  expect("GET infrastructure/mine", await request(app).get("/api/community/infrastructure/mine").set(auth(elena.token)), 200, (b) => b.data.some((r: any) => r.id === infra.body.data.id));
  expect("GET infrastructure/mine sin token", await request(app).get("/api/community/infrastructure/mine"), 401);
  expect("GET infrastructure/:id vecino", await request(app).get(`/api/community/infrastructure/${infra.body.data.id}`).set(auth(carlos.token)), 200, (b) => b.data.endorsers === undefined);
  expect("GET infrastructure/:id directiva ve firmantes", await request(app).get(`/api/community/infrastructure/${infra.body.data.id}`).set(auth(admin.token)), 200, (b) => b.data.endorsers.length === 1);
  expect("GET infrastructure/:id otro sector", await request(app).get(`/api/community/infrastructure/${infra.body.data.id}`).set(auth(adminBV.token)), 403);
  expect("PATCH infrastructure status transicion invalida", await request(app).patch(`/api/community/infrastructure/${infra.body.data.id}/status`).set(auth(admin.token)).send({ status: "OBRA_ATENDIDA" }), 409);
  await request(app).post(`/api/community/infrastructure/${infra.body.data.id}/generate-dossier`).set(auth(admin.token));
  expect("PATCH infrastructure status sin referencia municipal", await request(app).patch(`/api/community/infrastructure/${infra.body.data.id}/status`).set(auth(admin.token)).send({ status: "PRESENTADO_MUNICIPIO" }), 400);
  expect("PATCH infrastructure status rol incorrecto", await request(app).patch(`/api/community/infrastructure/${infra.body.data.id}/status`).set(auth(elena.token)).send({ status: "PRESENTADO_MUNICIPIO", municipalReference: "GADL-2026-001" }), 403);
  expect("PATCH infrastructure status otro sector", await request(app).patch(`/api/community/infrastructure/${infra.body.data.id}/status`).set(auth(adminBV.token)).send({ status: "PRESENTADO_MUNICIPIO", municipalReference: "GADL-2026-001" }), 403);
  expect("PATCH infrastructure PRESENTADO_MUNICIPIO", await request(app).patch(`/api/community/infrastructure/${infra.body.data.id}/status`).set(auth(admin.token)).send({ status: "PRESENTADO_MUNICIPIO", municipalReference: "GADL-2026-001" }), 200, (b) => !!b.data.presentedAt);
  expect("PATCH infrastructure OBRA_ATENDIDA", await request(app).patch(`/api/community/infrastructure/${infra.body.data.id}/status`).set(auth(admin.token)).send({ status: "OBRA_ATENDIDA", note: "Reductor instalado" }), 200, (b) => !!b.data.attendedAt);

  // ================================================================
  console.log("\n[FASE 23] Cuidado: solicitudes de ayuda, contactos de apoyo e institucionales");
  const helpBase = { helpType: "MEDICINAS", description: "Necesito que alguien retire mis medicinas del centro de salud.", safeContactName: "Elena Proaño", safeContactPhone: "0991234567", preferredSchedule: "Lunes a viernes 9h-12h", consentGiven: true };
  expect("POST help-requests sin token", await request(app).post("/api/care/help-requests").send(helpBase), 401);
  expect("POST help-requests sin consentimiento", await request(app).post("/api/care/help-requests").set(auth(elena.token)).send({ ...helpBase, consentGiven: false }), 400);
  expect("POST help-requests no verificado", await request(app).post("/api/care/help-requests").set(auth(unverified.token)).send(helpBase), 403);
  const help = await request(app).post("/api/care/help-requests").set(auth(elena.token)).send(helpBase);
  expect("POST help-requests", help, 201, (b) => b.data.safeContactPhone === "+593991234567" && b.data.status === "ABIERTA");
  created.helpIds.push(help.body.data.id);
  expect("GET help-requests no asignado no la ve", await request(app).get("/api/care/help-requests").set(auth(carlos.token)), 200, (b) => !b.data.some((r: any) => r.id === help.body.data.id));
  expect("PATCH help-requests ASSIGN rol incorrecto", await request(app).patch(`/api/care/help-requests/${help.body.data.id}`).set(auth(elena.token)).send({ action: "ASSIGN", assignedToUserId: carlos.id }), 403);
  expect("PATCH help-requests otro sector", await request(app).patch(`/api/care/help-requests/${help.body.data.id}`).set(auth(adminBV.token)).send({ action: "ASSIGN", assignedToUserId: carlos.id }), 403);
  expect("PATCH help-requests accion invalida", await request(app).patch(`/api/care/help-requests/${help.body.data.id}`).set(auth(directiva.token)).send({ action: "BORRAR" }), 400);
  expect("PATCH help-requests ASSIGN", await request(app).patch(`/api/care/help-requests/${help.body.data.id}`).set(auth(directiva.token)).send({ action: "ASSIGN", assignedToUserId: carlos.id }), 200, (b) => b.data.status === "ASIGNADA");
  expect("GET help-requests persona asignada la ve", await request(app).get("/api/care/help-requests").set(auth(carlos.token)), 200, (b) => b.data.some((r: any) => r.id === help.body.data.id && r.isAssignedToMe));
  expect("PATCH help-requests REVOKE_ACCESS por quien pidio", await request(app).patch(`/api/care/help-requests/${help.body.data.id}`).set(auth(elena.token)).send({ action: "REVOKE_ACCESS" }), 200, (b) => b.data.assignedToId === null);
  expect("GET help-requests tras retirar permiso", await request(app).get("/api/care/help-requests").set(auth(carlos.token)), 200, (b) => !b.data.some((r: any) => r.id === help.body.data.id));

  const vp = await request(app).post("/api/care/vulnerable-persons").set(auth(admin.token)).send({ fullName: "Rosa Pruebas V2", nationalId: "1700999004", conditionType: "ADULTO_MAYOR", address: "Calle Cuidado 1", hasInformedConsent: true });
  created.vulnerableIds.push(vp.body.data.id);
  const contactBase = { name: "Pedro Apoyo", phone: "0998887766", relationship: "SOBRINO", accessScope: "LLAMADAS", expiresAt: "2027-06-30T00:00:00.000Z" };
  expect("POST contacts sin token", await request(app).post(`/api/care/vulnerable-persons/${vp.body.data.id}/contacts`).send(contactBase), 401);
  expect("POST contacts rol incorrecto", await request(app).post(`/api/care/vulnerable-persons/${vp.body.data.id}/contacts`).set(auth(elena.token)).send(contactBase), 403);
  expect("POST contacts persona de otro sector", await request(app).post(`/api/care/vulnerable-persons/${vp.body.data.id}/contacts`).set(auth(adminBV.token)).send(contactBase), 404);
  expect("POST contacts telefono invalido", await request(app).post(`/api/care/vulnerable-persons/${vp.body.data.id}/contacts`).set(auth(directiva.token)).send({ ...contactBase, phone: "12" }), 400);
  const contact = await request(app).post(`/api/care/vulnerable-persons/${vp.body.data.id}/contacts`).set(auth(directiva.token)).send(contactBase);
  expect("POST contacts por directiva queda pendiente", contact, 201, (b) => b.data.status === "PENDIENTE_APROBACION" && b.data.accessScope === "LLAMADAS");
  const cUrl = `/api/care/vulnerable-persons/${vp.body.data.id}/contacts/${contact.body.data.id}`;
  expect("PATCH contact aprobar por directiva", await request(app).patch(cUrl).set(auth(directiva.token)).send({ approve: true }), 403);
  expect("PATCH contact aprobar por presidencia", await request(app).patch(cUrl).set(auth(admin.token)).send({ approve: true }), 200, (b) => b.data.status === "APROBADO" && b.data.isActive);
  expect("PATCH contact vencimiento pasado", await request(app).patch(cUrl).set(auth(admin.token)).send({ expiresAt: "2020-01-01T00:00:00.000Z" }), 400);
  expect("DELETE contact otro sector", await request(app).delete(cUrl).set(auth(adminBV.token)), 404);
  expect("DELETE contact", await request(app).delete(cUrl).set(auth(admin.token)), 200);
  expect("DELETE contact inexistente", await request(app).delete(cUrl).set(auth(admin.token)), 404);
  expect("GET vulnerable-persons sector ajeno por query", await request(app).get(`/api/care/vulnerable-persons?sectorId=${bellavista}`).set(auth(admin.token)), 403);

  const icBase = { name: "UPC Jipiro", category: "POLICIA", phone: "07-2570000", officialSourceUrl: "https://www.policia.gob.ec", sourceCheckedAt: "2026-12-01T00:00:00.000Z" };
  expect("POST institutional rol incorrecto", await request(app).post("/api/care/institutional-contacts").set(auth(elena.token)).send(icBase), 403);
  expect("POST institutional publicar sin ser presidencia", await request(app).post("/api/care/institutional-contacts").set(auth(directiva.token)).send({ ...icBase, status: "PUBLICO" }), 403);
  expect("POST institutional categoria invalida", await request(app).post("/api/care/institutional-contacts").set(auth(directiva.token)).send({ ...icBase, category: "BANCO" }), 400);
  const ic = await request(app).post("/api/care/institutional-contacts").set(auth(directiva.token)).send({ name: "UPC Jipiro", category: "POLICIA", phone: "07-2570000" });
  expect("POST institutional borrador", ic, 201, (b) => b.data.status === "BORRADOR");
  created.institutionalIds.push(ic.body.data.id);
  expect("GET institutional vecino no ve borradores", await request(app).get("/api/care/institutional-contacts").set(auth(elena.token)), 200, (b) => !b.data.some((c: any) => c.id === ic.body.data.id));
  expect("PATCH institutional publicar sin fuente", await request(app).patch(`/api/care/institutional-contacts/${ic.body.data.id}`).set(auth(admin.token)).send({ status: "PUBLICO" }), 400);
  expect("PATCH institutional otro sector", await request(app).patch(`/api/care/institutional-contacts/${ic.body.data.id}`).set(auth(adminBV.token)).send({ status: "OCULTO" }), 403);
  expect("PATCH institutional publicar con fuente, revisor y fecha", await request(app).patch(`/api/care/institutional-contacts/${ic.body.data.id}`).set(auth(admin.token))
    .send({ status: "PUBLICO", officialSourceUrl: icBase.officialSourceUrl, sourceCheckedAt: icBase.sourceCheckedAt }), 200,
    (b) => b.data.reviewedById === admin.id && !!b.data.reviewedAt);
  expect("GET institutional vecino ve publicados", await request(app).get("/api/care/institutional-contacts").set(auth(elena.token)), 200, (b) => b.data.some((c: any) => c.id === ic.body.data.id));
  expect("GET institutional sin token", await request(app).get("/api/care/institutional-contacts"), 401);

  // ================================================================
  console.log("\n[FASE 24] Analitica, administracion, catalogos y portal de autoridades");
  expect("GET /analytics/summary", await request(app).get("/api/analytics/summary?period=6m").set(auth(admin.token)), 200,
    (b) => b.data.series6Months.length === 6 && typeof b.data.totals.total === "number");
  expect("GET /analytics/summary filtros", await request(app).get("/api/analytics/summary?category=SEGURIDAD&urgency=ALTA&status=EMITIDA").set(auth(admin.token)), 200);
  expect("GET /analytics/summary rol incorrecto", await request(app).get("/api/analytics/summary").set(auth(elena.token)), 403);
  expect("GET /analytics/summary sector ajeno", await request(app).get(`/api/analytics/summary?sectorId=${floresta}`).set(auth(adminBV.token)), 403);
  expect("GET /analytics/summary urgencia invalida", await request(app).get("/api/analytics/summary?urgency=EXTREMA").set(auth(admin.token)), 400);
  expect("GET /analytics/summary sin token", await request(app).get("/api/analytics/summary"), 401);
  const csv = await request(app).post("/api/analytics/reports/export").set(auth(admin.token)).send({ format: "CSV" });
  expect("POST export CSV agregado sin datos personales", csv, 200,
    () => String(csv.headers["content-type"]).includes("text/csv") && csv.text.includes("seccion,clave,total") && !csv.text.includes("@"));
  expect("POST export sector ajeno", await request(app).post("/api/analytics/reports/export").set(auth(adminBV.token)).send({ format: "CSV", sectorId: floresta }), 403);
  expect("POST export formato invalido", await request(app).post("/api/analytics/reports/export").set(auth(admin.token)).send({ format: "DOCX" }), 400);

  expect("GET /admin/users", await request(app).get(`/api/admin/users?sectorId=${floresta}&limit=5`).set(auth(superadmin.token)), 200, (b) => b.data.length <= 5 && !b.data[0].nationalId);
  expect("GET /admin/users rol incorrecto", await request(app).get("/api/admin/users").set(auth(admin.token)), 403);
  expect("GET /admin/users sin token", await request(app).get("/api/admin/users"), 401);
  expect("PATCH /admin/users/:id/role propio", await request(app).patch(`/api/admin/users/${superadmin.id}/role`).set(auth(superadmin.token)).send({ role: "RESIDENTE", reason: "Prueba" }), 403);
  expect("PATCH /admin/users/:id/role colaborador no definido", await request(app).patch(`/api/admin/users/${tempUser.id}/role`).set(auth(superadmin.token)).send({ role: "COLABORADOR_EXTERNO", reason: "Prueba" }), 400);
  expect("PATCH /admin/users/:id/role rol incorrecto", await request(app).patch(`/api/admin/users/${tempUser.id}/role`).set(auth(admin.token)).send({ role: "DIRECTIVA", reason: "Prueba" }), 403);
  expect("PATCH /admin/users/:id/role", await request(app).patch(`/api/admin/users/${tempUser.id}/role`).set(auth(superadmin.token)).send({ role: "DIRECTIVA", reason: "Designacion en asamblea" }), 200);
  const auditRow = await prisma.auditLog.findFirst({ where: { action: "CAMBIO_ROL_SUPERADMIN", entityId: tempUser.id } });
  if (!auditRow) throw new Error("El cambio de rol debe quedar en auditoria");
  passed++;
  console.log("  ✓ Cambio de rol registrado en la bitacora de auditoria");

  await prisma.catalogItem.deleteMany({ where: { type: "INFRASTRUCTURE_CATEGORY", code: "PRUEBA_V2" } });
  expect("GET /admin/catalogs", await request(app).get("/api/admin/catalogs?type=INCIDENT_CATEGORY").set(auth(elena.token)), 200, (b) => b.data.length === 6);
  expect("POST /admin/catalogs rol incorrecto", await request(app).post("/api/admin/catalogs").set(auth(admin.token)).send({ type: "INFRASTRUCTURE_CATEGORY", code: "PRUEBA_V2", label: "Prueba" }), 403);
  expect("POST /admin/catalogs codigo fuera del enum", await request(app).post("/api/admin/catalogs").set(auth(superadmin.token)).send({ type: "INCIDENT_CATEGORY", code: "INVENTADA", label: "Inventada" }), 400);
  const cat = await request(app).post("/api/admin/catalogs").set(auth(superadmin.token)).send({ type: "INFRASTRUCTURE_CATEGORY", code: "PRUEBA_V2", label: "Prueba" });
  expect("POST /admin/catalogs", cat, 201);
  created.catalogIds.push(cat.body.data.id);
  expect("POST /admin/catalogs duplicado", await request(app).post("/api/admin/catalogs").set(auth(superadmin.token)).send({ type: "INFRASTRUCTURE_CATEGORY", code: "PRUEBA_V2", label: "Prueba" }), 409);
  expect("PATCH /admin/catalogs/:id", await request(app).patch(`/api/admin/catalogs/${cat.body.data.id}`).set(auth(superadmin.token)).send({ isActive: false }), 200);
  expect("PATCH /admin/catalogs/:id sin token", await request(app).patch(`/api/admin/catalogs/${cat.body.data.id}`).send({ isActive: true }), 401);

  // Portal de autoridades
  const inc2 = await request(app).post("/api/incidents").set(auth(elena.token)).send({ ...incBase, title: "Robo de medidor de agua en Jipiro" });
  created.incidentIds.push(inc2.body.data.id);
  const docket = `PN-V2-${Date.now()}`;
  expect("POST derivacion presidencia de otro sector", await request(app).post(`/api/incidents/${inc2.body.data.id}/derivations`).set(auth(adminBV.token)).send({ authorityType: "POLICIA_NACIONAL", officialDocketNumber: docket }), 403);
  expect("POST derivacion autoridad asignada invalida", await request(app).post(`/api/incidents/${inc2.body.data.id}/derivations`).set(auth(admin.token)).send({ authorityType: "POLICIA_NACIONAL", officialDocketNumber: docket, assignedAuthorityUserId: carlos.id }), 400);
  expect("POST derivacion asignada a la autoridad", await request(app).post(`/api/incidents/${inc2.body.data.id}/derivations`).set(auth(admin.token)).send({ authorityType: "POLICIA_NACIONAL", officialDocketNumber: docket, assignedAuthorityUserId: police.id }), 201);
  const docketOther = `${docket}-B`;
  await request(app).post(`/api/incidents/${inc2.body.data.id}/derivations`).set(auth(admin.token)).send({ authorityType: "MUNICIPIO", officialDocketNumber: docketOther });
  expect("GET /authority/incidents solo asignados", await request(app).get("/api/authority/incidents?pendingOnly=true").set(auth(police.token)), 200,
    (b) => b.data.some((d: any) => d.officialDocketNumber === docket) && !b.data.some((d: any) => d.officialDocketNumber === docketOther));
  expect("GET /authority/incidents rol incorrecto", await request(app).get("/api/authority/incidents").set(auth(elena.token)), 403);
  expect("GET /authority/incidents sin token", await request(app).get("/api/authority/incidents"), 401);
  expect("POST /authority response informe corto", await request(app).post(`/api/authority/incidents/${docket}/response`).set(auth(police.token)).send({ officialReport: "corto" }), 400);
  expect("POST /authority response caso no asignado", await request(app).post(`/api/authority/incidents/${docketOther}/response`).set(auth(police.token)).send({ officialReport: "Se realizo patrullaje sin novedad en la zona." }), 404);
  expect("POST /authority response", await request(app).post(`/api/authority/incidents/${docket}/response`).set(auth(police.token))
    .send({ interventionStatus: "ATENDIDO", officialReport: "Se realizo patrullaje y se recupero el medidor.", officerInCharge: "Cbop. Torres" }), 200,
    (b) => b.data.respondedById === police.id);
  expect("POST /authority response repetida", await request(app).post(`/api/authority/incidents/${docket}/response`).set(auth(police.token)).send({ officialReport: "Segundo informe que no debe aceptarse." }), 409);
  expect("POST /v1/external response body invalido", await request(app).post(`/api/v1/external/incidents/${docketOther}/response`).set("X-API-KEY", "sec_live_policia_quito_2026_xyz").send({}), 400);
  expect("POST /auth/register-collaborator no implementado (seccion 6)", await request(app).post("/api/auth/register-collaborator").send({}), 404);

  // Limite de intentos al final (persistente en BD)
  let limited = false;
  for (let i = 0; i < 12; i++) {
    const r = await request(app).post("/api/invitations/validate").send({ code: "INV-NO-EXISTE" });
    if (r.status === 429) { limited = true; break; }
  }
  if (!limited) throw new Error("Se esperaba HTTP 429 al exceder el limite de intentos de /invitations/validate");
  passed++;
  console.log("  ✓ HTTP 429: /invitations/validate limita intentos por IP");

  console.log("\n==================================================================");
  console.log(`SUITE V2 SUPERADA: ${passed} verificaciones en 9 fases (16 a 24)`);
  console.log("==================================================================");
}

async function cleanup() {
  try {
    const ids = created;
    await prisma.rateLimitHit.deleteMany();
    await prisma.emergencyAlert.deleteMany({ where: { id: { in: ids.emergencyIds } } });
    await prisma.emergencyRecipient.deleteMany({ where: { emergencyId: { in: ids.emergencyIds } } });
    await prisma.emergencyStatusLog.deleteMany({ where: { emergencyId: { in: ids.emergencyIds } } });
    await prisma.vacantHouseAccess.deleteMany({ where: { vacantHouseId: { in: ids.vacantIds } } });
    const logs = await prisma.vacantHouseLog.findMany({ where: { vacantHouseId: { in: ids.vacantIds } }, select: { id: true } });
    await prisma.vacantHouseInspectionNote.deleteMany({ where: { inspectionId: { in: logs.map((l) => l.id) } } });
    await prisma.vacantHouse.deleteMany({ where: { id: { in: ids.vacantIds } } });
    await prisma.incidentAlert.deleteMany({ where: { id: { in: ids.incidentIds } } });
    await prisma.communityEvent.deleteMany({ where: { id: { in: ids.eventIds } } });
    await prisma.communityPoll.deleteMany({ where: { id: { in: ids.pollIds } } });
    await prisma.infrastructureRequest.deleteMany({ where: { id: { in: ids.infraIds } } });
    await prisma.communityGroup.deleteMany({ where: { id: { in: ids.groupIds } } });
    await prisma.helpRequest.deleteMany({ where: { id: { in: ids.helpIds } } });
    await prisma.vulnerablePerson.deleteMany({ where: { id: { in: ids.vulnerableIds } } });
    await prisma.institutionalContact.deleteMany({ where: { id: { in: ids.institutionalIds } } });
    await prisma.catalogItem.deleteMany({ where: { id: { in: ids.catalogIds } } });
    await prisma.sectorInvitation.deleteMany({ where: { id: { in: ids.invitationIds } } });
    await prisma.householdMember.deleteMany({ where: { familyUnitCode: "FAM-V2-TEMP" } });
    const files = await prisma.uploadedFile.findMany({ where: { id: { in: ids.uploadIds } } });
    for (const f of files) await fs.rm(path.resolve(ENV.UPLOAD_DIR, f.storageKey), { force: true });
    await prisma.uploadedFile.deleteMany({ where: { id: { in: ids.uploadIds } } });
    await prisma.user.deleteMany({ where: { id: { in: ids.userIds } } });
    await prisma.userNotificationConfig.updateMany({
      where: { user: { email: "residente.floresta@barrioseguro.ec" } },
      data: { ownNoticesEnabled: true, linkedBarriosEnabled: false, minUrgency: "BAJA" }
    });
  } catch (e) {
    console.warn("Advertencia en limpieza V2:", e);
  }
}

run()
  .then(async () => {
    await cleanup();
    await prisma.$disconnect();
  })
  .catch(async (err) => {
    console.error("\n❌ ERROR EN SUITE V2:");
    console.error(err.message || err);
    await cleanup();
    await prisma.$disconnect();
    process.exit(1);
  });
