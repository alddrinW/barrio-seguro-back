// Modelos de ADM-CUID · Cuidado y apoyo (08 / 09 / 20 / 21 / 22 / 55 / 56).

/// Evento de trazabilidad / bitácora (sin editar entradas previas).
class CareEvent {
  final String when;
  final String detail;

  const CareEvent(this.when, this.detail);
}

// ---------------------------------------------------------------------------
// 5.1 & 5.2 · Contactos institucionales y Editar contacto
// ---------------------------------------------------------------------------

enum ContactService {
  emergencias('Emergencias'),
  comunitario('Comunitario'),
  salud('Salud'),
  seguridad('Seguridad'),
  servicios('Servicios');

  final String label;
  const ContactService(this.label);
}

enum ContactAudience {
  soloDirectiva('Solo directiva'),
  publico('Público'),
  equipoApoyo('Equipo de apoyo');

  final String label;
  const ContactAudience(this.label);
}

enum ContactPriority {
  normal('Normal'),
  alta('Alta'),
  urgente('Urgente');

  final String label;
  const ContactPriority(this.label);
}

enum ContactVisibilityStatus {
  borrador('Borrador'),
  publico('Público'),
  oculto('Oculto');

  final String label;
  const ContactVisibilityStatus(this.label);
}

class InstitutionalContact {
  final String code;
  final String institution;
  final ContactService service;
  final ContactAudience audience;
  final String phone;
  final String email;
  final String scheduleAndHelp;
  final String address;
  final ContactPriority priority;
  final ContactVisibilityStatus status;
  final String officialSource;
  final String reviewedBy;
  final String reviewDate;

  const InstitutionalContact({
    required this.code,
    required this.institution,
    required this.service,
    required this.audience,
    required this.phone,
    required this.email,
    required this.scheduleAndHelp,
    required this.address,
    required this.priority,
    required this.status,
    required this.officialSource,
    required this.reviewedBy,
    required this.reviewDate,
  });

  bool get hasConfirmedPhone =>
      phone.trim().isNotEmpty && phone.trim().toLowerCase() != 'por confirmar';

  bool get hasConfirmedChannel =>
      hasConfirmedPhone ||
      (email.trim().isNotEmpty &&
          !email.trim().toLowerCase().contains('por confirmar') &&
          !email.trim().toLowerCase().contains('sin revisar'));

  bool get hasVerification =>
      officialSource.trim().isNotEmpty &&
      reviewedBy.trim().isNotEmpty &&
      reviewedBy.trim().toLowerCase() != 'pendiente de revisión' &&
      reviewDate.trim().isNotEmpty &&
      reviewDate.trim().toLowerCase() != 'selecciona fecha';

  bool get canPublish =>
      institution.trim().isNotEmpty && hasConfirmedChannel && hasVerification;

  /// Resumen de canales mostrado en la tarjeta de listado.
  String get channelsSummary {
    if (status == ContactVisibilityStatus.borrador && !hasVerification) {
      return '${service.label} · Canal sin revisar';
    }
    if (status == ContactVisibilityStatus.oculto && !hasVerification) {
      return '${service.label} · Canal sin revisar';
    }
    final parts = <String>[service.label];
    if (hasConfirmedPhone) parts.add(phone.trim());
    if (email.trim().isNotEmpty) parts.add(email.trim());
    return parts.join(' · ');
  }

  InstitutionalContact copyWith({
    String? institution,
    ContactService? service,
    ContactAudience? audience,
    String? phone,
    String? email,
    String? scheduleAndHelp,
    String? address,
    ContactPriority? priority,
    ContactVisibilityStatus? status,
    String? officialSource,
    String? reviewedBy,
    String? reviewDate,
  }) {
    return InstitutionalContact(
      code: code,
      institution: institution ?? this.institution,
      service: service ?? this.service,
      audience: audience ?? this.audience,
      phone: phone ?? this.phone,
      email: email ?? this.email,
      scheduleAndHelp: scheduleAndHelp ?? this.scheduleAndHelp,
      address: address ?? this.address,
      priority: priority ?? this.priority,
      status: status ?? this.status,
      officialSource: officialSource ?? this.officialSource,
      reviewedBy: reviewedBy ?? this.reviewedBy,
      reviewDate: reviewDate ?? this.reviewDate,
    );
  }
}

class ContactCounts {
  final int total;
  final int publico;
  final int borrador;
  final int oculto;

  const ContactCounts({
    required this.total,
    required this.publico,
    required this.borrador,
    required this.oculto,
  });
}

class ContactFilter {
  final String query;
  final ContactVisibilityStatus? visibility;

  const ContactFilter({this.query = '', this.visibility});

  ContactFilter copyWith({
    String? query,
    ContactVisibilityStatus? Function()? visibility,
  }) {
    return ContactFilter(
      query: query ?? this.query,
      visibility: visibility != null ? visibility() : this.visibility,
    );
  }
}

class ContactPage {
  final List<InstitutionalContact> items;
  final int total;
  final int page;
  final int pageCount;

