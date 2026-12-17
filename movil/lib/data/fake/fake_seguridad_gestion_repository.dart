import '../../models/seguridad_gestion_models.dart';
import '../repositories/auth_repository.dart';
import '../repositories/seguridad_gestion_repository.dart';
import 'demo_settings.dart';

/// Implementación simulada de [SeguridadGestionRepository] con datos ficticios
/// alineados a los wireframes de Figma.
class FakeSeguridadGestionRepository implements SeguridadGestionRepository {
  final DemoSettings settings;
  final List<ResidentRequest> _requests = _seedRequests();
  final List<ManagedUser> _users = _seedUsers();
  int _activeDelta = 0;

  FakeSeguridadGestionRepository({required this.settings});

  Future<void> _respond() async {
    final latency = settings.latency;
    if (latency > Duration.zero) await Future<void>.delayed(latency);
    if (settings.scenario == DemoScenario.networkError) {
      throw const NetworkException();
    }
  }

  int get pendingRequestsCount =>
      _requests.where((r) => r.status == ResidentRequestStatus.pendiente).length;

  int get _activeUsersCount => 654 + _activeDelta;

  @override
  Future<ResidentRequestPage> listResidentRequests(
    ResidentFilter filter, {
    int page = 1,
    int pageSize = 4,
  }) async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) {
      return ResidentRequestPage(
        items: const [],
        total: 0,
        page: 1,
        pageCount: 1,
        pendingCount: pendingRequestsCount,
      );
    }

    final q = filter.query.trim().toLowerCase();
    final matches = _requests.where((r) {
      if (q.isNotEmpty &&
          !r.fullName.toLowerCase().contains(q) &&
          !r.email.toLowerCase().contains(q)) {
        return false;
      }
      if (filter.status != null && r.status != filter.status) return false;
      if (filter.verification != null &&
          r.verification != filter.verification) {
        return false;
      }
      if (filter.sector != null && r.sector != filter.sector) return false;
      if (filter.hasFamily != null && r.hasFamily != filter.hasFamily) {
        return false;
      }
      return true;
    }).toList();

    final pageCount = matches.isEmpty ? 1 : (matches.length / pageSize).ceil();
    final current = page.clamp(1, pageCount);
    final start = (current - 1) * pageSize;

    return ResidentRequestPage(
      items: matches.skip(start).take(pageSize).toList(),
      total: matches.length,
      page: current,
      pageCount: pageCount,
      pendingCount: pendingRequestsCount,
    );
  }

  @override
  Future<ResidentRequest> residentRequestDetail(String id) async {
    await _respond();
    return _requests.firstWhere((r) => r.id == id);
  }

  @override
  Future<ResidentRequest> reviewResidentRequest(
    String id, {
    required bool approve,
    required ReviewOutcome outcome,
    required String reason,
  }) async {
    await _respond();
    final idx = _requests.indexWhere((r) => r.id == id);
    final current = _requests[idx];
    final nextStatus = approve
        ? ResidentRequestStatus.aprobado
        : ResidentRequestStatus.rechazado;
    final nextVerification = approve
        ? VerificationState.confirmada
        : VerificationState.noConfirmada;
    final event = PertenenciaEvent(
      title: approve ? 'Pertenencia aprobada' : 'Solicitud rechazada',
      detail:
          '16 dic · Directiva · ${outcome.label}. Motivo: ${reason.trim()}',
    );
    final updated = current.copyWith(
      status: nextStatus,
      verification: nextVerification,
      outcome: outcome,
      decisionReason: reason.trim(),
      history: [...current.history, event],
    );
    _requests[idx] = updated;

    // Sincroniza el registro de usuario si coincide en la lista de usuarios.
    final userIdx = _users.indexWhere((u) => u.email == current.email);
    if (userIdx != -1) {
      final user = _users[userIdx];
      if (approve) {
        if (user.status != AccountStatus.activo) _activeDelta++;
        _users[userIdx] = user.copyWith(
          role: UserRole.vecinoVerificado,
          scopeLabel: 'Jipiro',
          status: AccountStatus.activo,
          lastReason: reason.trim(),
          auditLog: [
            ...user.auditLog,
            '16 dic · Aprobado como Vecino Verificado: ${reason.trim()}',
          ],
        );
      } else {
        _users[userIdx] = user.copyWith(
          status: AccountStatus.restringido,
          lastReason: reason.trim(),
          auditLog: [
            ...user.auditLog,
            '16 dic · Solicitud rechazada: ${reason.trim()}',
          ],
        );
      }
    } else if (approve) {
      _activeDelta++;
    }

    return updated;
  }

  @override
  Future<UsersOverview> listUsers(UserFilter filter) async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) {
      return UsersOverview(
        items: const [],
        activeCount: _activeUsersCount,
        pendingCount: pendingRequestsCount,
        rolesCount: 6,
      );
    }

    final q = filter.query.trim().toLowerCase();
    final matches = _users.where((u) {
      if (q.isNotEmpty &&
          !u.displayTitle.toLowerCase().contains(q) &&
          !u.email.toLowerCase().contains(q) &&
          !u.id.toLowerCase().contains(q)) {
        return false;
      }
      if (filter.role != null && u.role != filter.role) return false;
      if (filter.status != null && u.status != filter.status) return false;
      return true;
    }).toList();

    return UsersOverview(
      items: matches,
      activeCount: _activeUsersCount,
      pendingCount: pendingRequestsCount,
      rolesCount: 6,
    );
  }

  bool _isLastActiveSuperadmin(ManagedUser user) {
    if (user.role != UserRole.superadmin ||
        user.status != AccountStatus.activo) {
      return false;
    }
    final activeSuperadmins = _users
        .where(
          (u) =>
              u.role == UserRole.superadmin && u.status == AccountStatus.activo,
        )
        .length;
    return activeSuperadmins <= 1;
  }

  @override
  Future<ManagedUser> changeUserRole(
    String userId, {
    required UserRole newRole,
    required String reason,
  }) async {
    await _respond();
    final idx = _users.indexWhere((u) => u.id == userId);
    final current = _users[idx];
    if (_isLastActiveSuperadmin(current) && newRole != UserRole.superadmin) {
      throw const LastSuperadminException();
    }
    final updated = current.copyWith(
      role: newRole,
      scopeLabel: newRole.defaultScope,
      lastReason: reason.trim(),
      auditLog: [
        ...current.auditLog,
        '16 dic · Rol cambiado a ${newRole.label} (${newRole.defaultScope}): ${reason.trim()}',
      ],
    );
    _users[idx] = updated;
    return updated;
  }

  @override
  Future<ManagedUser> updateUserAccountStatus(
    String userId, {
    required AccountStatus newStatus,
    required String reason,
  }) async {
    await _respond();
    final idx = _users.indexWhere((u) => u.id == userId);
    final current = _users[idx];
    if (_isLastActiveSuperadmin(current) && newStatus != AccountStatus.activo) {
      throw const LastSuperadminException();
    }
    if (current.status == AccountStatus.activo &&
        newStatus != AccountStatus.activo) {
      _activeDelta--;
    } else if (current.status != AccountStatus.activo &&
        newStatus == AccountStatus.activo) {
      _activeDelta++;
    }
    final updated = current.copyWith(
      status: newStatus,
      lastReason: reason.trim(),
      auditLog: [
        ...current.auditLog,
        '16 dic · Estado cambiado a ${newStatus.label}: ${reason.trim()}',
      ],
    );
    _users[idx] = updated;
    return updated;
  }

  static List<ResidentRequest> _seedRequests() {
    const pendingEntries = <(String, String, int, String, String?, String)>[
      (
        'Luis Andrade',
        'luis@example.com',
        12,
        'Norte',
        'FA-042 · Andrade',
        '72 / 90 familias',
      ),
      (
        'María Vega',
        'maria@example.com',
        12,
        'Centro',
        'FA-019 · Vega',
        '58 / 75 familias',
      ),
      (
        'Diego Ruiz',
        'diego@example.com',
        11,
        'Sur',
        'FA-031 · Ruiz',
        '49 / 70 familias',
      ),
      ('Sofía León', 'sofia@example.com', 11, 'Norte', null, '72 / 90 familias'),
      (
        'Carlos Mora',
        'carlos@example.com',
        10,
        'Centro',
        'FA-051 · Mora',
        '58 / 75 familias',
      ),
      (
        'Elena Castro',
        'elena@example.com',
        10,
        'Sur',
        'FA-063 · Castro',
        '49 / 70 familias',
      ),
      ('Jorge Silva', 'jorge@example.com', 9, 'Norte', null, '72 / 90 familias'),
      (
        'Paola Jiménez',
        'paola@example.com',
        9,
        'Centro',
        'FA-074 · Jiménez',
        '58 / 75 familias',
      ),
      (
        'Mateo Paredes',
        'mateo@example.com',
        8,
        'Norte',
        'FA-081 · Paredes',
        '72 / 90 familias',
      ),
      ('Lucía Ortiz', 'lucia@example.com', 8, 'Sur', null, '49 / 70 familias'),
      (
        'Andrés Cueva',
        'andres@example.com',
        7,
        'Centro',
        'FA-092 · Cueva',
        '58 / 75 familias',
      ),
      (
        'Valeria Núñez',
        'valeria@example.com',
        7,
        'Norte',
        'FA-095 · Núñez',
        '72 / 90 familias',
      ),
    ];

    final list = <ResidentRequest>[
      for (var i = 0; i < pendingEntries.length; i++)
        ResidentRequest(
          id: 'SOL-${(i + 1).toString().padLeft(3, '0')}',
          fullName: pendingEntries[i].$1,
          email: pendingEntries[i].$2,
          createdAt: DateTime(2026, 11, pendingEntries[i].$3),
          community: 'Jipiro',
          declaredCode: 'JIP-2026',
          verification: VerificationState.pendiente,
          familyLabel: pendingEntries[i].$5,
          sector: pendingEntries[i].$4,
          sectorCapacity: pendingEntries[i].$6,
          status: ResidentRequestStatus.pendiente,
          history: [
            PertenenciaEvent(
              title: 'Solicitud recibida',
              detail:
                  '${pendingEntries[i].$3} nov · Sistema · La decisión registra responsable, '
                  'fecha, resultado y motivo.',
            ),
          ],
        ),
      ResidentRequest(
        id: 'SOL-013',
        fullName: 'Ana Torres',
        email: 'ana@example.com',
        createdAt: DateTime(2026, 11, 5),
        community: 'Jipiro',
        declaredCode: 'JIP-2026',
        verification: VerificationState.confirmada,
        familyLabel: 'FA-012 · Torres',
        sector: 'Norte',
        sectorCapacity: '72 / 90 familias',
        status: ResidentRequestStatus.aprobado,
        outcome: ReviewOutcome.pertenenciaConfirmada,
        decisionReason: 'Validación presencial con la directiva barrial.',
        history: const [
          PertenenciaEvent(
            title: 'Solicitud recibida',
            detail:
                '05 nov · Sistema · La decisión registra responsable, fecha, resultado y motivo.',
          ),
          PertenenciaEvent(
            title: 'Pertenencia aprobada',
            detail:
                '06 nov · Directiva · Pertenencia confirmada. Validación presencial.',
          ),
        ],
      ),
      ResidentRequest(
        id: 'SOL-014',
        fullName: 'Pedro Mena',
        email: 'pedro@example.com',
        createdAt: DateTime(2026, 11, 4),
        community: 'Jipiro',
        declaredCode: 'JIP-0000',
        verification: VerificationState.noConfirmada,
        familyLabel: null,
        sector: 'Sur',
        sectorCapacity: '49 / 70 familias',
        status: ResidentRequestStatus.rechazado,
        outcome: ReviewOutcome.noPertenece,
        decisionReason: 'El domicilio declarado corresponde a otro sector.',
        history: const [
          PertenenciaEvent(
            title: 'Solicitud recibida',
            detail:
                '04 nov · Sistema · La decisión registra responsable, fecha, resultado y motivo.',
          ),
          PertenenciaEvent(
            title: 'Solicitud rechazada',
            detail:
                '05 nov · Directiva · No pertenece al barrio. Domicilio en otro sector.',
          ),
        ],
      ),
    ];
    return list;
  }

  static List<ManagedUser> _seedUsers() => const [
    ManagedUser(
      id: 'ADM-001',
      displayTitle: 'ADM-001 · Administración',
      email: 'admin@example.com',
      role: UserRole.superadmin,
      scopeLabel: 'Global',
      status: AccountStatus.activo,
    ),
    ManagedUser(
      id: 'DIR-001',
      displayTitle: 'DIR-001 · Directiva',
      email: 'directiva@example.com',
      role: UserRole.directiva,
      scopeLabel: 'Jipiro',
      status: AccountStatus.activo,
    ),
    ManagedUser(
      id: 'POL-001',
      displayTitle: 'POL-001 · Agente',
      email: 'agente@example.com',
      role: UserRole.autoridades,
      scopeLabel: 'Asignados',
      status: AccountStatus.activo,
    ),
    ManagedUser(
      id: 'SOL-001',
      displayTitle: 'Luis Andrade',
      email: 'luis@example.com',
      role: UserRole.sinRol,
      scopeLabel: 'Su familia',
      status: AccountStatus.pendiente,
    ),
    ManagedUser(
      id: 'PRE-001',
      displayTitle: 'PRE-001 · Presidencia',
      email: 'presidencia@example.com',
      role: UserRole.presidente,
      scopeLabel: 'Jipiro',
      status: AccountStatus.activo,
    ),
    ManagedUser(
      id: 'VEC-042',
      displayTitle: 'VEC-042 · Ana Torres',
      email: 'ana@example.com',
      role: UserRole.vecinoVerificado,
      scopeLabel: 'Jipiro',
      status: AccountStatus.activo,
    ),
    ManagedUser(
      id: 'COL-001',
      displayTitle: 'COL-001 · Enlace técnico',
      email: 'enlace@example.com',
      role: UserRole.colaboradorExterno,
      scopeLabel: 'Tareas asignadas',
      status: AccountStatus.restringido,
    ),
  ];
}
