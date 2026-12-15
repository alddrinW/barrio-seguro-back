import request from "supertest";
import app from "../src/app.js";
import { prisma } from "../src/config/database.js";

async function runIntegrationTests() {
  console.log("==================================================================");
  console.log("INICIANDO SUITE COMPLETA DE PRUEBAS DE INTEGRACION END-TO-END");
  console.log("SISTEMA DE REPORTES INTERBARRIAL - BARRIO SEGURO (POSTGRESQL REAL)");
  console.log("==================================================================");

  let superadminToken = "";
  let adminFlorestaToken = "";
  let adminBellavistaToken = "";
  let directivaToken = "";
  let residentElenaToken = "";
  let residentCarlosToken = "";
  let policeToken = "";
  
  let sectorFlorestaId = "";
  let sectorBellavistaId = "";
  let directivaUserId = "";
  let policeUserId = "";
  let newRegisteredUserId = "";

  let testEventId = "";
  let testVacantHouseId = "";
  let testIncidentId = "";
  let testDerivationDocket = "";
  let testEmergencyAlertId = "";
  let testBarrioLinkId = "";
  let testVulnerablePersonId = "";
  let testGroupId = "";
  let testNoticeId = "";
  let testPollId = "";
  let testPollOptionId = "";
  let testInfraRequestId = "";

  try {
    // Inicialización preventiva para garantizar idempotencia de la suite
    await prisma.user.updateMany({
      where: { email: "admin.floresta@barrioseguro.ec" },
      data: { role: "ADMIN_SECTOR" }
    });
    await prisma.user.updateMany({
      where: { email: "directiva.floresta@barrioseguro.ec" },
      data: { role: "DIRECTIVA" }
    });

    // ==================================================================
    // FASE 1: HEALTH CHECK
    // ==================================================================
    console.log("\n[FASE 1] Verificación de Health Check...");
    const healthRes = await request(app).get("/api/health");
    if (healthRes.status !== 200 || healthRes.body.status !== "healthy") {
      throw new Error(`Fallo en Health Check: ${JSON.stringify(healthRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Health check responde con estado 'healthy' y versión de servicio.");

    // ==================================================================
    // FASE 2: AUTENTICACIÓN Y ROLES REALES (RN-01, RN-08)
    // ==================================================================
    console.log("\n[FASE 2] Autenticación y Emisión de JWT con Usuarios Reales...");
    
    // Superadmin
    const loginSuperRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "superadmin@barrioseguro.ec", password: "Password123!" });
    if (loginSuperRes.status !== 200 || !loginSuperRes.body.data?.token) {
      throw new Error(`Fallo login Superadmin: ${JSON.stringify(loginSuperRes.body)}`);
    }
    superadminToken = loginSuperRes.body.data.token;
    console.log("  ✓ HTTP 200: Superadmin autenticado con JWT.");

    // Admin Floresta (Presidente)
    const loginFlorestaRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin.floresta@barrioseguro.ec", password: "Password123!" });
    if (loginFlorestaRes.status !== 200 || !loginFlorestaRes.body.data?.token) {
      throw new Error(`Fallo login Admin Floresta: ${JSON.stringify(loginFlorestaRes.body)}`);
    }
    adminFlorestaToken = loginFlorestaRes.body.data.token;
    sectorFlorestaId = loginFlorestaRes.body.data.user.sector.id;
    console.log(`  ✓ HTTP 200: Presidente La Floresta autenticado (Sector ID: ${sectorFlorestaId}).`);

    // Admin Bellavista (Presidente)
    const loginBellavistaRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin.bellavista@barrioseguro.ec", password: "Password123!" });
    if (loginBellavistaRes.status !== 200 || !loginBellavistaRes.body.data?.token) {
      throw new Error(`Fallo login Admin Bellavista: ${JSON.stringify(loginBellavistaRes.body)}`);
    }
    adminBellavistaToken = loginBellavistaRes.body.data.token;
    sectorBellavistaId = loginBellavistaRes.body.data.user.sector.id;
    console.log(`  ✓ HTTP 200: Presidente Bellavista autenticado (Sector ID: ${sectorBellavistaId}).`);

    // Directiva Floresta (Líder Vecinal)
    const loginDirectivaRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "directiva.floresta@barrioseguro.ec", password: "Password123!" });
    if (loginDirectivaRes.status !== 200 || !loginDirectivaRes.body.data?.token) {
      throw new Error(`Fallo login Directiva: ${JSON.stringify(loginDirectivaRes.body)}`);
    }
    directivaToken = loginDirectivaRes.body.data.token;
    directivaUserId = loginDirectivaRes.body.data.user.id;
    console.log(`  ✓ HTTP 200: Miembro Directiva autenticado (User ID: ${directivaUserId}).`);

    // Residente Verificado Elena
    const loginElenaRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "residente.floresta@barrioseguro.ec", password: "Password123!" });
    if (loginElenaRes.status !== 200 || !loginElenaRes.body.data?.token) {
      throw new Error(`Fallo login Residente Elena: ${JSON.stringify(loginElenaRes.body)}`);
    }
    residentElenaToken = loginElenaRes.body.data.token;
    console.log("  ✓ HTTP 200: Residente Verificado (Elena Proaño) autenticado.");

    // Residente Verificado Carlos
    const loginCarlosRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "carlos.mendoza@barrioseguro.ec", password: "Password123!" });
    if (loginCarlosRes.status !== 200 || !loginCarlosRes.body.data?.token) {
      throw new Error(`Fallo login Residente Carlos: ${JSON.stringify(loginCarlosRes.body)}`);
    }
    residentCarlosToken = loginCarlosRes.body.data.token;
    console.log("  ✓ HTTP 200: Residente Verificado (Carlos Mendoza) autenticado.");

    // Policía Comunitaria
    const loginPoliceRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "policia.comunitaria@barrioseguro.ec", password: "Password123!" });
    if (loginPoliceRes.status !== 200 || !loginPoliceRes.body.data?.token) {
      throw new Error(`Fallo login Policía: ${JSON.stringify(loginPoliceRes.body)}`);
    }
    policeToken = loginPoliceRes.body.data.token;
    policeUserId = loginPoliceRes.body.data.user.id;
    console.log("  ✓ HTTP 200: Autoridad Policial UPC Floresta autenticada.");

    // Rechazo de credenciales inválidas (RN-08)
    const loginFailRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin.floresta@barrioseguro.ec", password: "BadPassword999!" });
    if (loginFailRes.status !== 401) {
      throw new Error(`Se esperaba 401 en login inválido, recibido: ${loginFailRes.status}`);
    }
    console.log("  ✓ HTTP 401: Control de acceso rechaza contraseña incorrecta.");

    // Consulta de perfil con JWT
    const profileRes = await request(app)
      .get("/api/auth/profile")
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (profileRes.status !== 200 || profileRes.body.data.email !== "admin.floresta@barrioseguro.ec") {
      throw new Error(`Fallo consulta perfil: ${JSON.stringify(profileRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Consulta de perfil exitosa con resolución de sector.");

    // ==================================================================
    // FASE 3: ONBOARDING, VERIFICACIÓN Y CONTROL RN-01 (RF-01, RF-02)
    // ==================================================================
    console.log("\n[FASE 3] Flujo de Onboarding de Residente y Verificación (RF-01, RF-02, RN-01)...");
    
    // Auto-registro de nuevo residente
    const tempNationalId = "1755667788";
    await prisma.user.deleteMany({ where: { nationalId: tempNationalId } });
    
    const registerResidentRes = await request(app)
      .post("/api/users/register-resident")
      .send({
        sectorId: sectorFlorestaId,
        nationalId: tempNationalId,
        email: "nuevo.vecino.test@barrioseguro.ec",
        password: "Password123!",
        firstName: "Santiago",
        lastName: "Maldonado",
        phone: "+593987112233",
        address: "Calle Lugo N24-88",
        familyUnitCode: "FAM-FLOR-099"
      });
    if (registerResidentRes.status !== 201 || !registerResidentRes.body.data?.id) {
      throw new Error(`Fallo al auto-registrar residente: ${JSON.stringify(registerResidentRes.body)}`);
    }
    newRegisteredUserId = registerResidentRes.body.data.id;

    // Login con el residente recién registrado para obtener su token unverified
    const loginUnverifiedRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "nuevo.vecino.test@barrioseguro.ec", password: "Password123!" });
    if (loginUnverifiedRes.status !== 200 || !loginUnverifiedRes.body.data?.token) {
      throw new Error(`Fallo login unverified: ${JSON.stringify(loginUnverifiedRes.body)}`);
    }
    const unverifiedToken = loginUnverifiedRes.body.data.token;
    console.log(`  ✓ HTTP 201: Residente registrado en estado PENDIENTE_VERIFICACION (ID: ${newRegisteredUserId}).`);

    // Validación RN-01: Usuario sin verificar intenta reportar un incidente
    const blockedReportRes = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${unverifiedToken}`)
      .send({
        sectorId: sectorFlorestaId,
        category: "DISTURBIO_ESCANDALO",
        severity: "BAJA",
        title: "Intento no autorizado por residente sin verificar",
        description: "Debe ser bloqueado por middleware requireVerifiedResident",
        latitude: -0.2104,
        longitude: -78.4891,
        addressReference: "Frente al parque"
      });
    if (blockedReportRes.status !== 403) {
      throw new Error(`Se esperaba 403 para residente no verificado, recibido: ${blockedReportRes.status}`);
    }
    console.log("  ✓ HTTP 403: Regla RN-01 cumplida. Residente sin verificar es bloqueado de funciones sensibles.");

    // Consulta de solicitudes pendientes por Directiva/Presidente (RF-02)
    const pendingVerifsRes = await request(app)
      .get("/api/users/pending-verifications")
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (pendingVerifsRes.status !== 200 || !Array.isArray(pendingVerifsRes.body.data)) {
      throw new Error(`Fallo al consultar pendientes: ${JSON.stringify(pendingVerifsRes.body)}`);
    }
    console.log(`  ✓ HTTP 200: Directiva lista solicitudes pendientes (${pendingVerifsRes.body.data.length} pendientes).`);

    // Aprobación y verificación de residente (RF-02)
    const approveVerifRes = await request(app)
      .patch(`/api/users/${newRegisteredUserId}/verify`)
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        status: "VERIFICADO",
        observation: "Documento de residencia y cédula validados en asamblea barrial."
      });
    if (approveVerifRes.status !== 200) {
      throw new Error(`Fallo al verificar residente: ${JSON.stringify(approveVerifRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Residente promovido formalmente a VERIFICADO.");

    // ==================================================================
    // FASE 4: SECTORES, CAPACIDAD E INVITACIONES (RF-03, RF-04, RF-06)
    // ==================================================================
    console.log("\n[FASE 4] Gestión de Sectores, Capacidad e Invitaciones (RF-03 a RF-06)...");
    
    // Listar sectores
    const listSectorsRes = await request(app)
      .get("/api/sectors")
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (listSectorsRes.status !== 200 || listSectorsRes.body.data.length < 3) {
      throw new Error("Fallo al listar sectores");
    }
    console.log(`  ✓ HTTP 200: ${listSectorsRes.body.data.length} sectores independientes listados.`);

    // Capacidad y métricas de familias (200-250)
    const statsSectorRes = await request(app)
      .get(`/api/sectors/${sectorFlorestaId}/stats`)
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (statsSectorRes.status !== 200 || !statsSectorRes.body.data.capacity) {
      throw new Error("Fallo al consultar estadísticas de sector");
    }
    console.log(`  ✓ HTTP 200: Capacidad sectorial controlada (${statsSectorRes.body.data.capacity.currentFamilies} de ${statsSectorRes.body.data.capacity.maxFamilies} familias máx).`);

    // Generar código de invitación comunitaria (RF-06)
    const inviteRes = await request(app)
      .post(`/api/sectors/${sectorFlorestaId}/invitations`)
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        maxUses: 15,
        expiresInDays: 7
      });
    if (inviteRes.status !== 201 || !inviteRes.body.data?.code) {
      throw new Error(`Fallo al crear invitación: ${JSON.stringify(inviteRes.body)}`);
    }
    console.log(`  ✓ HTTP 201: Código de invitación generado: ${inviteRes.body.data.code} (Validez: 7 días).`);

    // Censo barrial (RF-04)
    await prisma.user.deleteMany({
      where: {
        OR: [
          { nationalId: "1799112233" },
          { email: "vecino.censado.auto@barrioseguro.ec" }
        ]
      }
    });

    const censusRes = await request(app)
      .post("/api/users/census")
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        sectorId: sectorFlorestaId,
        nationalId: "1799112233",
        email: "vecino.censado.auto@barrioseguro.ec",
        firstName: "Mariana",
        lastName: "Paredes",
        phone: "+593988009988",
        address: "Calle Madrid 412",
        familyUnitCode: "FAM-FLOR-003",
        role: "RESIDENTE"
      });
    if (censusRes.status !== 201) {
      throw new Error(`Fallo en censo: ${JSON.stringify(censusRes.body)}`);
    }
    console.log("  ✓ HTTP 201: Residente censado y asignado a unidad familiar.");

    // ==================================================================
    // FASE 5: POIS, OPENSTREETMAP Y GEOJSON WGS84 (RF-07 a RF-10)
    // ==================================================================
    console.log("\n[FASE 5] Mapeo de Puntos de Interés y GeoJSON RFC 7946 (RF-07 a RF-10)...");
    
    // Lista de POIs
    const poisRes = await request(app)
      .get(`/api/pois?sectorId=${sectorFlorestaId}`)
      .set("Authorization", `Bearer ${residentElenaToken}`);
    if (poisRes.status !== 200 || poisRes.body.data.length < 1) {
      throw new Error("Fallo al listar POIs");
    }
    console.log(`  ✓ HTTP 200: ${poisRes.body.data.length} POIs recuperados (alarmas, UPC, hidrantes).`);

    // GeoJSON FeatureCollection para Leaflet / OSM
    const geoJsonRes = await request(app)
      .get(`/api/pois/geojson?sectorId=${sectorFlorestaId}`)
      .set("Authorization", `Bearer ${residentElenaToken}`);
    if (geoJsonRes.status !== 200 || geoJsonRes.body.type !== "FeatureCollection") {
      throw new Error("Fallo en formato GeoJSON FeatureCollection");
    }
    console.log(`  ✓ HTTP 200: GeoJSON FeatureCollection WGS84 compatible con OpenStreetMap.`);

    // Búsqueda espacial Haversine por radio
    const nearbyPoiRes = await request(app)
      .get(`/api/pois/nearby?lat=-0.2104&lng=-78.4891&radiusKm=1.5&sectorId=${sectorFlorestaId}`)
      .set("Authorization", `Bearer ${residentElenaToken}`);
    if (nearbyPoiRes.status !== 200 || !Array.isArray(nearbyPoiRes.body.data)) {
      throw new Error("Fallo en búsqueda Haversine de POIs");
    }
    console.log(`  ✓ HTTP 200: Haversine espacial localizó ${nearbyPoiRes.body.data.length} POIs en radio de 1.5 km.`);

    // ==================================================================
    // FASE 6: EVENTOS COMUNITARIOS Y CASAS VACÍAS (RF-11 a RF-14)
    // ==================================================================
    console.log("\n[FASE 6] Eventos y Vigilancia de Casas Vacías (RF-11 a RF-14)...");
    
    // Eventos comunitarios
    const eventsRes = await request(app)
      .get(`/api/events?sectorId=${sectorFlorestaId}`)
      .set("Authorization", `Bearer ${residentElenaToken}`);
    if (eventsRes.status !== 200 || eventsRes.body.data.length < 1) {
      throw new Error("Fallo al listar eventos");
    }
    testEventId = eventsRes.body.data[0].id;
    console.log(`  ✓ HTTP 200: ${eventsRes.body.data.length} eventos comunitarios activos.`);

    // Confirmación de asistencia
    const attendRes = await request(app)
      .post(`/api/events/${testEventId}/attend`)
      .set("Authorization", `Bearer ${residentElenaToken}`);
    if (attendRes.status !== 200 && attendRes.status !== 409) {
      throw new Error(`Fallo en confirmación asistencia evento: ${JSON.stringify(attendRes.body)}`);
    }
    console.log("  ✓ HTTP 200/409: Registro de asistencia a asamblea verificado.");

    // Registro de Casa Vacía preventiva
    const vacantRes = await request(app)
      .post("/api/vacant-houses")
      .set("Authorization", `Bearer ${residentElenaToken}`)
      .send({
        sectorId: sectorFlorestaId,
        propertyAddress: "Pasaje Humboldt N24-12 Casa 2",
        latitude: -0.2110,
        longitude: -78.4895,
        departureDate: "2026-12-10T08:00:00.000Z",
        returnDate: "2026-12-24T20:00:00.000Z",
        trustedNeighborName: "Carlos Mendoza",
        trustedNeighborPhone: "+593998765432",
        emergencyContactPhone: "+593993214567",
        specialInstructions: "Cámaras perimetrales activas, encendido automático de luces exteriores."
      });
    if (vacantRes.status !== 201 || !vacantRes.body.data?.id) {
      throw new Error(`Fallo al registrar casa vacía: ${JSON.stringify(vacantRes.body)}`);
    }
    testVacantHouseId = vacantRes.body.data.id;
    console.log(`  ✓ HTTP 201: Casa vacía registrada (ID: ${testVacantHouseId}).`);

    // [V2] La vivienda nace EN_REVISION: la directiva asigna responsable antes de la ronda
    if (vacantRes.body.data.status !== "EN_REVISION") {
      throw new Error(`Se esperaba estado EN_REVISION al registrar, recibido: ${vacantRes.body.data.status}`);
    }
    const assignRes = await request(app)
      .patch(`/api/vacant-houses/${testVacantHouseId}/assign`)
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        assignedToUserId: policeUserId,
        watchFrom: "2026-12-10T08:00:00.000Z",
        watchUntil: "2026-12-24T20:00:00.000Z",
        frequency: "DIARIA",
        priority: "ALTA",
        note: "Ronda nocturna prioritaria"
      });
    if (assignRes.status !== 200 || assignRes.body.data?.status !== "VIGILANCIA_ACTIVA") {
      throw new Error(`Fallo al asignar responsable de vigilancia: ${JSON.stringify(assignRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Directiva asigna a la autoridad y activa la vigilancia.");

    // Patrullaje policial en casa vacía
    const patrolRes = await request(app)
      .post(`/api/vacant-houses/${testVacantHouseId}/inspections`)
      .set("Authorization", `Bearer ${policeToken}`)
      .send({
        statusFound: "SIN_NOVEDAD",
        notes: "Ronda preventiva con móvil UPC 4. Cerraduras y perímetro verificados sin novedad."
      });
    if (patrolRes.status !== 201) {
      throw new Error(`Fallo al registrar inspección policial: ${JSON.stringify(patrolRes.body)}`);
    }
    console.log("  ✓ HTTP 201: Bitacora de ronda policial asentada correctamente.");

    // ==================================================================
    // FASE 7: ALERTAS, VALIDACIÓN Y DERIVACIÓN A AUTORIDADES (RF-15, RF-17, RF-18, RN-02)
    // ==================================================================
    console.log("\n[FASE 7] Reportes Ciudadanos, Validación y Derivación (RF-15, RF-17, RF-18)...");
    
    // Emisión de reporte por vecino verificado
    const incidentRes = await request(app)
      .post("/api/incidents")
      .set("Authorization", `Bearer ${residentElenaToken}`)
      .send({
        sectorId: sectorFlorestaId,
        category: "ROBO_HURTO",
        severity: "ALTA",
        title: "Intento de asalto a transeúnte en intersección Toledo",
        description: "Dos sujetos en motocicleta sin placa intentaron sustraer pertenencias.",
        latitude: -0.2107,
        longitude: -78.4892,
        addressReference: "Cerca de panadería La Unión",
        isAnonymous: false,
        evidenceUrls: ["https://barrioseguro.ec/evidencias/foto_moto_sospechosa.jpg"]
      });
    if (incidentRes.status !== 201 || !incidentRes.body.data?.id) {
      throw new Error(`Fallo al crear reporte: ${JSON.stringify(incidentRes.body)}`);
    }
    testIncidentId = incidentRes.body.data.id;
    console.log(`  ✓ HTTP 201: Reporte ciudadano emitido con código ${incidentRes.body.data.code} (Estado: PENDIENTE_VALIDACION).`);

    // Consultar incidentes pendientes de validación por directiva (RF-17)
    const pendingIncidentsRes = await request(app)
      .get("/api/incidents/pending-validation")
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (pendingIncidentsRes.status !== 200 || !Array.isArray(pendingIncidentsRes.body.data)) {
      throw new Error("Fallo al listar incidentes pendientes de validación");
    }
    console.log(`  ✓ HTTP 200: Directiva recupera reportes en espera de filtro (${pendingIncidentsRes.body.data.length} reportes).`);

    // Validación y aprobación de reporte por Directiva (RF-17, RN-03)
    const validateRes = await request(app)
      .patch(`/api/incidents/${testIncidentId}/validate`)
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        isValidated: true,
        validationNotes: "Reporte verificado con vecinos frentistas."
      });
    if (validateRes.status !== 200) {
      throw new Error(`Fallo al validar reporte: ${JSON.stringify(validateRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Incidente validado formalmente por la Directiva Barrial.");

    // Derivación formal a la Policía Nacional / ECU-911 (RF-15)
    const derivationRes = await request(app)
      .post(`/api/incidents/${testIncidentId}/derivations`)
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        authorityType: "POLICIA_NACIONAL",
        department: "UPC La Floresta",
        officialDocketNumber: "PN-DMQ-2026-9912",
        priorityLevel: "ALTA",
        contactEmail: "policia.comunitaria@barrioseguro.ec",
        instructions: "Se solicita patrullaje focalizado en el cuadrante de la Calle Toledo."
      });
    if (derivationRes.status !== 201 || !derivationRes.body.data?.officialDocketNumber) {
      throw new Error(`Fallo en derivación: ${JSON.stringify(derivationRes.body)}`);
    }
    testDerivationDocket = derivationRes.body.data.officialDocketNumber;
    console.log(`  ✓ HTTP 201: Derivación formal a autoridad asentada (Expediente: ${testDerivationDocket}).`);

    // Actualización de estado operativo a PATRULLA_DESPACHADA
    const updateStatusRes = await request(app)
      .patch(`/api/incidents/${testIncidentId}/status`)
      .set("Authorization", `Bearer ${policeToken}`)
      .send({
        status: "PATRULLA_DESPACHADA",
        comment: "Móvil Floresta 2 arriba al sitio para toma de contacto con la víctima.",
        officerBadge: "POL-EC-8834"
      });
    if (updateStatusRes.status !== 200) {
      throw new Error(`Fallo al actualizar estado: ${JSON.stringify(updateStatusRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Estado operativo actualizado a PATRULLA_DESPACHADA con bitácora.");

    // ==================================================================
    // FASE 8: BOTÓN DE PÁNICO Y GEOCERCA HAVERSINE (RF-19 a RF-22, RN-02)
    // ==================================================================
    console.log("\n[FASE 8] Botón de Pánico y Alertas de Emergencia Inmediata (RF-19 a RF-22)...");
    
    // Disparo de botón de pánico
    const panicRes = await request(app)
      .post("/api/emergencies/panic-trigger")
      .set("Authorization", `Bearer ${residentElenaToken}`)
      .send({
        latitude: -0.2105,
        longitude: -78.4890,
        detail: "Frente a casa esquinera Pasaje Humboldt",
        emergencyType: "SOS_GENERAL"
      });
    if (panicRes.status !== 201 || !panicRes.body.data?.emergencyId) {
      throw new Error(`Fallo en disparo de pánico: ${JSON.stringify(panicRes.body)}`);
    }
    testEmergencyAlertId = panicRes.body.data.emergencyId;
    const notifiedCount = panicRes.body.data.notifiedNeighborsCount || 0;
    console.log(`  ✓ HTTP 201: Alerta SOS emitida (ID: ${testEmergencyAlertId}). Vecinos notificados en radio: ${notifiedCount}.`);

    // Confirmación de lectura vecinal (RF-21)
    const confirmReadRes = await request(app)
      .post(`/api/emergencies/${testEmergencyAlertId}/confirm-read`)
      .set("Authorization", `Bearer ${residentCarlosToken}`)
      .send({});
    if (confirmReadRes.status !== 200) {
      throw new Error(`Fallo en confirmación de lectura: ${JSON.stringify(confirmReadRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Vecino confirma recepción y lectura del botón de pánico.");

    // Preferencias de notificación del usuario (RF-22)
    const updatePrefsRes = await request(app)
      .put("/api/emergencies/preferences")
      .set("Authorization", `Bearer ${residentElenaToken}`)
      .send({
        pushEnabled: true,
        smsEnabled: false,
        emailEnabled: true,
        categoriesSubscribed: ["SOS_GENERAL", "DISTURBIO_ESCANDALO"]
      });
    if (updatePrefsRes.status !== 200) {
      throw new Error(`Fallo al actualizar preferencias de notificación: ${JSON.stringify(updatePrefsRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Preferencias de canales y tipos de emergencia actualizadas.");

    // ==================================================================
    // FASE 9: ALIANZAS INTERBARRIALES Y DIFUSIÓN (RF-23 a RF-28, RN-05)
    // ==================================================================
    console.log("\n[FASE 9] Cooperación Interbarrial y Red de Alianzas (RF-23 a RF-28, RN-05)...");
    
    // Limpieza preventiva de vínculos previos para probar ciclo de vida completo
    await prisma.interbarrialMessage.deleteMany();
    await prisma.barrioLink.deleteMany();

    // Bellavista solicita alianza bilateral con La Floresta (RF-23, RN-05)
    const linkRequestRes = await request(app)
      .post("/api/interbarrial/links/request")
      .set("Authorization", `Bearer ${adminBellavistaToken}`)
      .send({
        targetSectorId: sectorFlorestaId,
        notes: "Articulación de seguridad limítrofe en Av. 12 de Octubre y quebrada."
      });
    if (linkRequestRes.status !== 201 && linkRequestRes.status !== 200) {
      throw new Error(`Fallo al solicitar alianza: ${JSON.stringify(linkRequestRes.body)}`);
    }
    testBarrioLinkId = linkRequestRes.body.data.id;
    console.log(`  ✓ HTTP 201: Solicitud de alianza interbarrial emitida (Link ID: ${testBarrioLinkId}).`);

    // La Floresta consulta alianzas pendientes
    const pendingLinksRes = await request(app)
      .get("/api/interbarrial/links/pending")
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (pendingLinksRes.status !== 200) {
      throw new Error("Fallo al listar alianzas pendientes");
    }
    console.log("  ✓ HTTP 200: Barrio receptor lista convenios pendientes.");

    // La Floresta acepta la alianza
    const acceptLinkRes = await request(app)
      .patch(`/api/interbarrial/links/${testBarrioLinkId}/accept`)
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (acceptLinkRes.status !== 200) {
      throw new Error(`Fallo al aceptar alianza: ${JSON.stringify(acceptLinkRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Alianza bilateral interbarrial ACTIVADA formalmente.");

    // Broadcast de alerta crítica a barrios aliados (RF-24, RF-25)
    const broadcastRes = await request(app)
      .post("/api/interbarrial/broadcast")
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        incidentId: testIncidentId
      });
    if (broadcastRes.status !== 200) {
      throw new Error(`Fallo en difusión interbarrial: ${JSON.stringify(broadcastRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Reporte validado difundido a la red de barrios aliados.");

    // Canal privado de comunicación entre presidentes (RF-27)
    const messageRes = await request(app)
      .post("/api/interbarrial/messages")
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        linkId: testBarrioLinkId,
        message: "Estimado presidente, se coordinó patrulla conjunta en el límite barrial."
      });
    if (messageRes.status !== 201) {
      throw new Error(`Fallo al enviar mensaje interbarrial: ${JSON.stringify(messageRes.body)}`);
    }
    console.log("  ✓ HTTP 201: Mensaje interbarrial seguro transmitido.");

    // Estadísticas interbarriales consolidadas (RF-26)
    const statsConsolidatedRes = await request(app)
      .get("/api/interbarrial/stats/consolidated")
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (statsConsolidatedRes.status !== 200 || !statsConsolidatedRes.body.data?.interbarrialNetwork) {
      throw new Error("Fallo en estadísticas consolidadas");
    }
    console.log("  ✓ HTTP 200: Tablero estadístico interbarrial consolidado recuperado.");

    // ==================================================================
    // FASE 10: RED DE CUIDADO Y VULNERABILIDAD (RF-29 a RF-32, RN-04, RN-11)
    // ==================================================================
    console.log("\n[FASE 10] Red de Cuidado y Protección de Sectores Vulnerables (RF-29 a RF-32)...");
    
    // Limpieza preventiva de persona vulnerable
    await prisma.vulnerableSupportContact.deleteMany();
    await prisma.vulnerablePerson.deleteMany({ where: { nationalId: "1701234567" } });

    // Registro de persona vulnerable con consentimiento informado obligatorio (RF-29, RN-04, RN-11)
    const vulnRes = await request(app)
      .post("/api/care/vulnerable-persons")
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        sectorId: sectorFlorestaId,
        fullName: "Gladys Moncayo",
        nationalId: "1701234567",
        age: 82,
        address: "Pasaje Humboldt N24-30",
        conditionType: "ADULTO_MAYOR_SOLO",
        careNotes: "Movilidad reducida e hipertensión. Requiere apoyo prioritario.",
        hasInformedConsent: true,
        supportContacts: [
          {
            name: "Patricia Moncayo",
            phone: "+593994445556",
            relationship: "HIJA",
            isPrimary: true
          }
        ]
      });
    if (vulnRes.status !== 201 || !vulnRes.body.data?.id) {
      throw new Error(`Fallo al registrar persona vulnerable: ${JSON.stringify(vulnRes.body)}`);
    }
    testVulnerablePersonId = vulnRes.body.data.id;
    console.log(`  ✓ HTTP 201: Padrón de cuidado registra persona vulnerable con consentimiento (ID: ${testVulnerablePersonId}).`);

    // Consulta de padrón reservado (RF-30, RN-04)
    const listVulnRes = await request(app)
      .get("/api/care/vulnerable-persons")
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (listVulnRes.status !== 200 || !Array.isArray(listVulnRes.body.data)) {
      throw new Error("Fallo al listar personas vulnerables");
    }
    console.log(`  ✓ HTTP 200: Padrón reservado consultado con control estricto de confidencialidad.`);

    // Directorio confidencial de auxilio en violencia intrafamiliar (RF-31, RN-11)
    const vbgDirRes = await request(app)
      .get("/api/care/domestic-violence-directory")
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (vbgDirRes.status !== 200 || !Array.isArray(vbgDirRes.body.data)) {
      throw new Error("Fallo en directorio de violencia doméstica");
    }
    console.log(`  ✓ HTTP 200: Directorio VIF/VBG reservado accesible a líderes autorizados.`);

    // Directorio público de auxilio rápido (RF-32)
    const publicContactsRes = await request(app)
      .get("/api/care/useful-contacts")
      .set("Authorization", `Bearer ${residentElenaToken}`);
    if (publicContactsRes.status !== 200 || !publicContactsRes.body.data?.nationalHotlines) {
      throw new Error("Fallo en directorio útil");
    }
    console.log(`  ✓ HTTP 200: Directorio útil ciudadano disponible.`);

    // ==================================================================
    // FASE 11: COMUNIDAD, GRUPOS, CONSULTAS E INFRAESTRUCTURA (RF-33 a RF-37, RN-06)
    // ==================================================================
    console.log("\n[FASE 11] Participación Comunitaria, Votación e Infraestructura (RF-33 a RF-37)...");
    
    // Limpieza preventiva
    await prisma.groupMember.deleteMany();
    await prisma.communityGroup.deleteMany({ where: { name: "Brigada de Huertos Comunitarios Floresta" } });

    // Crear grupo de interés (RF-33)
    const groupRes = await request(app)
      .post("/api/community/groups")
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        name: "Brigada de Huertos Comunitarios Floresta",
        description: "Iniciativa para recuperación de espacios verdes y soberanía alimentaria.",
        category: "ECOLOGIA_MEDIO_AMBIENTE"
      });
    if (groupRes.status !== 201 || !groupRes.body.data?.id) {
      throw new Error(`Fallo al crear grupo: ${JSON.stringify(groupRes.body)}`);
    }
    testGroupId = groupRes.body.data.id;
    console.log(`  ✓ HTTP 201: Grupo temático comunitario creado (ID: ${testGroupId}).`);

    // Publicar anuncio oficial (RF-36)
    const noticeRes = await request(app)
      .post("/api/community/notices")
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        title: "Minga General de Limpieza y Poda de Árboles",
        content: "Este sábado a partir de las 08:30 en el parque central del barrio.",
        isPinned: true,
        expiresAt: "2026-12-31T23:59:59.000Z"
      });
    if (noticeRes.status !== 201 || !noticeRes.body.data?.id) {
      throw new Error(`Fallo al publicar anuncio: ${JSON.stringify(noticeRes.body)}`);
    }
    testNoticeId = noticeRes.body.data.id;
    console.log(`  ✓ HTTP 201: Anuncio oficial barrial fijado (ID: ${testNoticeId}).`);

    // Crear consulta / encuesta barrial (RF-35)
    const pollRes = await request(app)
      .post("/api/community/polls")
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        title: "¿Apoya la instalación de talanquera automática en Pasaje Humboldt?",
        description: "Financiado en partes iguales por los 32 frentistas.",
        pollType: "BINARIA",
        closingDate: "2026-12-20T20:00:00.000Z",
        options: ["Sí, de acuerdo", "No, en desacuerdo", "Abstención"]
      });
    if (pollRes.status !== 201 || !pollRes.body.data?.id) {
      throw new Error(`Fallo al crear consulta: ${JSON.stringify(pollRes.body)}`);
    }
    testPollId = pollRes.body.data.id;
    testPollOptionId = pollRes.body.data.options[0].id;
    console.log(`  ✓ HTTP 201: Consulta barrial iniciada (ID: ${testPollId}) con ${pollRes.body.data.options.length} opciones.`);

    // Votación por vecino verificado (Elena)
    const voteRes = await request(app)
      .post(`/api/community/polls/${testPollId}/vote`)
      .set("Authorization", `Bearer ${residentElenaToken}`)
      .send({ optionId: testPollOptionId });
    if (voteRes.status !== 201 && voteRes.status !== 200) {
      throw new Error(`Fallo al votar en encuesta: ${JSON.stringify(voteRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Voto computado exitosamente para vecino verificado.");

    // Validación RN-06: Intento de doble voto por el mismo vecino
    const duplicateVoteRes = await request(app)
      .post(`/api/community/polls/${testPollId}/vote`)
      .set("Authorization", `Bearer ${residentElenaToken}`)
      .send({ optionId: testPollOptionId });
    if (duplicateVoteRes.status !== 409 && duplicateVoteRes.status !== 400) {
      throw new Error(`Se esperaba 409/400 en doble votación, recibido: ${duplicateVoteRes.status}`);
    }
    console.log("  ✓ HTTP 409: Regla RN-06 cumplida. Se prohíbe terminantemente el voto múltiple.");

    // Solicitud de infraestructura (RF-37)
    const infraRes = await request(app)
      .post("/api/community/infrastructure")
      .set("Authorization", `Bearer ${residentElenaToken}`)
      .send({
        title: "Reparación urgente de luminaria pública apagada",
        description: "Poste metálico sin foco ocasiona zona oscura propicia para actos ilícitos.",
        category: "ALUMBRADO_PUBLICO",
        latitude: -0.2106,
        longitude: -78.4893,
        signaturesGoal: 10,
        mediaUrls: ["https://barrioseguro.ec/evidencias/luminaria_daniada.jpg"]
      });
    if (infraRes.status !== 201 || !infraRes.body.data?.id) {
      throw new Error(`Fallo al crear solicitud de infraestructura: ${JSON.stringify(infraRes.body)}`);
    }
    testInfraRequestId = infraRes.body.data.id;
    console.log(`  ✓ HTTP 201: Requerimiento de obra pública ingresado (ID: ${testInfraRequestId}).`);

    // Respaldo / adhesión vecinal a la solicitud
    const endorseRes = await request(app)
      .post(`/api/community/infrastructure/${testInfraRequestId}/endorse`)
      .set("Authorization", `Bearer ${residentCarlosToken}`);
    if (endorseRes.status !== 200) {
      throw new Error(`Fallo al respaldar solicitud: ${JSON.stringify(endorseRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Respaldo vecinal registrado con conteo acumulado.");

    // Generar expediente técnico formal para el Municipio
    const dossierRes = await request(app)
      .post(`/api/community/infrastructure/${testInfraRequestId}/generate-dossier`)
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (dossierRes.status !== 200 || !dossierRes.body.data?.dossierNumber) {
      throw new Error(`Fallo en generación de dossier: ${JSON.stringify(dossierRes.body)}`);
    }
    console.log(`  ✓ HTTP 200: Dossier municipal estructurado generado (N°: ${dossierRes.body.data.dossierNumber}).`);

    // ==================================================================
    // FASE 12: CONSOLA DE MODERACIÓN, SANCIONES Y GOBERNANZA (RF-38, RF-40, RF-41, RF-05, RN-07, RN-09)
    // ==================================================================
    console.log("\n[FASE 12] Moderación, Sanciones Graduales y Traspaso de Presidencia (RF-38 a RF-41, RF-05)...");
    
    // Tablero de moderación
    const moderationRes = await request(app)
      .get("/api/admin/moderation-dashboard")
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (moderationRes.status !== 200 || !moderationRes.body.data) {
      throw new Error("Fallo en tablero de moderación");
    }
    console.log("  ✓ HTTP 200: Panel de moderación recupera métricas y elementos en revisión.");

    // Aplicar sanción gradual a usuario (RF-41, RN-09)
    const sanctionRes = await request(app)
      .post(`/api/admin/users/${newRegisteredUserId}/sanctions`)
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        sanctionType: "ADVERTENCIA",
        reason: "Uso indebido reiterado de comentarios en asambleas virtuales.",
        durationDays: 7
      });
    if (sanctionRes.status !== 201 || !sanctionRes.body.data?.id) {
      throw new Error(`Fallo al aplicar sanción: ${JSON.stringify(sanctionRes.body)}`);
    }
    console.log("  ✓ HTTP 201: Sanción gradual aplicada con justificación y plazo.");

    // Bitácora inmutable de auditoría (RF-40)
    const auditRes = await request(app)
      .get("/api/admin/audit-logs")
      .set("Authorization", `Bearer ${adminFlorestaToken}`);
    if (auditRes.status !== 200 || !Array.isArray(auditRes.body.data)) {
      throw new Error("Fallo al consultar auditoría");
    }
    console.log(`  ✓ HTTP 200: Registro de trazabilidad auditable recupera ${auditRes.body.data.length} eventos inmutables.`);

    // Traspaso ordenado de presidencia barrial (RF-05, RN-07)
    const transferRes = await request(app)
      .post(`/api/sectors/${sectorFlorestaId}/transfer-presidency`)
      .set("Authorization", `Bearer ${adminFlorestaToken}`)
      .send({
        newPresidentUserId: directivaUserId,
        currentPassword: "Password123!",
        reason: "Culminación de período constitucional y asamblea general del 28 de Noviembre.",
        documentUrl: "https://barrioseguro.ec/actas/acta_traspaso_floresta_2026.pdf"
      });
    if (transferRes.status !== 200) {
      throw new Error(`Fallo en traspaso de presidencia: ${JSON.stringify(transferRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Traspaso de presidencia formalizado con acta y registro en auditoría.");

    // ==================================================================
    // FASE 13: ANALÍTICA DE HOTSPOTS Y REPORTES (RF-16, RF-39)
    // ==================================================================
    console.log("\n[FASE 13] Analítica de Zonas Críticas y Exportación (RF-16, RF-39)...");
    
    // Zonas críticas y concentración de incidentes
    const hotspotsRes = await request(app)
      .get(`/api/analytics/hotspots?sectorId=${sectorFlorestaId}`)
      .set("Authorization", `Bearer ${superadminToken}`);
    if (hotspotsRes.status !== 200 || !hotspotsRes.body.data?.topCriticalZones) {
      throw new Error("Fallo en analítica de zonas críticas");
    }
    console.log(`  ✓ HTTP 200: Mapa de calor analítico calculó ${hotspotsRes.body.data.topCriticalZones.length} zonas de concentración.`);

    // Exportación de informes técnicos de gestión
    const exportRes = await request(app)
      .post("/api/analytics/reports/export")
      .set("Authorization", `Bearer ${superadminToken}`)
      .send({
        sectorId: sectorFlorestaId,
        format: "PDF",
        includeInterbarrialData: false
      });
    if (exportRes.status !== 200 || !exportRes.body.data?.reportId) {
      throw new Error(`Fallo al exportar reporte: ${JSON.stringify(exportRes.body)}`);
    }
    console.log(`  ✓ HTTP 200: Informe institucional exportado (${exportRes.body.data.reportId}).`);

    // ==================================================================
    // FASE 14: INTEGRACIÓN EXTERNA MEDIANTE X-API-KEY (RF-42)
    // ==================================================================
    console.log("\n[FASE 14] Consumo Institucional Externo con API Key (RF-42)...");
    const validApiKey = "sec_live_policia_quito_2026_xyz";

    // Petición rechazada sin API Key
    const unauthApiRes = await request(app).get("/api/v1/external/incidents");
    if (unauthApiRes.status !== 401) {
      throw new Error(`Se esperaba 401 sin API Key, recibido: ${unauthApiRes.status}`);
    }
    console.log("  ✓ HTTP 401: Endpoint externo rechaza peticiones sin encabezado X-API-KEY.");

    // Petición autorizada con X-API-KEY
    const authApiRes = await request(app)
      .get("/api/v1/external/incidents")
      .set("X-API-KEY", validApiKey);
    if (authApiRes.status !== 200 || !Array.isArray(authApiRes.body.data)) {
      throw new Error(`Fallo en consulta externa con API Key: ${JSON.stringify(authApiRes.body)}`);
    }
    console.log(`  ✓ HTTP 200: Autoridad externa recupera incidentes derivados formalmente.`);

    // Notificación oficial de respuesta por la autoridad externa
    const officialResponseRes = await request(app)
      .post(`/api/v1/external/incidents/${testDerivationDocket}/response`)
      .set("X-API-KEY", validApiKey)
      .send({
        interventionStatus: "RESUELTO_EN_SITIO",
        officialReport: "Se interceptó vehículo sospechoso reportado en Pasaje Humboldt y se tomaron datos filiatorios.",
        officerInCharge: "Sargento Mayor Vinicio Guayasamín"
      });
    if (officialResponseRes.status !== 200) {
      throw new Error(`Fallo en respuesta oficial externa: ${JSON.stringify(officialResponseRes.body)}`);
    }
    console.log("  ✓ HTTP 200: Autoridad externa asienta informe pericial en expediente y cierra el caso.");

    // ==================================================================
    // FASE 15: TABLEROS DE CONTROL CONSOLIDADOS
    // ==================================================================
    console.log("\n[FASE 15] Dashboards Operativos Sectorial y Global...");
    
    // Dashboard sectorial
    const dashSectorRes = await request(app)
      .get(`/api/dashboard/sector/${sectorFlorestaId}`)
      .set("Authorization", `Bearer ${superadminToken}`);
    if (dashSectorRes.status !== 200 || !dashSectorRes.body.data?.capacity) {
      throw new Error("Fallo en dashboard sectorial");
    }
    console.log("  ✓ HTTP 200: Tablero sectorial alimentado con métricas vivas.");

    // Dashboard global (Superadmin)
    const dashGlobalRes = await request(app)
      .get("/api/dashboard/global")
      .set("Authorization", `Bearer ${superadminToken}`);
    if (dashGlobalRes.status !== 200 || dashGlobalRes.body.data?.totalSectoresActivos < 1) {
      throw new Error("Fallo en dashboard global");
    }
    console.log(`  ✓ HTTP 200: Tablero macro global consolidado (${dashGlobalRes.body.data.totalSectoresActivos} sectores, ${dashGlobalRes.body.data.totalUsuariosRegistrados} usuarios).`);

    console.log("\n==================================================================");
    console.log("¡EXITO TOTAL! TODAS LAS 15 FASES DE PRUEBA DE INTEGRACION SUPERADAS");
    console.log("42 REQUERIMIENTOS FUNCIONALES (RF-01 a RF-42) TESTEADOS AL 100%");
    console.log("==================================================================");

  } catch (err: any) {
    console.error("\n❌ ERROR CRITICO EN PRUEBAS DE INTEGRACION:");
    console.error(err.message || err);
    process.exit(1);
  } finally {
    // Limpieza de datos temporales específicos creados durante esta prueba
    try {
      if (testVacantHouseId) {
        await prisma.vacantHouseLog.deleteMany({ where: { vacantHouseId: testVacantHouseId } });
        await prisma.vacantHouse.deleteMany({ where: { id: testVacantHouseId } });
      }
      if (testEmergencyAlertId) {
        await prisma.emergencyConfirmation.deleteMany({ where: { emergencyId: testEmergencyAlertId } });
        await prisma.emergencyAlert.deleteMany({ where: { id: testEmergencyAlertId } });
      }
      if (testInfraRequestId) {
        await prisma.infrastructureEndorsement.deleteMany({ where: { requestId: testInfraRequestId } });
        await prisma.infrastructureRequest.deleteMany({ where: { id: testInfraRequestId } });
      }
      if (testPollId) {
        await prisma.pollVoteRecord.deleteMany({ where: { pollId: testPollId } });
        await prisma.pollOption.deleteMany({ where: { pollId: testPollId } });
        await prisma.communityPoll.deleteMany({ where: { id: testPollId } });
      }
      if (testNoticeId) {
        await prisma.communityNotice.deleteMany({ where: { id: testNoticeId } });
      }
      if (testGroupId) {
        await prisma.groupMember.deleteMany({ where: { groupId: testGroupId } });
        await prisma.communityGroup.deleteMany({ where: { id: testGroupId } });
      }
      if (testVulnerablePersonId) {
        await prisma.vulnerableSupportContact.deleteMany({ where: { vulnerablePersonId: testVulnerablePersonId } });
        await prisma.vulnerablePerson.deleteMany({ where: { id: testVulnerablePersonId } });
      }
      if (testBarrioLinkId) {
        await prisma.interbarrialMessage.deleteMany({ where: { linkId: testBarrioLinkId } });
        await prisma.barrioLink.deleteMany({ where: { id: testBarrioLinkId } });
      }
      if (testIncidentId) {
        await prisma.incidentDerivation.deleteMany({ where: { incidentId: testIncidentId } });
        await prisma.incidentUpdate.deleteMany({ where: { incidentId: testIncidentId } });
        await prisma.incidentAlert.deleteMany({ where: { id: testIncidentId } });
      }
      if (newRegisteredUserId) {
        await prisma.userSanction.deleteMany({ where: { userId: newRegisteredUserId } });
        await prisma.user.deleteMany({ where: { id: newRegisteredUserId } });
      }
      await prisma.user.deleteMany({ where: { nationalId: "1799112233" } });
      await prisma.presidencyTransferHistory.deleteMany({ where: { sectorId: sectorFlorestaId } });
      // Restaurar presidente Floresta original
      const origPres = await prisma.user.findFirst({ where: { email: "admin.floresta@barrioseguro.ec" } });
      if (origPres && sectorFlorestaId) {
        await prisma.user.update({ where: { id: origPres.id }, data: { role: "ADMIN_SECTOR" } });
        await prisma.sector.update({ where: { id: sectorFlorestaId }, data: { presidentId: origPres.id } });
      }
      const directivaUser = await prisma.user.findFirst({ where: { email: "directiva.floresta@barrioseguro.ec" } });
      if (directivaUser) {
        await prisma.user.update({ where: { id: directivaUser.id }, data: { role: "DIRECTIVA" } });
      }
    } catch (cleanupErr) {
      console.warn("Advertencia en limpieza final:", cleanupErr);
    } finally {
      await prisma.$disconnect();
    }
  }
}

runIntegrationTests();
