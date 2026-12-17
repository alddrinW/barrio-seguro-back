import '../../models/emergencia_models.dart';
import '../../models/validation_rules_models.dart';
import '../repositories/auth_repository.dart';
import '../repositories/emergencias_repository.dart';
import 'demo_settings.dart';

/// Implementación simulada de [EmergenciasRepository] con los datos de
/// Figma (ADM-SEG 35, 36 y 37): EM-012 crítica sin acuse y EM-011 alta en
/// atención, más una cerrada para el filtro "Cerradas".
class FakeEmergenciasRepository implements EmergenciasRepository {
  final DemoSettings settings;

  /// Reloj de las acciones nuevas (se fija en las pruebas).
  final DateTime Function() clock;

  final List<Emergencia> _items = _seed();
  ValidationRules _rules = _seedRules;

  static const String directiva = 'Directiva · Jipiro';
  static const String presidencia = 'Presidencia · Jipiro';

  FakeEmergenciasRepository({
    required this.settings,
    DateTime Function()? clock,
  }) : clock = clock ?? DateTime.now;

  Future<void> _respond() async {
    final latency = settings.latency;
    if (latency > Duration.zero) await Future<void>.delayed(latency);
    if (settings.scenario == DemoScenario.networkError) {
      throw const NetworkException();
    }
  }

  /// Contadores actuales sin latencia (para el resumen de la directiva).
  EmergenciaCounts get counts => EmergenciaCounts(
    activas: _items.where((e) => e.status.isActive).length,
    sinAcuse: _items.where((e) => e.status == EmergenciaStatus.sinAcuse).length,
    enAtencion: _items
        .where((e) => e.status == EmergenciaStatus.enAtencion)
        .length,
  );

