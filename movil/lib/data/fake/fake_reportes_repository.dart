import 'package:flutter/foundation.dart';

import '../../models/alerta_models.dart';
import '../../models/aviso_models.dart';
import '../../models/map_models.dart';
import '../../models/mi_emergencia_models.dart';
import '../../models/reporte_models.dart';
import '../repositories/auth_repository.dart';
import '../repositories/reportes_repository.dart';
import 'demo_settings.dart';

/// Implementación simulada de [ReportesRepository] con los datos de Figma
/// (MOR-REP 14, 15 y 28 a 31): JIP-023 a JIP-027, uno por estado. JIP-022 se
/// agrega para poder abrir también el estado "Falsa alarma".
class FakeReportesRepository implements ReportesRepository {
  final DemoSettings settings;

  /// Reloj de las acciones nuevas (se fija en las pruebas).
  final DateTime Function() clock;

  final List<MyReport> _items = _seed();
  final List<ResidentAlert> _alerts = _seedAlerts();
  AlertPreferences _preferences = const AlertPreferences();
  final List<MyEmergency> _emergencies = _seedEmergencies();
  int _nextEmergency = 29;
  int _nextReport = 28;
  int _nextDraft = 1;
  SavedDraft? _pending;

  FakeReportesRepository({required this.settings, DateTime Function()? clock})
    : clock = clock ?? DateTime.now;

  @override
  late final ValueNotifier<({int openReports, int unread})> counters =
      ValueNotifier(_count());

  ({int openReports, int unread}) _count() => (
    openReports: _items.where((r) => r.isOpen).length,
    unread: _alerts.where((a) => !a.isRead).length,
  );

  Future<void> _respond() async {
    final latency = settings.latency;
    if (latency > Duration.zero) await Future<void>.delayed(latency);
    if (settings.scenario == DemoScenario.networkError) {
      throw const NetworkException();
    }
  }

  @override
  Future<MyReport> submit(ReportDraft draft) async {
    await _respond();
    final now = clock();
    final report = MyReport(
      code: 'JIP-${'${_nextReport++}'.padLeft(3, '0')}',
      data: draft,
      createdAt: now,
      events: [
        ReportEvent(
          status: IncidentStatus.recibido,
          at: now,
          note: 'Aún no se revisa.',
        ),
      ],
    );
    _items.add(report);
    counters.value = _count();
    return report;
  }

  @override
  Future<MyReports> myReports(MyReportsFilter filter) async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) {
      return const MyReports(items: [], total: 0, open: 0);
    }
    return MyReports(
      items: _items.where(filter.matches).toList()
        ..sort((a, b) => b.createdAt.compareTo(a.createdAt)),
      total: _items.length,
      open: _items.where((r) => r.isOpen).length,
    );
  }

  @override
  Future<MyReport> detail(String code) async {
    await _respond();
    return _items[_indexOf(code)];
  }

  @override
  Future<MyReport> correct(String code, ReportDraft draft) async {
    await _respond();
    final index = _indexOf(code);
    if (!_items[index].canCorrect) {
      throw StateError('El aviso $code ya se está revisando.');
    }
    return _items[index] = _items[index].copyWith(data: draft);
  }

  @override
  Future<void> checkConnection() => _respond();

  @override
  SavedDraft? get pendingDraft => _pending;

  @override
  SavedDraft saveDraft(ReportDraft draft) {
    // Reintentar conserva el código del aviso que ya estaba guardado.
    return _pending = SavedDraft(
      code: _pending?.code ?? 'BOR-${'${_nextDraft++}'.padLeft(3, '0')}',
      data: draft,
      savedAt: clock(),
    );
  }

  @override
  void discardDraft() => _pending = null;

  @override
  Future<List<ResidentAlert>> alerts() async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) return const [];
    return List.of(_alerts);
  }

  @override
  Future<ResidentAlert> markAlertRead(String id) async {
    await _respond();
    final index = _alerts.indexWhere((a) => a.id == id);
    if (index < 0) throw ArgumentError.value(id, 'id', 'No existe');
    final alert = _alerts[index] = _alerts[index].markRead(clock());
    counters.value = _count();
    return alert;
  }

  @override
  Future<AlertPreferences> alertPreferences() async {
    await _respond();
    return _preferences;
  }

  @override
  Future<void> saveAlertPreferences(AlertPreferences preferences) async {
    await _respond();
    _preferences = preferences;
  }

  @override
  Future<MyEmergency> registerEmergency(String place) async {
    await _respond();
    final now = clock();
    final number = '${_nextEmergency++}'.padLeft(3, '0');
    final emergency = MyEmergency(
      code: 'EMG-$number',
      place: place,
      description: MyEmergency.describe(place),
      createdAt: now,
    );
    _emergencies.add(emergency);
    _alerts.insert(0, _emergencyAlert(number, now));
    counters.value = _count();
    return emergency;
  }

  @override
  Future<MyEmergency> emergency(String code) async {
    await _respond();
    return _emergencies.firstWhere(
      (e) => e.code == code,
      orElse: () => throw ArgumentError.value(code, 'code', 'No existe'),
    );
  }

  int _indexOf(String code) {
    final index = _items.indexWhere((r) => r.code == code);
    if (index < 0) throw ArgumentError.value(code, 'code', 'No existe');
    return index;
  }
}

/// MOR-REP 38 · Emergencia de ejemplo.
List<MyEmergency> _seedEmergencies() => [
  MyEmergency(
    code: 'EMG-028',
    place: 'Acceso norte del parque',
    description: MyEmergency.describe('Acceso norte del parque'),
    createdAt: DateTime(2026, 11, 27, 10, 25),
  ),
];

