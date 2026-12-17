import '../models/security_models.dart';

abstract final class SecurityMockData {
  static const List<String> availableRoles = [
    'Superadministrador',
    'Presidencia',
    'Directiva',
    'Autoridad',
    'Morador',
  ];

  static const List<String> suspensionDurations = [
    '7 días',
    '15 días',
    '30 días',
    'Indefinido',
  ];

  static const List<String> derivationInstitutions = [
    'Policía Nacional',
    'Municipio de Loja',
    'Cuerpo de Bomberos',
    'ECU 911',
    'Empresa Eléctrica Regional',
  ];

  static const List<String> reportPriorities = [
    'Baja',
    'Media',
    'Alta',
    'Crítica',
  ];

  static List<RoleSummary> initialRoles() => const [
        RoleSummary(
          id: 'ROL-01',
          name: 'Superadministrador',
          usersCount: 2,
          description:
              'Administración técnica, auditoría de accesos y configuración global de sectores.',
          isActive: true,
          permissions: [
            RolePermissionItem(
              id: 'p1',
              label: 'Configuración global de sectores y catálogos',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p2',
              label: 'Gestionar roles, permisos y accesos',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p3',
              label: 'Validar y moderar reportes comunitarios',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p4',
              label: 'Derivar expedientes a instituciones externas',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p5',
              label: 'Consultar analíticas e historial de sanciones',
              enabled: true,
            ),
          ],
        ),
        RoleSummary(
          id: 'ROL-02',
          name: 'Presidencia',
          usersCount: 4,
          description:
              'Gobierno comunitario, validación de moradores y decisiones de moderación en el sector.',
          isActive: true,
          permissions: [
            RolePermissionItem(
              id: 'p1',
              label: 'Configuración global de sectores y catálogos',
              enabled: false,
            ),
            RolePermissionItem(
              id: 'p2',
              label: 'Gestionar usuarios y roles del barrio',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p3',
              label: 'Validar reportes antes de publicarlos',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p4',
              label: 'Derivar incidentes a autoridades oficiales',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p5',
              label: 'Aprobar eventos y convocatorias barriales',
              enabled: true,
            ),
          ],
        ),
        RoleSummary(
          id: 'ROL-03',
          name: 'Directiva',
          usersCount: 12,
          description:
              'Gestión operativa de la comunidad, revisión de avisos, vigilancia y eventos.',
          isActive: true,
          permissions: [
            RolePermissionItem(
              id: 'p1',
              label: 'Consultar información comunitaria del sector',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p2',
              label: 'Revisar reportes por validar y actualizar estado',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p3',
              label: 'Derivar incidentes con seguimiento registrado',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p4',
              label: 'Administrar solicitudes de vigilancia',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p5',
              label: 'Suspender o bloquear cuentas (requiere Presidencia)',
              enabled: false,
            ),
          ],
        ),
        RoleSummary(
          id: 'ROL-04',
          name: 'Autoridad',
          usersCount: 6,
          description:
              'Atención institucional de reportes derivados y seguimiento de emergencias del sector.',
          isActive: true,
          permissions: [
            RolePermissionItem(
              id: 'p1',
              label: 'Recibir expedientes derivados al organismo',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p2',
              label: 'Registrar respuesta operativa en incidentes',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p3',
              label: 'Consultar mapa de incidencias verificadas',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p4',
              label: 'Editar roles o cuentas de moradores',
              enabled: false,
            ),
          ],
        ),
        RoleSummary(
          id: 'ROL-05',
          name: 'Morador',
          usersCount: 1284,
          description:
              'Acceso ciudadano para consultar el mapa, emitir avisos, cuidar su hogar y participar en eventos.',
          isActive: true,
          permissions: [
            RolePermissionItem(
              id: 'p1',
              label: 'Consultar mapa de lugares seguros y avisos',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p2',
              label: 'Crear reportes ciudadanos y emergencias',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p3',
              label: 'Registrar ausencias y solicitar vigilancia',
              enabled: true,
            ),
            RolePermissionItem(
              id: 'p4',
              label: 'Confirmar asistencia a eventos comunitarios',
              enabled: true,
            ),
          ],
        ),
      ];

