/// Modelos de ADM-SEG 35 · Reglas de validación. Solo Presidencia guarda
/// cambios; las reglas no afectan decisiones anteriores.
library;

/// Revisión antes de gestionar un reporte.
enum ReviewRequirement {
  obligatoria('Obligatoria'),
  opcional('Opcional');

  const ReviewRequirement(this.label);
  final String label;
}

/// Roles que pueden revisar reportes.
enum ReviewerRoles {
  presidenteYDirectiva('Presidente y Directiva'),
  soloPresidente('Solo Presidente');

  const ReviewerRoles(this.label);
  final String label;
}

/// Motivo al aprobar o rechazar.
enum DecisionReason {
  obligatorio('Obligatorio'),
  opcional('Opcional');

  const DecisionReason(this.label);
  final String label;
}

/// Cuándo avisar que una revisión está atrasada.
enum OverdueNotice {
  after12h('Después de 12 horas'),
  after24h('Después de 24 horas'),
  after48h('Después de 48 horas');

  const OverdueNotice(this.label);
  final String label;
}

/// Tratamiento de los reportes con urgencia alta o crítica.
enum HighUrgencyHandling {
  priorizar('Priorizar en la cola'),
  mismoOrden('Mismo orden que el resto');

  const HighUrgencyHandling(this.label);
  final String label;
}

/// Quién ve el motivo interno de una decisión.
enum InternalReasonVisibility {
  soloAutorizado('Solo personal autorizado'),
  directiva('Toda la directiva');

  const InternalReasonVisibility(this.label);
  final String label;
}

/// Línea de "Historial de configuración".
class RulesChange {
  final String title;
  final DateTime at;
  final String author;

  const RulesChange({
    required this.title,
    required this.at,
    required this.author,
  });
}

/// Reglas de revisión de reportes del barrio.
class ValidationRules {
  final ReviewRequirement review;
  final ReviewerRoles reviewers;
  final DecisionReason reason;
  final OverdueNotice overdue;
  final HighUrgencyHandling highUrgency;
  final InternalReasonVisibility internalReason;

  /// Más reciente primero.
  final List<RulesChange> history;

  const ValidationRules({
    required this.review,
    required this.reviewers,
    required this.reason,
    required this.overdue,
    required this.highUrgency,
    required this.internalReason,
    this.history = const [],
  });

  ValidationRules copyWith({
    ReviewRequirement? review,
    ReviewerRoles? reviewers,
    DecisionReason? reason,
    OverdueNotice? overdue,
    HighUrgencyHandling? highUrgency,
    InternalReasonVisibility? internalReason,
    List<RulesChange>? history,
  }) {
    return ValidationRules(
      review: review ?? this.review,
      reviewers: reviewers ?? this.reviewers,
      reason: reason ?? this.reason,
      overdue: overdue ?? this.overdue,
      highUrgency: highUrgency ?? this.highUrgency,
      internalReason: internalReason ?? this.internalReason,
      history: history ?? this.history,
    );
  }

  /// Compara solo los valores de las reglas (no el historial).
  bool sameValuesAs(ValidationRules other) =>
      review == other.review &&
      reviewers == other.reviewers &&
      reason == other.reason &&
      overdue == other.overdue &&
      highUrgency == other.highUrgency &&
      internalReason == other.internalReason;
}
