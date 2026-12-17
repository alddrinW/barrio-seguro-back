import 'package:flutter_test/flutter_test.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_emergencias_repository.dart';
import 'package:movil/data/repositories/auth_repository.dart';
import 'package:movil/models/emergencia_models.dart';
import 'package:movil/models/validation_rules_models.dart';

void main() {
  late DemoSettings demo;
  late FakeEmergenciasRepository repo;
  final now = DateTime(2026, 12, 17, 10, 0);

  setUp(() {
    demo = DemoSettings(baseLatency: Duration.zero);
    repo = FakeEmergenciasRepository(settings: demo, clock: () => now);
  });

  group('Emergencias', () {
    test(
      'contadores como en Figma: 2 activas · 1 sin acuse · 1 en atención',
      () async {
        final result = await repo.list(const EmergenciaFilter());
        final c = result.counts;
        expect([c.activas, c.sinAcuse, c.enAtencion], [2, 1, 1]);
        expect(result.items.map((e) => e.code), ['EM-012', 'EM-011']);
      },
    );

    test('filtra por urgencia, estado y sector', () async {
      final criticas = await repo.list(
        const EmergenciaFilter(urgency: EmergenciaUrgency.critica),
      );
      expect(criticas.items.single.code, 'EM-012');

      final cerradas = await repo.list(
        const EmergenciaFilter(status: EmergenciaStatusFilter.cerradas),
      );
      expect(cerradas.items.single.code, 'EM-010');

      final centro = await repo.list(
        const EmergenciaFilter(
          status: EmergenciaStatusFilter.todas,
          sector: 'Centro',
        ),
      );
      expect(centro.items.single.code, 'EM-011');
    });

    test('confirmar recepción pasa a En atención y guarda la nota', () async {
      final updated = await repo.acknowledge(
        'EM-012',
        note: 'Vamos en camino.',
      );
      expect(updated.status, EmergenciaStatus.enAtencion);
      expect(updated.internalNotes, ['Vamos en camino.']);
      expect(updated.activity.map((e) => e.title), [
        'Emergencia recibida · Sin acuse',
        'Notificación enviada a la directiva',
        'Recepción confirmada · En atención',
        'Nota interna registrada',
      ]);
      expect(updated.activity.last.at, now);

      final c = (await repo.list(const EmergenciaFilter())).counts;
      expect([c.activas, c.sinAcuse, c.enAtencion], [2, 0, 2]);
    });

    test('sin resultados y sin conexión', () async {
      demo.scenario = DemoScenario.empty;
      expect((await repo.list(const EmergenciaFilter())).items, isEmpty);

      demo.scenario = DemoScenario.networkError;
      expect(() => repo.detail('EM-012'), throwsA(isA<NetworkException>()));
    });
  });

  group('Reglas de validación', () {
    test('valores e historial iniciales como en Figma', () async {
      final rules = await repo.rules();
      expect(rules.review, ReviewRequirement.obligatoria);
      expect(rules.overdue, OverdueNotice.after24h);
      expect(rules.history.map((h) => h.title), [
        'Revisión obligatoria activada',
        'Directiva habilitada como revisora',
      ]);
    });

    test('guardar agrega el cambio al historial', () async {
      final current = await repo.rules();
      final saved = await repo.saveRules(
        current.copyWith(overdue: OverdueNotice.after12h),
      );
      expect(saved.overdue, OverdueNotice.after12h);
      expect(saved.history, hasLength(3));
      expect(
        saved.history.first.title,
        'Aviso de revisión atrasada: Después de 12 horas',
      );
      expect(saved.history.first.author, 'Presidencia · Jipiro');
    });

    test('guardar sin cambios no agrega historial', () async {
      final current = await repo.rules();
      final saved = await repo.saveRules(current);
      expect(saved.history, hasLength(2));
    });
  });
}
