import '../../models/aviso_models.dart';
import '../repositories/auth_repository.dart';
import '../repositories/avisos_repository.dart';
import 'demo_settings.dart';

/// Implementación simulada de [AvisosRepository]: 24 avisos ficticios de
/// noviembre de 2026.
class FakeAvisosRepository implements AvisosRepository {
  final DemoSettings settings;
  final List<Aviso> _avisos = _seed();

  FakeAvisosRepository({required this.settings});

  Future<void> _respond() async {
    final latency = settings.latency;
    if (latency > Duration.zero) await Future<void>.delayed(latency);
    if (settings.scenario == DemoScenario.networkError) {
      throw const NetworkException();
    }
  }

  AvisoCounts get _counts => AvisoCounts(
    total: _avisos.length,
    porValidar: _avisos.where((a) => a.status == AvisoStatus.porValidar).length,
    enGestion: _avisos.where((a) => a.status.isOpenAfterReview).length,
    atendidos: _avisos.where((a) => a.status.isClosed).length,
  );

  @override
  Future<DirectivaSummary> summary() async {
    await _respond();
    return DirectivaSummary(
      period: 'Noviembre 2026',
      // "Sin resultados" vacía también los totales, como la lista.
      avisos: settings.scenario == DemoScenario.empty
          ? const AvisoCounts(
              total: 0,
              porValidar: 0,
              enGestion: 0,
              atendidos: 0,
            )
          : _counts,
      residentsToVerify: 12,
      pendingResidentNames: const ['Luis Andrade', 'María Vega'],
      activeWatchHouses: 6,
      watchToAssign: 2,
      otherData: const [
        ('Puntos públicos', '18'),
        ('Contactos', '8'),
        ('Derivaciones', '3'),
        ('Próximos eventos', '3'),
        ('Capacidad del censo', '78 %'),
      ],
    );
  }

  /// Totales actuales sin latencia (para chips y encabezados).
  AvisoCounts get counts => _counts;