  static List<ManagedUser> initialUsers() => const [
        ManagedUser(
          id: 'USR-2401',
          name: 'Ana Torres',
          email: 'ana.torres@barrioseguro.ec',
          cedula: '1104567890',
          role: 'Directiva',
          sector: 'Sector 3 · Jipiro',
          status: UserAccountStatus.activo,
          lastAccess: 'Hoy, 08:42',
        ),
        ManagedUser(
          id: 'USR-2398',
          name: 'Carlos Ruiz',
          email: 'carlos.ruiz@barrioseguro.ec',
          cedula: '1106231845',
          role: 'Presidencia',
          sector: 'Todos los sectores',
          status: UserAccountStatus.activo,
          lastAccess: 'Ayer, 18:20',
        ),
        ManagedUser(
          id: 'USR-2386',
          name: 'Mariana López',
          email: 'mariana.lopez@barrioseguro.ec',
          cedula: '1105487392',
          role: 'Morador',
          sector: 'Sector 4 · Jipiro',
          status: UserAccountStatus.pendiente,
          lastAccess: 'Nunca',
        ),
        ManagedUser(
          id: 'USR-2379',
          name: 'Luis Guerrero',
          email: 'luis.guerrero@barrioseguro.ec',
          cedula: '1109871234',
          role: 'Morador',
          sector: 'Sector 5 · Jipiro',
          status: UserAccountStatus.suspendido,
          lastAccess: '12 dic. 2026',
          statusReason: 'Incumplimiento de normas de publicación en avisos.',
          suspensionDuration: '15 días',
        ),
      ];

  static List<PendingReport> initialReports() => const [
        PendingReport(
          id: 'RP-091',
          title: 'Basura acumulada en la esquina',
          category: 'Servicios',
          sector: 'Sector 2 · Av. Salvador Bustamante',
          dateLabel: 'Hoy, 10:12',
          reporterType: 'Morador verificado',
          description:
              'Acumulación de fundas junto al poste de la esquina norte desde hace dos días; obstruye el paso peatonal.',
          priority: 'Media',
          status: ReportValidationStatus.porValidar,
        ),
        PendingReport(
          id: 'RP-090',
          title: 'Vehículo abandonado sin placas',
          category: 'Seguridad',
          sector: 'Sector 4 · Calle Los Pinos',
          dateLabel: 'Hoy, 09:35',
          reporterType: 'Morador verificado',
          description:
              'Automóvil estacionado frente al parqueadero comunal durante más de 48 horas sin conductor identificado.',
          priority: 'Alta',
          status: ReportValidationStatus.enRevision,
        ),
        PendingReport(
          id: 'RP-089',
          title: 'Robo de cables de alumbrado público',
          category: 'Vialidad y energía',
          sector: 'Sector 1 · Parque Jipiro Norte',
          dateLabel: 'Ayer, 21:08',
          reporterType: 'Autoridad vecinal',
          description:
              'Tramo de tres luminarias sin energía tras corte detectado anoche en el sendero principal.',
          priority: 'Crítica',
          status: ReportValidationStatus.porValidar,
        ),
        PendingReport(
          id: 'RP-088',
          title: 'Fuga de agua en vereda principal',
          category: 'Servicios',
          sector: 'Sector 3 · Calle Las Orquídeas',
          dateLabel: 'Ayer, 15:40',
          reporterType: 'Morador verificado',
          description:
              'Filtración continua en la acera que genera encharcamiento frente a la parada de bus.',
          priority: 'Media',
          status: ReportValidationStatus.validado,
          validationNote: 'Verificado en sitio por directiva de turno.',
        ),
      ];
}