  const ContactPage({
    required this.items,
    required this.total,
    required this.page,
    required this.pageCount,
  });
}

// ---------------------------------------------------------------------------
// 5.3, 5.4 & 5.5 · Solicitudes de vigilancia, Asignación e Inspección
// ---------------------------------------------------------------------------

enum WatchStatus {
  pendiente('Pendiente'),
  activa('Activa'),
  correccion('Corrección'),
  finalizada('Finalizada'),
  rechazada('Rechazada');

  final String label;
  const WatchStatus(this.label);
}

enum WatchFrequency {
  porTurno('Una inspección por turno'),
  dosDiarias('Dos inspecciones diarias'),
  nocturna('Ronda nocturna');

  final String label;
  const WatchFrequency(this.label);
}

enum InspectionResult {
  sinNovedades('Sin novedades'),
  novedadMenor('Novedad menor'),
  requiereAtencion('Requiere atención');

  final String label;
  const InspectionResult(this.label);
}

class WatchAgentOption {
  final String code;
  final String label;
  final bool authorized;

  const WatchAgentOption({
    required this.code,
    required this.label,
    required this.authorized,
  });
}

const List<WatchAgentOption> watchAgentOptions = [
  WatchAgentOption(
    code: 'POL-001',
    label: 'POL-001 · Autorizado por el titular',
    authorized: true,
  ),
  WatchAgentOption(
    code: 'POL-002',
    label: 'POL-002 · Autorizado por el titular',
    authorized: true,
  ),
  WatchAgentOption(
    code: 'SIN-001',
    label: 'SIN-001 · Permiso vencido',
    authorized: false,
  ),
];

class WatchInspection {
  final String code;
  final String watchCode;
  final String inspectorCode;
  final String visitedAt;
  final InspectionResult result;
  final String reviewedArea;
  final String findings;
  final String? evidencePhotoLabel;
  final String nextReview;
  final bool isDraft;

  const WatchInspection({
    required this.code,
    required this.watchCode,
    required this.inspectorCode,
    required this.visitedAt,
    required this.result,
    required this.reviewedArea,
    required this.findings,
    this.evidencePhotoLabel,
    required this.nextReview,
    this.isDraft = false,
  });

  WatchInspection copyWith({
    String? visitedAt,
    InspectionResult? result,
    String? reviewedArea,
    String? findings,
    String? Function()? evidencePhotoLabel,
    String? nextReview,
    bool? isDraft,
  }) {
    return WatchInspection(
      code: code,
      watchCode: watchCode,
      inspectorCode: inspectorCode,
      visitedAt: visitedAt ?? this.visitedAt,
      result: result ?? this.result,
      reviewedArea: reviewedArea ?? this.reviewedArea,
      findings: findings ?? this.findings,
      evidencePhotoLabel: evidencePhotoLabel != null
          ? evidencePhotoLabel()
          : this.evidencePhotoLabel,
      nextReview: nextReview ?? this.nextReview,
      isDraft: isDraft ?? this.isDraft,
    );
  }
}

class WatchRequest {
  final String code;
  final String sectorLabel;
  final String? assignedAgentCode;
  final WatchStatus status;
  final String fromDateTime;
  final String toDateTime;
  final WatchFrequency frequency;
  final ContactPriority priority;
  final String visitNote;
  final bool holderAuthActive;
  final List<CareEvent> history;
  final List<WatchInspection> inspections;

  const WatchRequest({
    required this.code,
    required this.sectorLabel,
    this.assignedAgentCode,
    required this.status,
    required this.fromDateTime,
    required this.toDateTime,
    required this.frequency,
    required this.priority,
    required this.visitNote,
    this.holderAuthActive = true,
    required this.history,
    this.inspections = const [],
  });

  String get subtitleSummary {
    final agentPart = assignedAgentCode == null
        ? 'Sin asignar'
        : 'Agente $assignedAgentCode';
    return 'Privado · $agentPart · ${status.label}';
  }

  WatchRequest copyWith({
    String? Function()? assignedAgentCode,
    WatchStatus? status,
    String? fromDateTime,
    String? toDateTime,
    WatchFrequency? frequency,
    ContactPriority? priority,
    String? visitNote,
    bool? holderAuthActive,
    List<CareEvent>? history,
    List<WatchInspection>? inspections,
  }) {
    return WatchRequest(
      code: code,
      sectorLabel: sectorLabel,
      assignedAgentCode: assignedAgentCode != null
          ? assignedAgentCode()
          : this.assignedAgentCode,
      status: status ?? this.status,
      fromDateTime: fromDateTime ?? this.fromDateTime,
      toDateTime: toDateTime ?? this.toDateTime,
      frequency: frequency ?? this.frequency,
      priority: priority ?? this.priority,
      visitNote: visitNote ?? this.visitNote,
      holderAuthActive: holderAuthActive ?? this.holderAuthActive,
      history: history ?? this.history,
      inspections: inspections ?? this.inspections,
    );
  }
}