ResidentAlert _emergencyAlert(String number, DateTime at) => ResidentAlert(
  id: 'ALR-$number',
  kind: AlertKind.emergencia,
  refCode: 'EMG-$number',
  title: 'Emergencia registrada',
  message:
      'Se guardó el registro. Aún no se confirma que la ayuda esté en camino.',
  at: at,
  visibility: 'Privada, solo para ti',
);

/// MOR-REP 37 · Alertas de ejemplo.
List<ResidentAlert> _seedAlerts() => [
  _emergencyAlert('028', DateTime(2026, 11, 27, 10, 25)),
  ResidentAlert(
    id: 'ALR-027',
    kind: AlertKind.seguimiento,
    refCode: 'JIP-026',
    title: 'Aviso enviado para atención',
    message: 'Abre el historial para ver cómo va tu aviso.',
    at: DateTime(2026, 11, 27, 10, 5),
    visibility: 'Privada, solo para ti',
  ),
  ResidentAlert(
    id: 'ALR-026',
    kind: AlertKind.barrio,
    title: 'Aviso preventivo del barrio',
    message:
        'Información comunitaria de ejemplo. Consulta siempre los canales '
        'oficiales del barrio.',
    at: DateTime(2026, 11, 26, 16),
    visibility: 'Visible para Jipiro',
    readAt: DateTime(2026, 11, 26, 18),
  ),
];

const _received = ReportEvent(
  status: IncidentStatus.recibido,
  note: 'Completado',
);
const _reviewed = ReportEvent(
  status: IncidentStatus.enRevision,
  note: 'Se revisaron los datos y archivos del aviso.',
);

List<MyReport> _seed() => [
  MyReport(
    code: 'JIP-027',
    createdAt: DateTime(2026, 11, 27, 10, 20),
    data: const ReportDraft(
      category: IncidentCategory.vialidad,
      title: 'Obstáculo en paso peatonal',
      description:
          'Hay materiales que bloquean parte del paso peatonal en el acceso '
          'norte del parque.',
      urgency: AvisoUrgency.media,
      place: 'Acceso norte del parque',
      files: [
        ReportFile(
          kind: ReportFileKind.foto,
          name: 'obstaculo.jpg',
          size: '1,2 MB',
        ),
      ],
    ),
    events: const [
      ReportEvent(status: IncidentStatus.recibido, note: 'Aún no se revisa.'),
    ],
  ),
  MyReport(
    code: 'JIP-026',
    createdAt: DateTime(2026, 11, 27, 9, 40),
    data: const ReportDraft(
      category: IncidentCategory.servicios,
      title: 'Luz de la calle dañada',
      description: 'Una luz de la calle no funciona en el sector Jipiro.',
      urgency: AvisoUrgency.media,
      place: 'Sector Jipiro',
    ),
    events: [
      ReportEvent(
        status: IncidentStatus.recibido,
        at: DateTime(2026, 11, 27, 9, 40),
      ),
      ReportEvent(
        status: IncidentStatus.enRevision,
        at: DateTime(2026, 11, 27, 9, 50),
        note: 'Se revisaron los archivos.',
      ),
      ReportEvent(
        status: IncidentStatus.derivado,
        at: DateTime(2026, 11, 27, 10, 5),
        note: 'Se remitió el aviso.',
      ),
    ],
  ),
  MyReport(
    code: 'JIP-025',
    createdAt: DateTime(2026, 11, 26, 15, 30),
    data: const ReportDraft(
      category: IncidentCategory.servicios,
      title: 'Rejilla de desagüe obstruida',
      description: 'La rejilla está tapada y el agua se acumula en la calle.',
      urgency: AvisoUrgency.media,
      place: 'Sector Jipiro',
    ),
    events: const [
      _received,
      ReportEvent(
        status: IncidentStatus.enRevision,
        note: 'Se están revisando los datos y archivos.',
      ),
    ],
  ),
  MyReport(
    code: 'JIP-024',
    createdAt: DateTime(2026, 11, 24, 8, 15),
    data: const ReportDraft(
      category: IncidentCategory.servicios,
      title: 'Acumulación de residuos',
      description: 'Hay fundas de basura acumuladas junto a la vereda.',
      urgency: AvisoUrgency.media,
      place: 'Sector Jipiro',
    ),
    events: const [
      _received,
      _reviewed,
      ReportEvent(
        status: IncidentStatus.derivado,
        note: 'Se remitió el aviso.',
      ),
      ReportEvent(
        status: IncidentStatus.atendido,
        note: 'Se registró la atención del aviso.',
      ),
    ],
  ),
  MyReport(
    code: 'JIP-023',
    createdAt: DateTime(2026, 11, 23, 21, 10),
    data: const ReportDraft(
      category: IncidentCategory.comunitario,
      title: 'Ruido reportado en el parque',
      description: 'Se escucha música a alto volumen en el parque.',
      urgency: AvisoUrgency.media,
      place: 'Sector Jipiro',
    ),
    events: const [
      _received,
      _reviewed,
      ReportEvent(
        status: IncidentStatus.cerrado,
        note: 'El seguimiento de este aviso terminó.',
      ),
    ],
  ),
  MyReport(
    code: 'JIP-022',
    createdAt: DateTime(2026, 11, 20, 19, 45),
    data: const ReportDraft(
      category: IncidentCategory.seguridad,
      title: 'Alarma sonando en una vivienda',
      description: 'Una alarma suena desde hace varios minutos.',
      urgency: AvisoUrgency.media,
      place: 'Sector Jipiro',
    ),
    events: const [
      _received,
      _reviewed,
      ReportEvent(
        status: IncidentStatus.falsaAlarma,
        note: 'Se comprobó que no había un problema.',
      ),
    ],
  ),
];