  @override
  Future<AvisoPage> list(
    AvisoFilter filter, {
    int page = 1,
    int pageSize = 5,
  }) async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) {
      return const AvisoPage(items: [], total: 0, page: 1, pageCount: 1);
    }
    final q = filter.query.trim().toLowerCase();
    final matches = _avisos.where((a) {
      if (q.isNotEmpty &&
          !a.title.toLowerCase().contains(q) &&
          !a.code.toLowerCase().contains(q)) {
        return false;
      }
      if (filter.status != null && a.status != filter.status) return false;
      if (filter.category != null && a.category != filter.category) {
        return false;
      }
      if (filter.urgency != null && a.urgency != filter.urgency) return false;
      if (filter.sector != null && a.sector != filter.sector) return false;
      if (filter.responsible != null && a.responsible != filter.responsible) {
        return false;
      }
      return true;
    }).toList();
    final pageCount = matches.isEmpty ? 1 : (matches.length / pageSize).ceil();
    final current = page.clamp(1, pageCount);
    final start = (current - 1) * pageSize;
    return AvisoPage(
      items: matches.skip(start).take(pageSize).toList(),
      total: matches.length,
      page: current,
      pageCount: pageCount,
    );
  }

  @override
  Future<Aviso> detail(String code) async {
    await _respond();
    return _find(code);
  }

  Aviso _find(String code) => _avisos.firstWhere((a) => a.code == code);

  Aviso _replace(Aviso updated) {
    final i = _avisos.indexWhere((a) => a.code == updated.code);
    _avisos[i] = updated;
    return updated;
  }

  static const _now = '16 dic · 10:00';

  @override
  Future<Aviso> review(
    String code, {
    required bool approve,
    required String reason,
    String? messageForResident,
  }) async {
    await _respond();
    final a = _find(code);
    final status = approve ? AvisoStatus.enGestion : AvisoStatus.rechazado;
    return _replace(
      a.copyWith(
        status: status,
        communityNote: messageForResident,
        history: [
          ...a.history,
          AvisoEvent(_now, approve ? 'Aprobado · En gestión' : 'Rechazado'),
        ],
        internalLog: [
          ...a.internalLog,
          AvisoEvent(
            _now,
            'Directiva · ${approve ? 'Aprobó' : 'Rechazó'}: $reason',
          ),
        ],
      ),
    );
  }

  @override
  Future<Aviso> derive(
    String code, {
    required String institution,
    required AvisoUrgency priority,
    required String reason,
  }) async {
    await _respond();
    final a = _find(code);
    return _replace(
      a.copyWith(
        status: AvisoStatus.derivado,
        history: [...a.history, AvisoEvent(_now, 'Derivado a $institution')],
        internalLog: [
          ...a.internalLog,
          AvisoEvent(
            _now,
            'Directiva · Derivó a $institution (prioridad ${priority.label}): $reason',
          ),
        ],
      ),
    );
  }

  @override
  Future<Aviso> updateStatus(
    String code, {
    required AvisoStatus status,
    required String note,
  }) async {
    await _respond();
    final a = _find(code);
    return _replace(
      a.copyWith(
        status: status,
        communityNote: note,
        history: [...a.history, AvisoEvent(_now, status.label)],
      ),
    );
  }

  @override
  Future<Aviso> addInternalComment(String code, String comment) async {
    await _respond();
    final a = _find(code);
    return _replace(
      a.copyWith(
        internalLog: [
          ...a.internalLog,
          AvisoEvent(_now, 'Directiva · $comment'),
        ],
      ),
    );
  }

  // 8 por validar · 6 en gestión · 10 atendidos, como en Figma.
  static const _statuses = [
    AvisoStatus.porValidar, AvisoStatus.porValidar, AvisoStatus.enGestion, //
    AvisoStatus.resuelto, AvisoStatus.resuelto, AvisoStatus.porValidar,
    AvisoStatus.porValidar, AvisoStatus.enGestion, AvisoStatus.resuelto,
    AvisoStatus.enGestion, AvisoStatus.resuelto, AvisoStatus.porValidar,
    AvisoStatus.enGestion, AvisoStatus.resuelto, AvisoStatus.resuelto,
    AvisoStatus.porValidar, AvisoStatus.porValidar, AvisoStatus.enGestion,
    AvisoStatus.resuelto, AvisoStatus.rechazado, AvisoStatus.porValidar,
    AvisoStatus.enGestion, AvisoStatus.resuelto, AvisoStatus.resuelto,
  ];

  static List<Aviso> _seed() {
    const base = <(String, String, String, AvisoUrgency)>[
      ('Luminaria apagada', 'Alumbrado', 'Norte', AvisoUrgency.media),
      ('Residuos en cancha', 'Limpieza', 'Centro', AvisoUrgency.baja),
      ('Vereda deteriorada', 'Infraestructura', 'Sur', AvisoUrgency.media),
      ('Luminaria reparada', 'Alumbrado', 'Norte', AvisoUrgency.baja),
      ('Basurero desbordado', 'Limpieza', 'Centro', AvisoUrgency.media),
      ('Poste inclinado', 'Infraestructura', 'Norte', AvisoUrgency.alta),
      ('Ruido nocturno', 'Seguridad', 'Sur', AvisoUrgency.media),
      ('Bache en la vía', 'Infraestructura', 'Centro', AvisoUrgency.alta),
      ('Grafiti en muro', 'Limpieza', 'Norte', AvisoUrgency.baja),
      ('Parque sin luz', 'Alumbrado', 'Sur', AvisoUrgency.media),
      ('Árbol caído', 'Infraestructura', 'Norte', AvisoUrgency.alta),
      ('Perros sueltos', 'Seguridad', 'Centro', AvisoUrgency.media),
    ];
    final avisos = <Aviso>[];
    for (var i = 0; i < 24; i++) {
      final (title, category, sector, urgency) = base[i % base.length];
      final status = _statuses[i];
      final n = 24 - i;
      final day = 12 - (i ~/ 3);
      avisos.add(
        Aviso(
          code: 'AV-${(n).toString().padLeft(3, '0')}',
          title: i == 0 ? 'Luminaria apagada' : title,
          category: category,
          sector: sector,
          place: i == 0 ? 'Parque Jipiro · Acceso norte' : 'Sector $sector',
          createdAt: DateTime(2026, 11, day < 1 ? 1 : day, 8, 30),
          urgency: urgency,
          status: status,
          description: i == 0
              ? 'La luminaria junto al acceso norte no enciende desde ayer. '
                    'El sendero queda sin iluminación por la noche.'
              : 'Reporte de $title en el sector $sector.',
          hasPhoto: i.isOdd,
          authorLabel: i == 0
              ? 'Ana Torres · Moradora validada'
              : 'Vecino validado',
          suggestion: 'Revisar descripción y punto público.',
          responsible: avisoResponsibles[i % 3 == 2 ? 1 : 0],
          history: [
            const AvisoEvent('12 nov · 08:30', 'Aviso recibido · Sistema'),
            if (status != AvisoStatus.porValidar)
              AvisoEvent('12 nov · 09:00', status.label)
            else
              const AvisoEvent(
                '12 nov · 09:00',
                'Asignado a la directiva · En revisión',
              ),
          ],
          internalLog: const [
            AvisoEvent('12 nov · 08:30', 'Sistema · Recibido → Por validar'),
            AvisoEvent('12 nov · 09:00', 'Directiva · Revisión asignada'),
          ],
        ),
      );
    }
    return avisos;
  }
}
