import '../../models/interbarrial_models.dart';
import '../repositories/auth_repository.dart';
import '../repositories/interbarrial_repository.dart';
import 'demo_settings.dart';

/// Implementación simulada de [InterbarrialRepository]. Solo barrios,
/// presidencias, alertas comunitarias y totales: ningún dato personal.
class FakeInterbarrialRepository implements InterbarrialRepository {
  final DemoSettings settings;

  final List<LinkedNeighborhood> _links = [
    const LinkedNeighborhood(
      id: 'la-paz',
      name: 'La Paz',
      status: LinkStatus.vinculado,
      reason: 'Coordinar alertas preventivas.',
    ),
    const LinkedNeighborhood(
      id: 'zamora-huayco',
      name: 'Zamora Huayco',
      status: LinkStatus.vinculado,
      reason: 'Compartir alertas de alumbrado.',
    ),
    const LinkedNeighborhood(
      id: 'san-cayetano',
      name: 'San Cayetano',
      status: LinkStatus.esperando,
      reason: 'Coordinar acciones de convivencia.',
    ),
    const LinkedNeighborhood(
      id: 'el-valle',
      name: 'El Valle',
      status: LinkStatus.porRevisar,
      reason: 'Coordinar alertas preventivas y convivencia.',
    ),
  ];

  final Map<String, List<PresidencyMessage>> _messages = {
    'la-paz': [
      const PresidencyMessage(
        fromMe: false,
        presidency: 'Presidencia de La Paz',
        text: '¿Coordinamos una reunión preventiva esta semana?',
        time: '10:20',
      ),
      const PresidencyMessage(
        fromMe: true,
        presidency: 'Presidencia de Jipiro',
        text: 'Sí, propongo el viernes en la casa comunal. Confirmaremos la hora por este canal.',
        time: '10:24',
        read: true,
      ),
    ],
    'zamora-huayco': [],
  };

  static const List<ShareableAlert> _alerts = [
    ShareableAlert(
      code: 'AL-024',
      category: 'Alumbrado público',
      title: 'Falla de alumbrado público',
      advice: 'Evita zonas oscuras y usa rutas iluminadas.',
    ),
    ShareableAlert(
      code: 'AL-021',
      category: 'Prevención y convivencia',
      title: 'Robo de cables en la vía principal',
      advice: 'Reporta movimientos inusuales a la policía comunitaria.',
    ),
  ];

  FakeInterbarrialRepository({required this.settings});

  Future<void> _respond() async {
    final latency = settings.latency;
    if (latency > Duration.zero) await Future<void>.delayed(latency);
    if (settings.scenario == DemoScenario.networkError) {
      throw const NetworkException();
    }
  }

  LinkedNeighborhood _find(String id) => _links.firstWhere((l) => l.id == id);

  void _replace(LinkedNeighborhood link) {
    _links[_links.indexWhere((l) => l.id == link.id)] = link;
  }

  @override
  Future<InterbarrialOverview> overview() async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) {
      return const InterbarrialOverview([]);
    }
    return InterbarrialOverview(List.unmodifiable(_links));
  }

  @override
  Future<List<String>> availableNeighborhoods() async {
    await _respond();
    const all = [
      'Las Orquídeas',
      'Época',
      'Punzara',
      'San Cayetano',
      'El Valle',
    ];
    final taken = _links.map((l) => l.name).toSet();
    return all.where((n) => !taken.contains(n)).toList();
  }

  @override
  Future<LinkedNeighborhood> requestLink({
    required String destination,
    required String reason,
  }) async {
    await _respond();
    final link = LinkedNeighborhood(
      id: destination.toLowerCase().replaceAll(' ', '-'),
      name: destination,
      status: LinkStatus.esperando,
      reason: reason,
    );
    _links.add(link);
    return link;
  }

  @override
  Future<void> cancelRequest(String linkId) async {
    await _respond();
    final link = _find(linkId);
    if (link.status != LinkStatus.esperando) {
      throw const AlreadyRespondedException();
    }
    _links.remove(link);
  }

  @override
  Future<LinkedNeighborhood> respondRequest(
    String linkId, {
    required bool approve,
    String? reason,
  }) async {
    await _respond();
    final link = _find(linkId);
    if (link.status != LinkStatus.porRevisar) {
      throw const AlreadyRespondedException();
    }
    final updated = link.withStatus(
      approve ? LinkStatus.vinculado : LinkStatus.rechazado,
    );
    _replace(updated);
    if (approve) _messages.putIfAbsent(linkId, () => []);
    return updated;
  }

  @override
  Future<List<ShareableAlert>> shareableAlerts() async {
    await _respond();
    return _alerts;
  }

  @override
  Future<void> shareAlert({
    required String alertCode,
    required List<String> linkIds,
    required String message,
  }) async {
    await _respond();
    // Solo a barrios con vínculo activo.
    if (linkIds.any((id) => _find(id).status != LinkStatus.vinculado)) {
      throw const AlreadyRespondedException();
    }
  }

  @override
  Future<List<PresidencyMessage>> messages(String linkId) async {
    await _respond();
    return List.unmodifiable(_messages[linkId] ?? const []);
  }

  @override
  Future<PresidencyMessage> sendMessage(String linkId, String text) async {
    await _respond();
    final message = PresidencyMessage(
      fromMe: true,
      presidency: 'Presidencia de Jipiro',
      text: text,
      time: '10:30',
    );
    _messages.putIfAbsent(linkId, () => []).add(message);
    return message;
  }

  @override
  Future<InterStats> stats({required String month, String? linkId}) async {
    await _respond();
    // Octubre tiene un grupo pequeño para mostrar la regla de anonimato.
    final october = month.startsWith('Octubre');
    final byNeighborhood = <String, int>{
      'La Paz': october ? 9 : 14,
      'Zamora Huayco': october ? 3 : 10,
    };
    final byCategory = <String, int>{
      'Espacio público': october ? 8 : 12,
      'Prevención y convivencia': october ? 4 : 12,
    };
    StatBar bar(MapEntry<String, int> e) =>
        StatBar(e.key, e.value < minGroupSize ? null : e.value);

    final selected = linkId == null
        ? byNeighborhood.entries
        : byNeighborhood.entries.where((e) => e.key == _find(linkId).name);
    final shared = selected.fold<int>(0, (sum, e) => sum + e.value);
    return InterStats(
      shared: shared,
      resolved: (shared * 0.75).round(),
      byCategory: byCategory.entries.map(bar).toList(),
      byNeighborhood: selected.map(bar).toList(),
    );
  }
}
