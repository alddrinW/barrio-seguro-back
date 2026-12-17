import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _button(String label) => find.widgetWithText(TextButton, label);

void main() {
  group('ADM-SEG 36 · Emergencias activas', () {
    testWidgets('"Atender emergencias" del resumen abre la lista', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.directiva);
      await tapVisible(tester, _button('Atender emergencias'));

      expect(
        find.text('Prioridad según urgencia y estado de atención.'),
        findsOneWidget,
      );
      expect(find.text('EM-012 · Alerta comunitaria'), findsOneWidget);
      expect(find.text('EM-011 · Incidente vial'), findsOneWidget);
      expect(find.text('EM-010 · Corte de energía'), findsNothing);
    });

    testWidgets('el resumen usa las mismas cifras que la lista', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.directiva);
      expect(find.text('2 activas'), findsOneWidget);
      expect(find.text('1 crítica · 1 alta'), findsOneWidget);
      expect(find.text('EM-012 · Norte'), findsOneWidget);
    });

    testWidgets('"Sin resultados": el resumen y la lista muestran 0', (
      tester,
    ) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.empty;
      await pumpRoute(tester, AppRoutes.directiva, deps: deps);
      expect(find.text('0 activas'), findsOneWidget);
      expect(find.text('Sin emergencias activas'), findsOneWidget);
      expect(find.text('EM-012 · Norte'), findsNothing);

      await tapVisible(tester, _button('Atender emergencias'));
      expect(find.bySemanticsLabel(RegExp(r'^0\s+Activas')), findsOneWidget);
    });

    testWidgets('contadores y orden por urgencia', (tester) async {
      await pumpRoute(tester, AppRoutes.emergencias);

      expect(find.bySemanticsLabel(RegExp(r'^2\s+Activas')), findsOneWidget);
      expect(find.bySemanticsLabel(RegExp(r'^1\s+Sin acuse')), findsOneWidget);
      expect(
        find.bySemanticsLabel(RegExp(r'^1\s+En atención')),
        findsOneWidget,
      );
      final critica = tester.getTopLeft(
        find.text('EM-012 · Alerta comunitaria'),
      );
      final alta = tester.getTopLeft(find.text('EM-011 · Incidente vial'));
      expect(critica.dy, lessThan(alta.dy));
    });

    testWidgets('el filtro de estado muestra las cerradas', (tester) async {
      await pumpRoute(tester, AppRoutes.emergencias);

      await tester.tap(find.text('Activas').last);
      await tester.pumpAndSettle();
      await tester.tap(find.text('Cerradas').last);
      await tester.pumpAndSettle();

      expect(find.text('EM-010 · Corte de energía'), findsOneWidget);
      expect(find.text('EM-012 · Alerta comunitaria'), findsNothing);
    });

    testWidgets('estado vacío del Modo demo ofrece limpiar filtros', (
      tester,
    ) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.empty;
      await pumpRoute(tester, AppRoutes.emergencias, deps: deps);

      expect(find.text('No hay emergencias con estos filtros'), findsOneWidget);
    });

    testWidgets('error de red permite reintentar', (tester) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.networkError;
      await pumpRoute(tester, AppRoutes.emergencias, deps: deps);
      expect(find.text('No pudimos cargar las emergencias'), findsOneWidget);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Reintentar'));
      expect(find.text('EM-012 · Alerta comunitaria'), findsOneWidget);
    });

    testWidgets('con texto al 200 % no hay desbordes', (tester) async {
      await pumpRoute(tester, AppRoutes.emergencias, textScale: 2);
      expect(tester.takeException(), isNull);
    });
  });
}