class WatchCounts {
  final int total;
  final int activas;
  final int porAsignar;
  final int finalizadas;

  const WatchCounts({
    required this.total,
    required this.activas,
    required this.porAsignar,
    required this.finalizadas,
  });
}

class WatchFilter {
  final String query;
  final WatchStatus? status;
  final String? agentFilter; // null = Coordinación autorizada (todos)

  const WatchFilter({this.query = '', this.status, this.agentFilter});

  WatchFilter copyWith({
    String? query,
    WatchStatus? Function()? status,
    String? Function()? agentFilter,
  }) {
    return WatchFilter(
      query: query ?? this.query,
      status: status != null ? status() : this.status,
      agentFilter: agentFilter != null ? agentFilter() : this.agentFilter,
    );
  }
}

class WatchPage {
  final List<WatchRequest> items;
  final int total;
  final int page;
  final int pageCount;

  const WatchPage({
    required this.items,
    required this.total,
    required this.page,
    required this.pageCount,
  });
}

// ---------------------------------------------------------------------------
// 5.6 & 5.7 · Registro reservado de apoyo y Red de apoyo autorizada
// ---------------------------------------------------------------------------

enum SupportPermissionStatus {
  valido('Permiso válido'),
  pendiente('Permiso pendiente'),
  retirado('Permiso retirado');

  final String label;
  const SupportPermissionStatus(this.label);
}

enum SupportScope {
  coordinacion('Coordinación · Gestionar este apoyo'),
  acompanamiento('Acompañamiento · Ver datos mínimos'),
  soloCoordinacion('Solo coordinación del apoyo');

  final String label;
  const SupportScope(this.label);
}

class AuthorizedSupportMember {
  final String id;
  final String name;
  final SupportScope scope;
  final String accessUntil;
  final bool active;

  const AuthorizedSupportMember({
    required this.id,
    required this.name,
    required this.scope,
    required this.accessUntil,
    this.active = true,
  });

  AuthorizedSupportMember copyWith({bool? active}) {
    return AuthorizedSupportMember(
      id: id,
      name: name,
      scope: scope,
      accessUntil: accessUntil,
      active: active ?? this.active,
    );
  }
}

class SupportRecord {
  final String code;
  final String personName;
  final String supportNeeded;
  final String preferredContact;
  final String meetingPlace;
  final bool permissionGranted;
  final String permissionProof;
  final String permissionGrantedBy;
  final String permissionExpiresAt;
  final String permissionGrantedAt;
  final SupportPermissionStatus status;
  final List<AuthorizedSupportMember> members;
  final List<CareEvent> permissionLog;

  const SupportRecord({
    required this.code,
    required this.personName,
    required this.supportNeeded,
    required this.preferredContact,
    required this.meetingPlace,
    required this.permissionGranted,
    required this.permissionProof,
    required this.permissionGrantedBy,
    required this.permissionExpiresAt,
    required this.permissionGrantedAt,
    required this.status,
    required this.members,
    required this.permissionLog,
  });

  bool get canOpenNetwork => status == SupportPermissionStatus.valido;

  String get statusMeta {
    switch (status) {
      case SupportPermissionStatus.valido:
        return 'Permiso válido · Acceso restringido';
      case SupportPermissionStatus.pendiente:
        return 'Permiso pendiente · Sin activar';
      case SupportPermissionStatus.retirado:
        return 'Permiso retirado · Sin acceso';
    }
  }

  SupportRecord copyWith({
    String? personName,
    String? supportNeeded,
    String? preferredContact,
    String? meetingPlace,
    bool? permissionGranted,
    String? permissionProof,
    String? permissionGrantedBy,
    String? permissionExpiresAt,
    String? permissionGrantedAt,
    SupportPermissionStatus? status,
    List<AuthorizedSupportMember>? members,
    List<CareEvent>? permissionLog,
  }) {
    return SupportRecord(
      code: code,
      personName: personName ?? this.personName,
      supportNeeded: supportNeeded ?? this.supportNeeded,
      preferredContact: preferredContact ?? this.preferredContact,
      meetingPlace: meetingPlace ?? this.meetingPlace,
      permissionGranted: permissionGranted ?? this.permissionGranted,
      permissionProof: permissionProof ?? this.permissionProof,
      permissionGrantedBy: permissionGrantedBy ?? this.permissionGrantedBy,
      permissionExpiresAt: permissionExpiresAt ?? this.permissionExpiresAt,
      permissionGrantedAt: permissionGrantedAt ?? this.permissionGrantedAt,
      status: status ?? this.status,
      members: members ?? this.members,
      permissionLog: permissionLog ?? this.permissionLog,
    );
  }
}

class SupportFilter {
  final String query;
  final SupportPermissionStatus? permission;

  const SupportFilter({this.query = '', this.permission});

  SupportFilter copyWith({
    String? query,
    SupportPermissionStatus? Function()? permission,
  }) {
    return SupportFilter(
      query: query ?? this.query,
      permission: permission != null ? permission() : this.permission,
    );
  }
}
