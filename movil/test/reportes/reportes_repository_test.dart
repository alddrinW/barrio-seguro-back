import 'package:flutter_test/flutter_test.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_reportes_repository.dart';
import 'package:movil/data/repositories/auth_repository.dart';
import 'package:movil/models/aviso_models.dart';
import 'package:movil/models/map_models.dart';
import 'package:movil/models/reporte_models.dart';

const _draft = ReportDraft(
  category: IncidentCategory.vialidad,
  title: 'Bache en la vía',
  description: 'Hay un bache grande frente al parque.',
  urgency: AvisoUrgency.alta,
  place: 'Entrada al parque',
);

void main() {
  late DemoSettings demo;
  late FakeReportesRepository repo;
  final now = DateTime(2026, 12, 1, 9, 30);

  setUp(() {
    demo = DemoSettings(baseLatency: Duration.zero);
    repo = FakeReportesRepository(settings: demo, clock: () => now);
  });

  Future<List<String>> codes(MyReportsFilter filter) async =>
      (await repo.myReports(filter)).items.map((r) => r.code).toList();

  group('MOR-REP · Repositorio de reportes', () {
    test('lista los avisos del más reciente al más antiguo', () async {
      final result = await repo.myReports(const MyReportsFilter());

      expect(result.total, 6);
      expect(result.open, 3);
      expect(result.items.map((r) => r.code), [
        'JIP-027',
        'JIP-026',
        'JIP-025',
        'JIP-024',
        'JIP-023',
        'JIP-022',
      ]);
      expect(result.items.map((r) => r.status.residentLabel), [
        'Recibido',
        'Enviado para atención',
        'En revisión',
        'Atendido',
        'Cerrado',
        'Falsa alarma',
      ]);
    });

    test('filtra por grupo, categoría y búsqueda', () async {
      expect(
        await codes(const MyReportsFilter(group: MyReportsGroup.abiertos)),
        ['JIP-027', 'JIP-026', 'JIP-025'],
      );
      expect(
        await codes(const MyReportsFilter(group: MyReportsGroup.cerrados)),
        ['JIP-024', 'JIP-023', 'JIP-022'],
      );
      expect(
        await codes(const MyReportsFilter(category: IncidentCategory.vialidad)),
        ['JIP-027'],
      );
      expect(await codes(const MyReportsFilter(query: 'jip-025')), ['JIP-025']);
      expect(await codes(const MyReportsFilter(query: ' LUZ ')), ['JIP-026']);
    });

    test('enviar registra el aviso como Recibido', () async {
      final sent = await repo.submit(_draft);

      expect(sent.code, 'JIP-028');
      expect(sent.status, IncidentStatus.recibido);
      expect(sent.createdAt, now);
      final result = await repo.myReports(const MyReportsFilter());
      expect(result.items.first.code, 'JIP-028');
      expect((result.total, result.open), (7, 4));
    });

    test('sin conexión no registra nada y el borrador se conserva', () async {
      demo.scenario = DemoScenario.networkError;
      await expectLater(repo.submit(_draft), throwsA(isA<NetworkException>()));

      final saved = repo.saveDraft(_draft);
      expect(saved.code, 'BOR-001');
      expect(repo.pendingDraft?.data.title, _draft.title);
      // Guardar otra vez al reintentar no cambia el código.
      expect(repo.saveDraft(_draft).code, 'BOR-001');

      demo.scenario = DemoScenario.normal;
      expect((await repo.submit(_draft)).code, 'JIP-028');
      repo.discardDraft();
      expect(repo.pendingDraft, isNull);
    });

    test('solo se corrige un aviso que no se ha revisado', () async {
      final original = await repo.detail('JIP-027');
      final fixed = await repo.correct(
        'JIP-027',
        original.data.copyWith(description: 'Texto corregido.'),
      );

      expect(fixed.data.description, 'Texto corregido.');
      expect(fixed.data.title, original.data.title);
      expect(fixed.status, IncidentStatus.recibido);
      await expectLater(repo.correct('JIP-025', _draft), throwsStateError);
    });

    test('"Sin resultados" devuelve la lista y los totales en 0', () async {
      demo.scenario = DemoScenario.empty;
      final result = await repo.myReports(const MyReportsFilter());

      expect(result.items, isEmpty);
      expect((result.total, result.open), (0, 0));
    });
  });
}
