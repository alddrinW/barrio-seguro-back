/// Modelos de ADM-SEG · Moradores y usuarios (datos ficticios sin API).
library;

/// Estado de la solicitud de pertenencia al barrio.
enum ResidentRequestStatus { pendiente, aprobado, rechazado }

extension ResidentRequestStatusLabel on ResidentRequestStatus {
  String get filterLabel {
    switch (this) {
      case ResidentRequestStatus.pendiente:
        return 'Pendientes';
      case ResidentRequestStatus.aprobado:
        return 'Aprobadas';
      case ResidentRequestStatus.rechazado:
        return 'Rechazadas';
    }
  }

  String get cardLabel {
    switch (this) {
      case ResidentRequestStatus.pendiente:
        return 'Por verificar';
      case ResidentRequestStatus.aprobado:
        return 'Aprobado';
      case ResidentRequestStatus.rechazado:
        return 'Rechazado';
    }
  }

  String get detailLabel {
    switch (this) {
      case ResidentRequestStatus.pendiente:
        return 'Pendiente';
      case ResidentRequestStatus.aprobado:
        return 'Aprobado';
      case ResidentRequestStatus.rechazado:
        return 'Rechazado';
    }
  }
}

/// Estado de verificación del código comunitario declarado.
enum VerificationState { pendiente, confirmada, noConfirmada }

extension VerificationStateLabel on VerificationState {
  String get label {
    switch (this) {
      case VerificationState.pendiente:
        return 'Pendiente';
      case VerificationState.confirmada:
        return 'Confirmada';
      case VerificationState.noConfirmada:
        return 'No confirmada';
    }
  }

  String get codeDescription {
    switch (this) {
      case VerificationState.pendiente:
        return 'Pendiente de verificación';
      case VerificationState.confirmada:
        return 'Verificado';
      case VerificationState.noConfirmada:
        return 'No confirmado';
    }
  }
}

/// Resultado seleccionado por la directiva al revisar pertenencia.
enum ReviewOutcome { pertenenciaConfirmada, requiereValidacion, noPertenece }

extension ReviewOutcomeLabel on ReviewOutcome {
  String get label {
    switch (this) {
      case ReviewOutcome.pertenenciaConfirmada:
        return 'Pertenencia confirmada';
      case ReviewOutcome.requiereValidacion:
        return 'Requiere validación adicional';
      case ReviewOutcome.noPertenece:
        return 'No pertenece al barrio';
    }
  }
}

const List<String> residentSectors = ['Norte', 'Centro', 'Sur'];

class PertenenciaEvent {
  final String title;
  final String detail;

  const PertenenciaEvent({required this.title, required this.detail});
}

class ResidentRequest {
  final String id;
  final String fullName;
  final String email;
  final DateTime createdAt;
  final String community;
  final String declaredCode;
  final VerificationState verification;
  final String? familyLabel;
  final String sector;
  final String sectorCapacity;
  final ResidentRequestStatus status;
  final ReviewOutcome? outcome;
  final String? decisionReason;
  final List<PertenenciaEvent> history;

  const ResidentRequest({
    required this.id,
    required this.fullName,
    required this.email,
    required this.createdAt,
    required this.community,
    required this.declaredCode,
    required this.verification,
    required this.familyLabel,
    required this.sector,
    required this.sectorCapacity,
    required this.status,
    this.outcome,
    this.decisionReason,
    this.history = const [],
  });

  bool get hasFamily => familyLabel != null && familyLabel!.trim().isNotEmpty;

  ResidentRequest copyWith({
    VerificationState? verification,
    ResidentRequestStatus? status,
    ReviewOutcome? outcome,
    String? decisionReason,
    List<PertenenciaEvent>? history,
  }) {
    return ResidentRequest(
      id: id,
      fullName: fullName,
      email: email,
      createdAt: createdAt,
      community: community,
      declaredCode: declaredCode,
      verification: verification ?? this.verification,
      familyLabel: familyLabel,
      sector: sector,
      sectorCapacity: sectorCapacity,
      status: status ?? this.status,
      outcome: outcome ?? this.outcome,
      decisionReason: decisionReason ?? this.decisionReason,
      history: history ?? this.history,
    );
  }
}

/// Filtros de "Validar moradores". `null` = todos / todas.
class ResidentFilter {
  final String query;
  final ResidentRequestStatus? status;
  final VerificationState? verification;
  final String? sector;
  final bool? hasFamily;

  const ResidentFilter({
    this.query = '',
    this.status = ResidentRequestStatus.pendiente,
    this.verification,
    this.sector,
    this.hasFamily,
  });

  /// Filtro por defecto de la pantalla (Pendientes + Pendiente en Figma).
  const ResidentFilter.defaults()
    : query = '',
      status = ResidentRequestStatus.pendiente,
      verification = VerificationState.pendiente,
      sector = null,
      hasFamily = null;

  /// Filtro limpio ("Todos" / "Todas").
  const ResidentFilter.all()
    : query = '',
      status = null,
      verification = null,
      sector = null,
      hasFamily = null;

  ResidentFilter copyWith({
    String? query,
    ResidentRequestStatus? Function()? status,
    VerificationState? Function()? verification,
    String? Function()? sector,
    bool? Function()? hasFamily,
  }) {
    return ResidentFilter(
      query: query ?? this.query,
      status: status == null ? this.status : status(),
      verification: verification == null ? this.verification : verification(),
      sector: sector == null ? this.sector : sector(),
      hasFamily: hasFamily == null ? this.hasFamily : hasFamily(),
    );
  }
}

