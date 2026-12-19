/// Alertas recibidas por el morador y sus preferencias (MOR-REP 37, 39 y 40).
library;

/// Tipo de alerta; define a dónde lleva su botón.
enum AlertKind {
  emergencia('Emergencia'),
  seguimiento('Seguimiento'),
  barrio('Servicios');

  final String label;
  const AlertKind(this.label);
}

class ResidentAlert {
  final String id;
  final AlertKind kind;

  /// Código del registro relacionado (`EMG-028`, `JIP-026`), si lo tiene.
  final String? refCode;
  final String title;
  final String message;
  final DateTime at;

  /// "Privada, solo para ti" o "Visible para Jipiro".
  final String visibility;

  /// `null` mientras no se ha leído.
  final DateTime? readAt;

  const ResidentAlert({
    required this.id,
    required this.kind,
    this.refCode,
    required this.title,
    required this.message,
    required this.at,
    required this.visibility,
    this.readAt,
  });

  bool get isRead => readAt != null;

  ResidentAlert markRead(DateTime at) => ResidentAlert(
    id: id,
    kind: kind,
    refCode: refCode,
    title: title,
    message: message,
    at: this.at,
    visibility: visibility,
    readAt: at,
  );
}

/// "Qué quieres recibir"
enum AlertTopic {
  misAvisos('Cambios en mis avisos'),
  emergencias('Alertas de emergencia'),
  miBarrio('Avisos de mi barrio'),
  barriosConectados('Avisos de barrios conectados');

  final String label;
  const AlertTopic(this.label);
}

/// "Dónde recibir alertas"
enum AlertChannel {
  app('En Barrio Seguro'),
  telefono('Notificaciones del teléfono'),
  correo('Correo electrónico');

  final String label;
  const AlertChannel(this.label);
}

enum AlertFrequency {
  alInstante('Al instante'),
  resumenDiario('Un resumen al día');

  final String label;
  const AlertFrequency(this.label);
}

class AlertPreferences {
  final Set<AlertTopic> topics;
  final Set<AlertChannel> channels;
  final AlertFrequency frequency;

  /// Permiso de notificaciones del teléfono (simulado).
  final bool phoneAllowed;

  const AlertPreferences({
    this.topics = const {
      AlertTopic.misAvisos,
      AlertTopic.emergencias,
      AlertTopic.miBarrio,
    },
    this.channels = const {AlertChannel.app},
    this.frequency = AlertFrequency.alInstante,
    this.phoneAllowed = false,
  });

  AlertPreferences copyWith({
    Set<AlertTopic>? topics,
    Set<AlertChannel>? channels,
    AlertFrequency? frequency,
    bool? phoneAllowed,
  }) {
    return AlertPreferences(
      topics: topics ?? this.topics,
      channels: channels ?? this.channels,
      frequency: frequency ?? this.frequency,
      phoneAllowed: phoneAllowed ?? this.phoneAllowed,
    );
  }
}