  @override
  Future<EmergenciaList> list(EmergenciaFilter filter) async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) {
      return const EmergenciaList(items: [], counts: EmergenciaCounts.zero);
    }
    final items = _items.where(filter.matches).toList()
      ..sort((a, b) {
        final byUrgency = a.urgency.index.compareTo(b.urgency.index);
        return byUrgency != 0 ? byUrgency : b.createdAt.compareTo(a.createdAt);
      });
    return EmergenciaList(items: items, counts: counts);
  }

  @override
  Future<Emergencia> detail(String code) async {
    await _respond();
    return _find(code);
  }

  @override
  Future<Emergencia> acknowledge(String code, {String? note}) async {
    await _respond();
    final e = _find(code);
    final now = clock();
    final text = note?.trim() ?? '';
    final firstAck = e.status == EmergenciaStatus.sinAcuse;
    return _replace(
      e.copyWith(
        status: firstAck ? EmergenciaStatus.enAtencion : e.status,
        internalNotes: [...e.internalNotes, if (text.isNotEmpty) text],
        activity: [
          ...e.activity,
          if (firstAck)
            EmergenciaEvent(
              at: now,
              title: 'Recepción confirmada · En atención',
              author: e.responsible,
            ),
          if (text.isNotEmpty)
            EmergenciaEvent(
              at: now,
              title: 'Nota interna registrada',
              author: e.responsible,
            ),
        ],
      ),
    );
  }

  @override
  Future<ValidationRules> rules() async {
    await _respond();
    return _rules;
  }

  @override
  Future<ValidationRules> saveRules(ValidationRules rules) async {
    await _respond();
    final changes = _describeChanges(_rules, rules);
    if (changes.isEmpty) return _rules;
    final title = changes.length == 1
        ? changes.single
        : '${changes.length} reglas actualizadas';
    _rules = rules.copyWith(
      history: [
        RulesChange(title: title, at: clock(), author: presidencia),
        ..._rules.history,
      ],
    );
    return _rules;
  }

  Emergencia _find(String code) => _items.firstWhere((e) => e.code == code);

  Emergencia _replace(Emergencia updated) {
    final i = _items.indexWhere((e) => e.code == updated.code);
    _items[i] = updated;
    return updated;
  }

  static List<String> _describeChanges(ValidationRules a, ValidationRules b) {
    return [
      if (a.review != b.review)
        'Revisión antes de gestionar: ${b.review.label}',
      if (a.reviewers != b.reviewers) 'Roles revisores: ${b.reviewers.label}',
      if (a.reason != b.reason)
        'Motivo al aprobar o rechazar: ${b.reason.label}',
      if (a.overdue != b.overdue)
        'Aviso de revisión atrasada: ${b.overdue.label}',
      if (a.highUrgency != b.highUrgency)
        'Urgencia alta o crítica: ${b.highUrgency.label}',
      if (a.internalReason != b.internalReason)
        'Visibilidad del motivo interno: ${b.internalReason.label}',
    ];
  }

  static List<Emergencia> _seed() => [
    Emergencia(
      code: 'EM-012',
      type: 'Alerta comunitaria',
      sector: 'Norte',
      createdAt: DateTime(2026, 11, 27, 9, 18),
      urgency: EmergenciaUrgency.critica,
      status: EmergenciaStatus.sinAcuse,
      description:
          'Alerta de una persona verificada en el sector Norte. '
          'No hay adjuntos.',
      responsible: directiva,
      activity: [
        EmergenciaEvent(
          at: DateTime(2026, 11, 27, 9, 18),
          title: 'Emergencia recibida · Sin acuse',
          author: 'Sistema',
        ),
        EmergenciaEvent(
          at: DateTime(2026, 11, 27, 9, 20),
          title: 'Notificación enviada a la directiva',
          author: 'Sistema',
        ),
      ],
    ),
    Emergencia(
      code: 'EM-011',
      type: 'Incidente vial',
      sector: 'Centro',
      createdAt: DateTime(2026, 11, 27, 8, 40),
      urgency: EmergenciaUrgency.alta,
      status: EmergenciaStatus.enAtencion,
      description:
          'Choque leve reportado en la vía principal del sector Centro. '
          'Sin personas heridas informadas.',
      responsible: directiva,
      activity: [
        EmergenciaEvent(
          at: DateTime(2026, 11, 27, 8, 40),
          title: 'Emergencia recibida · Sin acuse',
          author: 'Sistema',
        ),
        EmergenciaEvent(
          at: DateTime(2026, 11, 27, 8, 52),
          title: 'Recepción confirmada · En atención',
          author: directiva,
        ),
      ],
    ),
    Emergencia(
      code: 'EM-010',
      type: 'Corte de energía',
      sector: 'Sur',
      createdAt: DateTime(2026, 11, 25, 19, 5),
      urgency: EmergenciaUrgency.media,
      status: EmergenciaStatus.cerrada,
      description: 'Corte de energía en varias viviendas del sector Sur.',
      responsible: directiva,
      activity: [
        EmergenciaEvent(
          at: DateTime(2026, 11, 25, 19, 5),
          title: 'Emergencia recibida · Sin acuse',
          author: 'Sistema',
        ),
        EmergenciaEvent(
          at: DateTime(2026, 11, 25, 21, 30),
          title: 'Emergencia cerrada',
          author: directiva,
        ),
      ],
    ),
  ];

  static final ValidationRules _seedRules = ValidationRules(
    review: ReviewRequirement.obligatoria,
    reviewers: ReviewerRoles.presidenteYDirectiva,
    reason: DecisionReason.obligatorio,
    overdue: OverdueNotice.after24h,
    highUrgency: HighUrgencyHandling.priorizar,
    internalReason: InternalReasonVisibility.soloAutorizado,
    history: [
      RulesChange(
        title: 'Revisión obligatoria activada',
        at: DateTime(2026, 11, 27, 9, 15),
        author: presidencia,
      ),
      RulesChange(
        title: 'Directiva habilitada como revisora',
        at: DateTime(2026, 11, 20, 16, 30),
        author: 'Presidencia',
      ),
    ],
  );
}