class ResidentRequestPage {
  final List<ResidentRequest> items;
  final int total;
  final int page;
  final int pageCount;
  final int pendingCount;

  const ResidentRequestPage({
    required this.items,
    required this.total,
    required this.page,
    required this.pageCount,
    required this.pendingCount,
  });
}

/// Roles disponibles en "Gestión de usuarios" y "Confirmar cambio de rol".
enum UserRole {
  superadmin,
  directiva,
  presidente,
  autoridades,
  vecinoVerificado,
  colaboradorExterno,
  sinRol,
}

extension UserRoleMeta on UserRole {
  String get label {
    switch (this) {
      case UserRole.superadmin:
        return 'Superadmin';
      case UserRole.directiva:
        return 'Directiva';
      case UserRole.presidente:
        return 'Presidente';
      case UserRole.autoridades:
        return 'Autoridades';
      case UserRole.vecinoVerificado:
        return 'Vecino Verificado';
      case UserRole.colaboradorExterno:
        return 'Colaborador Externo';
      case UserRole.sinRol:
        return 'Sin rol asignado';
    }
  }

  String get defaultScope {
    switch (this) {
      case UserRole.superadmin:
        return 'Global';
      case UserRole.directiva:
      case UserRole.presidente:
      case UserRole.vecinoVerificado:
        return 'Jipiro';
      case UserRole.autoridades:
        return 'Asignados';
      case UserRole.colaboradorExterno:
        return 'Tareas asignadas';
      case UserRole.sinRol:
        return 'Su familia';
    }
  }

  String get tableScope {
    switch (this) {
      case UserRole.superadmin:
        return 'Global';
      case UserRole.directiva:
      case UserRole.presidente:
        return 'Comunidad Jipiro';
      case UserRole.vecinoVerificado:
        return 'Su perfil y reportes';
      case UserRole.autoridades:
        return 'Casos asignados';
      case UserRole.colaboradorExterno:
        return 'Tareas asignadas';
      case UserRole.sinRol:
        return 'Sin alcance activo';
    }
  }

  String get addedAccess {
    switch (this) {
      case UserRole.superadmin:
        return 'Usuarios, censo y catálogos';
      case UserRole.directiva:
        return 'Censo, avisos y eventos';
      case UserRole.presidente:
        return 'Censo, reportes y eventos';
      case UserRole.autoridades:
        return 'Expedientes e inspecciones';
      case UserRole.vecinoVerificado:
        return 'Perfil, familia y reportes';
      case UserRole.colaboradorExterno:
        return 'Reportes de tarea asignada';
      case UserRole.sinRol:
        return 'Ninguno';
    }
  }

  String get excludedPermissions {
    switch (this) {
      case UserRole.superadmin:
        return 'Detalle de vigilancia';
      case UserRole.directiva:
      case UserRole.presidente:
        return 'Usuarios y roles';
      case UserRole.autoridades:
        return 'Censo y usuarios';
      case UserRole.vecinoVerificado:
        return 'Gestión comunitaria';
      case UserRole.colaboradorExterno:
        return 'Censo y vigilancia';
      case UserRole.sinRol:
        return 'Todos los módulos';
    }
  }
}

/// Estado de la cuenta en Gestión de usuarios.
enum AccountStatus { activo, pendiente, restringido, suspendido, bloqueado }

extension AccountStatusLabel on AccountStatus {
  String get label {
    switch (this) {
      case AccountStatus.activo:
        return 'Activo';
      case AccountStatus.pendiente:
        return 'Pendiente';
      case AccountStatus.restringido:
        return 'Restringido';
      case AccountStatus.suspendido:
        return 'Suspendido';
      case AccountStatus.bloqueado:
        return 'Bloqueado';
    }
  }

  bool get isInactive =>
      this == AccountStatus.suspendido || this == AccountStatus.bloqueado;
}

class ManagedUser {
  final String id;
  final String displayTitle;
  final String email;
  final UserRole role;
  final String scopeLabel;
  final AccountStatus status;
  final String? lastReason;
  final List<String> auditLog;

  const ManagedUser({
    required this.id,
    required this.displayTitle,
    required this.email,
    required this.role,
    required this.scopeLabel,
    required this.status,
    this.lastReason,
    this.auditLog = const [],
  });

  ManagedUser copyWith({
    UserRole? role,
    String? scopeLabel,
    AccountStatus? status,
    String? lastReason,
    List<String>? auditLog,
  }) {
    return ManagedUser(
      id: id,
      displayTitle: displayTitle,
      email: email,
      role: role ?? this.role,
      scopeLabel: scopeLabel ?? this.scopeLabel,
      status: status ?? this.status,
      lastReason: lastReason ?? this.lastReason,
      auditLog: auditLog ?? this.auditLog,
    );
  }
}

class UserFilter {
  final String query;
  final UserRole? role;
  final AccountStatus? status;

  const UserFilter({this.query = '', this.role, this.status});

  bool get isEmpty => query.trim().isEmpty && role == null && status == null;

  UserFilter copyWith({
    String? query,
    UserRole? Function()? role,
    AccountStatus? Function()? status,
  }) {
    return UserFilter(
      query: query ?? this.query,
      role: role == null ? this.role : role(),
      status: status == null ? this.status : status(),
    );
  }
}

class UsersOverview {
  final List<ManagedUser> items;
  final int activeCount;
  final int pendingCount;
  final int rolesCount;

  const UsersOverview({
    required this.items,
    required this.activeCount,
    required this.pendingCount,
    required this.rolesCount,
  });
}
