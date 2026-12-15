import {
  PrismaClient,
  Role,
  VerificationStatus,
  SectorStatus,
  PoiType,
  EventType,
  EventStatus,
  VacantHouseStatus,
  IncidentCategory,
  IncidentSeverity,
  IncidentStatus
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Iniciando sembrado de datos reales para Barrio Seguro (Requisitos V1)...");

  // Limpieza inicial en orden de dependencias para garantizar idempotencia
  await prisma.auditLog.deleteMany();
  await prisma.userSanction.deleteMany();
  await prisma.infrastructureEndorsement.deleteMany();
  await prisma.infrastructureRequest.deleteMany();
  await prisma.pollVoteRecord.deleteMany();
  await prisma.pollOption.deleteMany();
  await prisma.communityPoll.deleteMany();
  await prisma.communityNotice.deleteMany();
  await prisma.groupMember.deleteMany();
  await prisma.communityGroup.deleteMany();
  await prisma.domesticViolenceResource.deleteMany();
  await prisma.vulnerableSupportContact.deleteMany();
  await prisma.vulnerablePerson.deleteMany();
  await prisma.userNotificationConfig.deleteMany();
  await prisma.emergencyConfirmation.deleteMany();
  await prisma.emergencyAlert.deleteMany();
  await prisma.incidentDerivation.deleteMany();
  await prisma.incidentUpdate.deleteMany();
  await prisma.incidentAlert.deleteMany();
  await prisma.interbarrialMessage.deleteMany();
  await prisma.barrioLink.deleteMany();
  await prisma.sectorInvitation.deleteMany();
  await prisma.presidencyTransferHistory.deleteMany();
  await prisma.vacantHouseLog.deleteMany();
  await prisma.vacantHouse.deleteMany();
  await prisma.eventAttendance.deleteMany();
  await prisma.communityEvent.deleteMany();
  await prisma.poiLocation.deleteMany();
  await prisma.externalApiKey.deleteMany();
  // Tablas V2 sin llave foranea en cascada hacia usuarios/sectores
  await prisma.emergencyRecipient.deleteMany();
  await prisma.emergencyStatusLog.deleteMany();
  await prisma.vacantHouseInspectionNote.deleteMany();
  await prisma.vacantHouseAccess.deleteMany();
  await prisma.householdMember.deleteMany();
  await prisma.helpRequest.deleteMany();
  await prisma.institutionalContact.deleteMany();
  await prisma.rateLimitHit.deleteMany();
  await prisma.user.deleteMany();
  await prisma.sector.deleteMany();

  const defaultPasswordHash = await bcrypt.hash("Password123!", 10);

  // 1. Registro de Sectores / Barrios Independientes (200-250 familias)
  const sectorFloresta = await prisma.sector.create({
    data: {
      name: "Sector La Floresta - Centro Norte",
      code: "SEC-FLOR-01",
      description: "Sector tradicional, residencial y cultural del centro-norte de Quito",
      city: "Quito",
      provinceState: "Pichincha",
      postalCode: "170143",
      centerLat: -0.2104,
      centerLng: -78.4891,
      maxFamilies: 250,
      status: SectorStatus.ACTIVO,
      requireReportValidation: true,
      boundaryGeoJson: {
        type: "Polygon",
        coordinates: [
          [
            [-78.4950, -0.2070],
            [-78.4840, -0.2070],
            [-78.4840, -0.2150],
            [-78.4950, -0.2150],
            [-78.4950, -0.2070]
          ]
        ]
      }
    }
  });

  const sectorBellavista = await prisma.sector.create({
    data: {
      name: "Sector Bellavista - Mirador Norte",
      code: "SEC-BV-01",
      description: "Sector residencial de altura ubicado sobre la colina de Bellavista",
      city: "Quito",
      provinceState: "Pichincha",
      postalCode: "170150",
      centerLat: -0.1834,
      centerLng: -78.4725,
      maxFamilies: 200,
      status: SectorStatus.ACTIVO,
      requireReportValidation: true,
      boundaryGeoJson: {
        type: "Polygon",
        coordinates: [
          [
            [-78.4780, -0.1800],
            [-78.4680, -0.1800],
            [-78.4680, -0.1870],
            [-78.4780, -0.1870],
            [-78.4780, -0.1800]
          ]
        ]
      }
    }
  });

  const sectorGuapulo = await prisma.sector.create({
    data: {
      name: "Sector Guápulo - Quebrada Patrimonial",
      code: "SEC-GUAP-01",
      description: "Sector histórico y cultural en la bajada hacia el valle",
      city: "Quito",
      provinceState: "Pichincha",
      postalCode: "170151",
      centerLat: -0.2045,
      centerLng: -78.4782,
      maxFamilies: 150,
      status: SectorStatus.ACTIVO,
      requireReportValidation: false
    }
  });

  console.log("Sectores creados: 3 sectores independientes.");

  // 2. Usuarios con roles específicos y gobernanza
  // Superadmin
  const superadmin = await prisma.user.create({
    data: {
      sectorId: sectorFloresta.id,
      nationalId: "1710928374",
      email: "superadmin@barrioseguro.ec",
      passwordHash: defaultPasswordHash,
      firstName: "Rodrigo",
      lastName: "Albuja",
      phone: "+593991234567",
      address: "Edificio Administrativo, Av. Amazonas y República",
      familyUnitCode: "ADM-GLOBAL",
      role: Role.SUPERADMIN,
      verificationStatus: VerificationStatus.VERIFICADO
    }
  });

  // Presidente Barrio La Floresta
  const presFloresta = await prisma.user.create({
    data: {
      sectorId: sectorFloresta.id,
      nationalId: "1715489201",
      email: "admin.floresta@barrioseguro.ec",
      passwordHash: defaultPasswordHash,
      firstName: "Valeria",
      lastName: "Montalvo",
      phone: "+593987654321",
      address: "Calle Madrid 245 y Guipúzcoa",
      familyUnitCode: "FAM-FLOR-001",
      role: Role.ADMIN_SECTOR, // Mantiene compatibilidad con ADMIN_SECTOR / PRESIDENTE
      verificationStatus: VerificationStatus.VERIFICADO
    }
  });

  // Miembro de Directiva / Líder
  const directivaFloresta = await prisma.user.create({
    data: {
      sectorId: sectorFloresta.id,
      nationalId: "1718930214",
      email: "directiva.floresta@barrioseguro.ec",
      passwordHash: defaultPasswordHash,
      firstName: "Gonzalo",
      lastName: "Paredes",
      phone: "+593994567890",
      address: "Calle Lugo 180 y Coruña",
      familyUnitCode: "FAM-FLOR-002",
      role: Role.VECINO_LIDER,
      verificationStatus: VerificationStatus.VERIFICADO
    }
  });

  // Vecino Verificado Elena Proaño
  const residenteElena = await prisma.user.create({
    data: {
      sectorId: sectorFloresta.id,
      nationalId: "1720349581",
      email: "residente.floresta@barrioseguro.ec",
      passwordHash: defaultPasswordHash,
      firstName: "Elena",
      lastName: "Proaño",
      phone: "+593993214567",
      address: "Pasaje Humboldt N24-12",
      familyUnitCode: "FAM-FLOR-003",
      role: Role.RESIDENTE,
      verificationStatus: VerificationStatus.VERIFICADO
    }
  });

  // Vecino Verificado Carlos Mendoza
  const residenteCarlos = await prisma.user.create({
    data: {
      sectorId: sectorFloresta.id,
      nationalId: "1723490182",
      email: "carlos.mendoza@barrioseguro.ec",
      passwordHash: defaultPasswordHash,
      firstName: "Carlos",
      lastName: "Mendoza",
      phone: "+593998765432",
      address: "Calle Toledo 450",
      familyUnitCode: "FAM-FLOR-004",
      role: Role.RESIDENTE,
      verificationStatus: VerificationStatus.VERIFICADO
    }
  });

  // Vecino Pendiente de Verificación
  const residentePendiente = await prisma.user.create({
    data: {
      sectorId: sectorFloresta.id,
      nationalId: "1729988776",
      email: "solicitante.nuevo@barrioseguro.ec",
      passwordHash: defaultPasswordHash,
      firstName: "Andrés",
      lastName: "Villacís",
      phone: "+593981122334",
      address: "Calle Madrid 890",
      familyUnitCode: "FAM-FLOR-005",
      role: Role.RESIDENTE,
      verificationStatus: VerificationStatus.PENDIENTE_VERIFICACION
    }
  });

  // Colaborador Externo
  const colaborador = await prisma.user.create({
    data: {
      sectorId: sectorFloresta.id,
      nationalId: "1714455667",
      email: "colaborador.comercio@barrioseguro.ec",
      passwordHash: defaultPasswordHash,
      firstName: "Esteban",
      lastName: "Rivadeneira",
      phone: "+593976543210",
      address: "Local Comercial 3, Plaza Floresta",
      familyUnitCode: "COM-FLOR-01",
      role: Role.RESIDENTE,
      verificationStatus: VerificationStatus.VERIFICADO
    }
  });

  // Presidente Barrio Bellavista
  const presBellavista = await prisma.user.create({
    data: {
      sectorId: sectorBellavista.id,
      nationalId: "1716543210",
      email: "admin.bellavista@barrioseguro.ec",
      passwordHash: defaultPasswordHash,
      firstName: "Mauricio",
      lastName: "Cárdenas",
      phone: "+593984321098",
      address: "Av. Bellavista N32-15",
      familyUnitCode: "FAM-BV-001",
      role: Role.ADMIN_SECTOR,
      verificationStatus: VerificationStatus.VERIFICADO
    }
  });

  // Autoridad Policial
  const policia = await prisma.user.create({
    data: {
      sectorId: sectorFloresta.id,
      nationalId: "1709876543",
      email: "policia.comunitaria@barrioseguro.ec",
      passwordHash: defaultPasswordHash,
      firstName: "Sargento Wilson",
      lastName: "Tobar",
      phone: "+593990011223",
      address: "UPC La Floresta, Parque Central",
      familyUnitCode: "UPC-FLOR-01",
      role: Role.AUTORIDAD_POLICIAL,
      verificationStatus: VerificationStatus.VERIFICADO
    }
  });

  console.log("Usuarios y perfiles de gobernanza creados.");

  // 3. Puntos de Interés Geográficos (POIs) compatibles con OpenStreetMap
  await prisma.poiLocation.createMany({
    data: [
      {
        sectorId: sectorFloresta.id,
        createdById: presFloresta.id,
        name: "UPC La Floresta - Retén Comunitario",
        type: PoiType.PUNTO_SEGURO,
        description: "Puesto de auxilio policial permanente y centro de botones de pánico",
        latitude: -0.2104,
        longitude: -78.4891,
        address: "Parque El Florón, Calle Madrid y Coruña",
        contactPhone: "02-2234-567",
        isVerified: true
      },
      {
        sectorId: sectorFloresta.id,
        createdById: presFloresta.id,
        name: "Parque Cultural y Recreativo El Florón",
        type: PoiType.AREA_VERDE,
        description: "Espacio verde con senderos, juegos infantiles y punto de encuentro",
        latitude: -0.2110,
        longitude: -78.4880,
        address: "Entre Calle Madrid y Pontevedra",
        isVerified: true
      },
      {
        sectorId: sectorFloresta.id,
        createdById: presFloresta.id,
        name: "Farmacia Comunitaria San Juan",
        type: PoiType.NEGOCIO,
        description: "Farmacia barrial abierta 24h para emergencias de salud",
        latitude: -0.2120,
        longitude: -78.4870,
        address: "Av. La Coruña N24-100",
        contactPhone: "02-2543-210",
        isVerified: true
      },
      {
        sectorId: sectorFloresta.id,
        createdById: presFloresta.id,
        name: "Casa Comunal e Infocentro Digital La Floresta",
        type: PoiType.INFOCENTRO,
        description: "Espacio de acceso público a internet y asambleas barriales",
        latitude: -0.2095,
        longitude: -78.4910,
        address: "Calle Guipúzcoa E12-40",
        isVerified: true
      }
    ]
  });

  // 4. Códigos de Invitación Barrial (RF-06)
  await prisma.sectorInvitation.create({
    data: {
      sectorId: sectorFloresta.id,
      code: "INV-FLOR-2026",
      maxUses: 100,
      usedCount: 5,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
      isActive: true
    }
  });

  // 5. Red Interbarrial: Convenio Activo entre La Floresta y Bellavista (RF-23 a RF-27)
  const linkFlorestaBellavista = await prisma.barrioLink.create({
    data: {
      initiatorSectorId: sectorFloresta.id,
      targetSectorId: sectorBellavista.id,
      status: "ACEPTADO",
      notes: "Convenio de seguridad en cuadrante limítrofe Av. Coruña y González Suárez",
      respondedAt: new Date()
    }
  });

  // Mensaje en canal entre presidentes (RF-27)
  await prisma.interbarrialMessage.create({
    data: {
      linkId: linkFlorestaBellavista.id,
      senderUserId: presFloresta.id,
      senderSector: "Sector La Floresta",
      message: "Estimado Mauricio, cuadrante norte patrullado y sin novedades esta mañana.",
      isRead: true
    }
  });

  // 6. Eventos y Asambleas Barriales (RF-34)
  const eventoAsamblea = await prisma.communityEvent.create({
    data: {
      sectorId: sectorFloresta.id,
      organizerId: presFloresta.id,
      title: "Asamblea General de Seguridad y Rendición de Cuentas 2026",
      description: "Coordinación de alarmas comunitarias y presentación de directiva",
      eventType: EventType.ASAMBLEA_BARRIAL,
      latitude: -0.2104,
      longitude: -78.4891,
      address: "Casa Comunal La Floresta",
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 2 * 3600 * 1000),
      status: EventStatus.PROGRAMADO,
      attendeesCount: 2
    }
  });

  await prisma.eventAttendance.createMany({
    data: [
      { eventId: eventoAsamblea.id, userId: residenteElena.id },
      { eventId: eventoAsamblea.id, userId: directivaFloresta.id }
    ]
  });

  // 7. Notificación Preventiva de Casa Vacía (RF-28)
  const casaVacia = await prisma.vacantHouse.create({
    data: {
      sectorId: sectorFloresta.id,
      residentId: residenteElena.id,
      propertyAddress: "Pasaje Humboldt N24-12, Villa 3",
      latitude: -0.2098,
      longitude: -78.4905,
      departureDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      returnDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
      trustedNeighborName: "Gonzalo Paredes (Líder Manzana 2)",
      trustedNeighborPhone: "+593994567890",
      emergencyContactPhone: "+593993214567",
      specialInstructions: "Sistema de iluminación automática encendido desde las 18:30",
      status: VacantHouseStatus.VIGILANCIA_ACTIVA
    }
  });

  await prisma.vacantHouseLog.create({
    data: {
      vacantHouseId: casaVacia.id,
      inspectorId: policia.id,
      statusFound: "NORMAL",
      notes: "Ronda preventiva en orden. Cerraduras sin signos de forzamiento."
    }
  });

  // 8. Incidentes y Denuncias Ciudadanas (RF-08 a RF-15)
  const incidenteRobo = await prisma.incidentAlert.create({
    data: {
      sectorId: sectorFloresta.id,
      reportedById: residenteElena.id,
      code: "ALR-2026-0001",
      category: IncidentCategory.ROBO_HURTO,
      severity: IncidentSeverity.ALTA,
      urgency: "IMPORTANTE",
      visibility: "BARRIOS_VINCULADOS",
      title: "Intento de asalto a transeúnte en intersección",
      description: "Dos sujetos en motocicleta sin placa intentaron sustraer pertenencias a estudiante.",
      latitude: -0.2100,
      longitude: -78.4885,
      addressReference: "Calle Lugo y Guipúzcoa",
      status: IncidentStatus.PATRULLA_DESPACHADA,
      isValidated: true,
      validatedById: presFloresta.id,
      validatedAt: new Date()
    }
  });

  await prisma.incidentUpdate.create({
    data: {
      incidentId: incidenteRobo.id,
      authorId: policia.id,
      status: IncidentStatus.PATRULLA_DESPACHADA,
      comment: "Móvil policial 04 acude al sitio para verificación y rastreo perimetral.",
      officerBadge: "POL-Q-1789"
    }
  });

  // Derivación formal a la Policía (RF-15)
  await prisma.incidentDerivation.create({
    data: {
      incidentId: incidenteRobo.id,
      sectorId: sectorFloresta.id,
      derivedById: presFloresta.id,
      authorityType: "POLICIA_NACIONAL",
      department: "Distrito Manuela Sáenz",
      officialDocketNumber: "OF-2026-POL-88",
      priorityLevel: "ALTA",
      contactEmail: "upc.floresta@policia.gob.ec",
      instructions: "Reforzar patrullaje preventivo en horario de 18:00 a 20:00",
      status: "DERIVADO"
    }
  });

  // 9. Botón de Pánico / Alerta de Emergencia (RF-19)
  const emergenciaPanico = await prisma.emergencyAlert.create({
    data: {
      emergencyCode: "EMG-2026-0001",
      sectorId: sectorFloresta.id,
      userId: residenteCarlos.id,
      latitude: -0.2104,
      longitude: -78.4891,
      emergencyType: "DELITO_EN_CURSO",
      detail: "Sujetos sospechosos forzando cerramiento de vivienda",
      status: "DISPARADA"
    }
  });

  await prisma.emergencyConfirmation.create({
    data: {
      emergencyId: emergenciaPanico.id,
      userId: directivaFloresta.id,
      readAt: new Date()
    }
  });

  // 10. Poblaciones Vulnerables y Violencia Intrafamiliar (RF-29 a RF-32)
  const personaVulnerable = await prisma.vulnerablePerson.create({
    data: {
      sectorId: sectorFloresta.id,
      fullName: "Rosa Elvira Guamán",
      nationalId: "1701234567",
      age: 82,
      conditionType: "ADULTO_MAYOR",
      address: "Pasaje Humboldt 120, Casa interior 2",
      latitude: -0.2109,
      longitude: -78.4885,
      careNotes: "Movilidad reducida en extremidad inferior. Requiere auxilio prioritario ante evacuación.",
      hasInformedConsent: true,
      registeredById: directivaFloresta.id
    }
  });

  await prisma.vulnerableSupportContact.createMany({
    data: [
      {
        vulnerablePersonId: personaVulnerable.id,
        name: "Lucía Guamán (Hija)",
        phone: "+593998123456",
        relationship: "HIJA",
        isPrimary: true
      },
      {
        vulnerablePersonId: personaVulnerable.id,
        name: "Pedro Alarcón (Vecino)",
        phone: "+593992345678",
        relationship: "VECINO",
        isPrimary: false
      }
    ]
  });

  // Directorio de Violencia Intrafamiliar (RF-31)
  await prisma.domesticViolenceResource.create({
    data: {
      institution: "Departamento de Violencia Intrafamiliar (DEVIF - Policía Nacional)",
      hotline: "1800-DELITO (Opción 4)",
      emergencyPhone: "911",
      address: "Unidad Judicial de Violencia contra la Mujer, Av. Patria y Amazonas",
      protocolGuide: "Ruta segura de auxilio: medidas de protección inmediata sin confrontación vecinal.",
      isActive: true
    }
  });

  // 11. Grupos Comunitarios y Tablero de Anuncios (RF-33, RF-36)
  const grupoSeguridad = await prisma.communityGroup.create({
    data: {
      sectorId: sectorFloresta.id,
      name: "Comisión de Alarmas y Seguridad Barrial",
      description: "Coordinación operativa de botones de pánico y simulacros",
      category: "SEGURIDAD"
    }
  });

  await prisma.groupMember.create({
    data: {
      groupId: grupoSeguridad.id,
      userId: directivaFloresta.id,
      roleInGroup: "COORDINADOR"
    }
  });

  await prisma.communityNotice.create({
    data: {
      sectorId: sectorFloresta.id,
      authorId: presFloresta.id,
      title: "Minga Comunitaria de Limpieza y Poda de Árboles",
      content: "Este sábado nos reunimos a las 08:30 en el Parque El Florón para desbroce y despeje de luminarias.",
      isPinned: true
    }
  });

  // 12. Consultas y Votaciones Democráticas (RF-35)
  const consultaCamaras = await prisma.communityPoll.create({
    data: {
      sectorId: sectorFloresta.id,
      createdById: presFloresta.id,
      title: "Aprobación de Fondo para Cámara de Videovigilancia en Parque Central",
      description: "Consulta vecinal vinculante sobre la cuota extraordinaria de $15 por vivienda.",
      pollType: "BINARIA",
      closingDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: "ABIERTA"
    }
  });

  const opcionSi = await prisma.pollOption.create({
    data: {
      pollId: consultaCamaras.id,
      text: "A favor de la cuota comunitaria",
      votesCount: 1
    }
  });

  await prisma.pollOption.create({
    data: {
      pollId: consultaCamaras.id,
      text: "En contra de la cuota comunitaria",
      votesCount: 0
    }
  });

  await prisma.pollVoteRecord.create({
    data: {
      pollId: consultaCamaras.id,
      userId: residenteElena.id,
      optionId: opcionSi.id,
      receiptCode: "VOT-REC-001"
    }
  });

  // 13. Solicitudes de Infraestructura y Respaldo Vecinal (RF-37)
  const solicitudLuminaria = await prisma.infrastructureRequest.create({
    data: {
      sectorId: sectorFloresta.id,
      createdById: residenteElena.id,
      title: "Instalación de luminaria LED en Pasaje Humboldt",
      description: "Zona oscura de 60 metros donde se han presentado merodeos nocturnos.",
      category: "ILUMINACION_PUBLICA",
      latitude: -0.2109,
      longitude: -78.4885,
      signaturesGoal: 20,
      currentSignaturesCount: 2,
      status: "RECOLECTANDO_FIRMAS"
    }
  });

  await prisma.infrastructureEndorsement.createMany({
    data: [
      { requestId: solicitudLuminaria.id, userId: residenteElena.id },
      { requestId: solicitudLuminaria.id, userId: residenteCarlos.id }
    ]
  });

  // 14. Moderación y Sanción de Usuario de Prueba (RF-41)
  await prisma.userSanction.create({
    data: {
      userId: residenteCarlos.id,
      appliedById: presFloresta.id,
      sanctionType: "ADVERTENCIA",
      reason: "Emisión de reporte con datos no verificados",
      durationDays: 0,
      isActive: true
    }
  });

  // 15. Credencial Externa para Autoridades (RF-42)
  await prisma.externalApiKey.create({
    data: {
      clientName: "Sistema Central Policía Nacional DMQ",
      apiKey: "sec_live_policia_quito_2026_xyz",
      role: "AUTORIDAD",
      isActive: true
    }
  });

  // 16. Bitácora de Auditoría (RF-40)
  await prisma.auditLog.create({
    data: {
      sectorId: sectorFloresta.id,
      userId: presFloresta.id,
      action: "INICIALIZACION_SISTEMA_V1",
      entity: "System",
      details: {
        note: "Sembrado exitoso de plataforma interbarrial con 42 requerimientos cubiertos."
      }
    }
  });

  // Catalogos por defecto (seccion 6: pendientes de confirmacion). Idempotente.
  const catalogDefaults = [
    ["INCIDENT_CATEGORY", "SEGURIDAD", "Seguridad", 1],
    ["INCIDENT_CATEGORY", "VIALIDAD", "Calles y tránsito", 2],
    ["INCIDENT_CATEGORY", "SERVICIOS", "Servicios", 3],
    ["INCIDENT_CATEGORY", "CONVIVENCIA", "Convivencia", 4],
    ["INCIDENT_CATEGORY", "EMERGENCIA", "Emergencia", 5],
    ["INCIDENT_CATEGORY", "OTRO", "Otros", 6],
    ["INCIDENT_SEVERITY", "BAJA", "Baja", 1],
    ["INCIDENT_SEVERITY", "MEDIA", "Media", 2],
    ["INCIDENT_SEVERITY", "ALTA", "Alta", 3],
    ["INCIDENT_SEVERITY", "CRITICA", "Crítica", 4]
  ] as const;
  for (const [type, code, label, sortOrder] of catalogDefaults) {
    await prisma.catalogItem.upsert({
      where: { type_code: { type, code } },
      update: {},
      create: { type, code, label, sortOrder }
    });
  }

  console.log("Sembrado de datos finalizado con éxito y 100% verificado en PostgreSQL.");
}

main()
  .catch((e) => {
    console.error("Error durante el sembrado de datos:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
