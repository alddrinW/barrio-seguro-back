/// Modelos de ADM-SEG · Emergencias activas (36) y Detalle de emergencia (37).
/// Datos ficticios, sin llamadas HTTP.
library;

/// Urgencia de una emergencia, de mayor a menor prioridad.
enum EmergenciaUrgency { critica, alta, media }

extension EmergenciaUrgencyLabel on EmergenciaUrgency {
  String get label {
    switch (this) {
      case EmergenciaUrgency.critica:
        return 'Crítica';
      case EmergenciaUrgency.alta:
        return 'Alta';
      case EmergenciaUrgency.media:
        return 'Media';
    }
  }
}

/// Estado de atención de una emergencia.
enum EmergenciaStatus { sinAcuse, enAtencion, cerrada }

extension EmergenciaStatusLabel on EmergenciaStatus {
  String get label {
    switch (this) {
      case EmergenciaStatus.sinAcuse:
        return 'Sin acuse';
      case EmergenciaStatus.enAtencion:
        return 'En atención';
      case EmergenciaStatus.cerrada:
        return 'Cerrada';
    }
  }

  /// Sigue abierta (sin acuse o en atención).
  bool get isActive => this != EmergenciaStatus.cerrada;
}

/// Opciones del selector "Estado" de Emergencias activas.
enum EmergenciaStatusFilter { activas, sinAcuse, enAtencion, cerradas, todas }

extension EmergenciaStatusFilterX on EmergenciaStatusFilter {
  String get label {
    switch (this) {
      case EmergenciaStatusFilter.activas:
        return 'Activas';
      case EmergenciaStatusFilter.sinAcuse:
        return 'Sin acuse';
      case EmergenciaStatusFilter.enAtencion:
        return 'En atención';
      case EmergenciaStatusFilter.cerradas:
        return 'Cerradas';
      case EmergenciaStatusFilter.todas:
        return 'Todas';
    }
  }

  bool matches(EmergenciaStatus status) {
    switch (this) {
      case EmergenciaStatusFilter.activas:
        return status.isActive;
      case EmergenciaStatusFilter.sinAcuse:
        return status == EmergenciaStatus.sinAcuse;
      case EmergenciaStatusFilter.enAtencion:
        return status == EmergenciaStatus.enAtencion;
      case EmergenciaStatusFilter.cerradas:
        return status == EmergenciaStatus.cerrada;
      case EmergenciaStatusFilter.todas:
        return true;
    }
  }
}

/// Paso de "Actividad de la emergencia".
class EmergenciaEvent {
  final DateTime at;
  final String title;

  /// Quién lo registró: "Sistema" o el responsable.
  final String author;

  const EmergenciaEvent({
    required this.at,
    required this.title,
    required this.author,
  });
}

class Emergencia {
  final String code;

  /// Tipo visible en la lista, por ejemplo "Alerta comunitaria".
  final String type;
  final String sector;
  final DateTime createdAt;
  final EmergenciaUrgency urgency;
  final EmergenciaStatus status;
  final String description;
  final String responsible;
  final List<EmergenciaEvent> activity;

  /// Notas internas del equipo responsable (no se publican).
  final List<String> internalNotes;

  const Emergencia({
    required this.code,
    required this.type,
    required this.sector,
    required this.createdAt,
    required this.urgency,
    required this.status,
    required this.description,
    required this.responsible,
    this.activity = const [],
    this.internalNotes = const [],
  });

  Emergencia copyWith({
    EmergenciaStatus? status,
    List<EmergenciaEvent>? activity,
    List<String>? internalNotes,
  }) {
    return Emergencia(
      code: code,
      type: type,
      sector: sector,
      createdAt: createdAt,
      urgency: urgency,
      status: status ?? this.status,
      description: description,
      responsible: responsible,
      activity: activity ?? this.activity,
      internalNotes: internalNotes ?? this.internalNotes,
    );
  }
}

/// Filtros de Emergencias activas. `null` = todos.
class EmergenciaFilter {
  final EmergenciaUrgency? urgency;
  final EmergenciaStatusFilter status;
  final String? sector;

  const EmergenciaFilter({
    this.urgency,
    this.status = EmergenciaStatusFilter.activas,
    this.sector,
  });

  bool matches(Emergencia e) =>
      (urgency == null || e.urgency == urgency) &&
      status.matches(e.status) &&
      (sector == null || e.sector == sector);
}

/// Contadores superiores de Emergencias activas (no dependen de los filtros).
class EmergenciaCounts {
  final int activas;
  final int sinAcuse;
  final int enAtencion;

  const EmergenciaCounts({
    required this.activas,
    required this.sinAcuse,
    required this.enAtencion,
  });

  static const EmergenciaCounts zero = EmergenciaCounts(
    activas: 0,
    sinAcuse: 0,
    enAtencion: 0,
  );
}

/// Respuesta de la lista: emergencias filtradas y contadores generales.
class EmergenciaList {
  final List<Emergencia> items;
  final EmergenciaCounts counts;

  const EmergenciaList({required this.items, required this.counts});
}
