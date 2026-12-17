/// Modelos de ADM-SEG · Directiva y avisos. Alineados a `/incidents` del
/// backend (sin llamadas HTTP).
library;

/// Estado del aviso en lenguaje del barrio. El backend tiene más valores
/// (EMITIDA, RECIBIDO, EN_VERIFICACION…); se agrupan en estos cinco.
enum AvisoStatus { porValidar, enGestion, derivado, resuelto, rechazado }

extension AvisoStatusLabel on AvisoStatus {
  String get label {
    switch (this) {
      case AvisoStatus.porValidar:
        return 'Por validar';
      case AvisoStatus.enGestion:
        return 'En gestión';
      case AvisoStatus.derivado:
        return 'Derivado';
      case AvisoStatus.resuelto:
        return 'Resuelto';
      case AvisoStatus.rechazado:
        return 'Rechazado';
    }
  }

  /// Ya fue revisado (aprobado) y sigue abierto.
  bool get isOpenAfterReview =>
      this == AvisoStatus.enGestion || this == AvisoStatus.derivado;
  bool get isClosed =>
      this == AvisoStatus.resuelto || this == AvisoStatus.rechazado;
}

/// "Urgencia" (término del barrio; en el backend `urgency`).
enum AvisoUrgency { baja, media, alta }

extension AvisoUrgencyLabel on AvisoUrgency {
  String get label {
    switch (this) {
      case AvisoUrgency.baja:
        return 'Baja';
      case AvisoUrgency.media:
        return 'Media';
      case AvisoUrgency.alta:
        return 'Alta';
    }
  }
}

const List<String> avisoCategories = [
  'Alumbrado',
  'Limpieza',
  'Infraestructura',
  'Seguridad',
];
const List<String> avisoSectors = ['Norte', 'Centro', 'Sur'];
const List<String> avisoResponsibles = [
  'Directiva · Jipiro',
  'Comisión de obras',
];
const List<String> derivationInstitutions = [
  'Municipio · Obras públicas',
  'Municipio · Alumbrado',
  'Empresa de aseo',
  'Policía comunitaria',
];

/// Estados que la directiva puede elegir al actualizar un aviso aprobado.
const List<AvisoStatus> updatableStatuses = [
  AvisoStatus.enGestion,
  AvisoStatus.resuelto,
];

class AvisoEvent {
  final String when;
  final String text;

  const AvisoEvent(this.when, this.text);
}

class Aviso {
  final String code;
  final String title;
  final String category;
  final String sector;
  final String place;
  final DateTime createdAt;
  final AvisoUrgency urgency;
  final AvisoStatus status;
  final String description;
  final bool hasPhoto;
  final String authorLabel;
  final String suggestion;
  final String responsible;
  final String? communityNote;
  final List<AvisoEvent> history;
  final List<AvisoEvent> internalLog;

  const Aviso({
    required this.code,
    required this.title,
    required this.category,
    required this.sector,
    required this.place,
    required this.createdAt,
    required this.urgency,
    required this.status,
    required this.description,
    required this.hasPhoto,
    required this.authorLabel,
    required this.suggestion,
    required this.responsible,
    this.communityNote,
    this.history = const [],
    this.internalLog = const [],
  });

  Aviso copyWith({
    AvisoStatus? status,
    AvisoUrgency? urgency,
    String? communityNote,
    List<AvisoEvent>? history,
    List<AvisoEvent>? internalLog,
  }) {
    return Aviso(
      code: code,
      title: title,
      category: category,
      sector: sector,
      place: place,
      createdAt: createdAt,
      urgency: urgency ?? this.urgency,
      status: status ?? this.status,
      description: description,
      hasPhoto: hasPhoto,
      authorLabel: authorLabel,
      suggestion: suggestion,
      responsible: responsible,
      communityNote: communityNote ?? this.communityNote,
      history: history ?? this.history,
      internalLog: internalLog ?? this.internalLog,
    );
  }
}

/// Filtros de "Gestión de avisos". `null` = todos.
class AvisoFilter {
  final String query;
  final AvisoStatus? status;
  final String? category;
  final AvisoUrgency? urgency;
  final String? sector;
  final String? responsible;

  const AvisoFilter({
    this.query = '',
    this.status,
    this.category,
    this.urgency,
    this.sector,
    this.responsible,
  });

  /// Filtros de la hoja "Más filtros" que están activos.
  int get extraCount =>
      [urgency, category, sector, responsible].where((v) => v != null).length;

  bool get isEmpty => query.trim().isEmpty && status == null && extraCount == 0;

  AvisoFilter copyWith({
    String? query,
    AvisoStatus? Function()? status,
    String? Function()? category,
    AvisoUrgency? Function()? urgency,
    String? Function()? sector,
    String? Function()? responsible,
  }) {
    return AvisoFilter(
      query: query ?? this.query,
      status: status == null ? this.status : status(),
      category: category == null ? this.category : category(),
      urgency: urgency == null ? this.urgency : urgency(),
      sector: sector == null ? this.sector : sector(),
      responsible: responsible == null ? this.responsible : responsible(),
    );
  }
}

class AvisoPage {
  final List<Aviso> items;
  final int total;
  final int page;
  final int pageCount;

  const AvisoPage({
    required this.items,
    required this.total,
    required this.page,
    required this.pageCount,
  });
}

/// Totales del mes para la directiva.
class AvisoCounts {
  final int total;
  final int porValidar;
  final int enGestion;
  final int atendidos;

  const AvisoCounts({
    required this.total,
    required this.porValidar,
    required this.enGestion,
    required this.atendidos,
  });
}

/// Datos de "Resumen de la directiva". Solo totales donde aplica.
class DirectivaSummary {
  final String period;
  final int activeEmergencies;
  final String emergencyBreakdown;
  final String latestEmergency;
  final AvisoCounts avisos;
  final int residentsToVerify;
  final List<String> pendingResidentNames;
  final int activeWatchHouses;
  final int watchToAssign;
  final List<(String, String)> otherData;

  const DirectivaSummary({
    required this.period,
    required this.activeEmergencies,
    required this.emergencyBreakdown,
    required this.latestEmergency,
    required this.avisos,
    required this.residentsToVerify,
    required this.pendingResidentNames,
    required this.activeWatchHouses,
    required this.watchToAssign,
    required this.otherData,
  });
}
