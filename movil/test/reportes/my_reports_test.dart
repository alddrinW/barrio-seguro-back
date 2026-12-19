import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _button(String label) => find.widgetWithText(TextButton, label);

void main() {
  group('MOR-REP 14 · Mis avisos', () {
    testWidgets('desde Inicio: lista, grupos, búsqueda y categoría', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.home, signedIn: true);
      await tapVisible(tester, find.text('Avisos abiertos'));
      expect(find.text('6 avisos · 3 abiertos'), findsOneWidget);
      expect(find.textContaining('JIP-'), findsNWidgets(6));

      await tapVisible(tester, find.text('Cerrados'));
      expect(find.textContaining('JIP-'), findsNWidgets(3));

      await enter(tester, bsField('Buscar aviso'), 'ruido');
      await tester.testTextInput.receiveAction(TextInputAction.search);
      await tester.pumpAndSettle();
      expect(find.textContaining('JIP-'), findsOneWidget);

      await tapVisible(tester, find.text('Abiertos'));
      expect(find.text('No encontramos avisos'), findsOneWidget);
      await tapVisible(tester, _button('Limpiar filtros'));
      expect(find.textContaining('JIP-'), findsNWidgets(6));

      await tapVisible(tester, _button('Filtros'));
      await tester.tap(find.text('Todas'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Servicios').last);
      await tester.pumpAndSettle();
      await tester.tap(_button('Aplicar filtros'));
      await tester.pumpAndSettle();
      expect(_button('Filtros (1)'), findsOneWidget);
      expect(find.textContaining('JIP-'), findsNWidgets(3));
    });

    testWidgets('muestra vacío, error y reintento', (tester) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.empty;
      await pumpRoute(tester, AppRoutes.myReports, deps: deps);
      expect(find.text('Aún no tienes avisos'), findsOneWidget);

      deps.demo.scenario = DemoScenario.networkError;
      await pumpRoute(tester, AppRoutes.myReports, deps: deps);
      expect(find.text('No pudimos cargar tus avisos'), findsOneWidget);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Reintentar'));
      expect(find.textContaining('JIP-'), findsNWidgets(6));
    });
  });

  group('MOR-REP 15 y 28 a 31 · Seguimiento', () {
    for (final (code, pending, note) in [
      ('JIP-027', 4, '¿Qué sigue?'),
      ('JIP-025', 3, '¿Qué significa?'),
      ('JIP-026', 2, 'Aún no hay respuesta'),
      ('JIP-024', 1, 'Aviso atendido'),
      ('JIP-023', 0, 'Aviso cerrado'),
      (
        'JIP-022',
        0,
        'Se revisó el aviso y se comprobó que no había un problema.',
      ),
    ]) {
      testWidgets('$code muestra su historial', (tester) async {
        await pumpRoute(
          tester,
          AppRoutes.reportTracking,
          arguments: code,
          textScale: 2,
        );
        expect(find.text('Pendiente'), findsNWidgets(pending));
        expect(find.text(note), findsOneWidget);
        expect(
          _button('Corregir aviso'),
          code == 'JIP-027' ? findsOneWidget : findsNothing,
        );
        expect(tester.takeException(), isNull);
      });
    }
  });

  group('MOR-REP 26 · Corregir aviso', () {
    Future<void> openReview(WidgetTester tester, String title) async {
      await tapVisible(tester, find.textContaining('JIP-027'));
      await tapVisible(tester, _button('Corregir aviso'));
      await enter(tester, bsField('Título'), title);
      await tapVisible(tester, _button('Siguiente: indicar el lugar'));
      await tapVisible(tester, _button('Revisar aviso'));
    }

    testWidgets('guarda y actualiza el seguimiento y la lista', (tester) async {
      final deps = await pumpRoute(tester, AppRoutes.myReports);
      await openReview(tester, 'Escombros en la vereda');

      deps.demo.scenario = DemoScenario.networkError;
      await tapVisible(tester, _button('Guardar cambios'));
      expect(find.text('No se guardaron los cambios'), findsOneWidget);
      expect(deps.reportes.pendingDraft, isNull);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Guardar cambios'));
      expect(find.text('Escombros en la vereda'), findsOneWidget);
      expect(find.text('Aviso corregido.'), findsOneWidget);

      await tapVisible(tester, _button('Volver a mis avisos'));
      expect(find.text('JIP-027 · Escombros en la vereda'), findsOneWidget);
      expect(find.text('6 avisos · 3 abiertos'), findsOneWidget);
    });

    testWidgets('salir sin guardar pide confirmación', (tester) async {
      await pumpRoute(tester, AppRoutes.myReports);
      await tapVisible(tester, find.textContaining('JIP-027'));
      await tapVisible(tester, _button('Corregir aviso'));
      await enter(tester, bsField('Título'), 'Otro');
      await tapVisible(tester, _button('Volver al aviso'));
      expect(find.text('¿Salir sin guardar?'), findsOneWidget);
      await tester.tap(_button('Salir'));
      await tester.pumpAndSettle();
      expect(find.text('Obstáculo en paso peatonal'), findsOneWidget);
    });
  });

  testWidgets('Aviso recibido lleva a Mis avisos con el aviso nuevo', (
    tester,
  ) async {
    final deps = TestDeps();
    final seed = await deps.reportes.detail('JIP-027');
    final sent = await deps.reportes.submit(seed.data);
    await pumpRoute(tester, AppRoutes.reportSent, deps: deps, arguments: sent);
    await tapVisible(tester, _button('Ver mis avisos'));
    expect(find.text('7 avisos · 4 abiertos'), findsOneWidget);
    expect(find.textContaining('JIP-028'), findsOneWidget);
  });

  testWidgets('el mapa abre el detalle público del incidente', (tester) async {
    await pumpRoute(tester, AppRoutes.highlightedReport);
    await tapVisible(tester, find.text('Ver detalle'));
    expect(find.text('Detalle de incidente'), findsOneWidget);
    expect(find.textContaining('no son públicos'), findsOneWidget);
    expect(_button('Corregir aviso'), findsNothing);
  });

  testWidgets('Mis avisos con texto al 200 % no se desborda', (tester) async {
    await pumpRoute(tester, AppRoutes.myReports, textScale: 2);
    await pumpRoute(tester, AppRoutes.incidentDetail, textScale: 2);
    expect(tester.takeException(), isNull);
  });
}
