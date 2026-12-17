import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/models/emergencia_models.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _button(String label) => find.widgetWithText(TextButton, label);

Finder _review(String code) =>
    find.bySemanticsLabel('Revisar emergencia $code');

void main() {
  group('ADM-SEG 37 · Detalle de emergencia', () {
    testWidgets('muestra el detalle como en Figma', (tester) async {
      await pumpRoute(tester, AppRoutes.emergenciaDetail, arguments: 'EM-012');

      expect(
        find.text('EM-012 · 27 nov 2026, 09:18 · Sector Norte'),
        findsOneWidget,
      );
      expect(find.text('Alerta comunitaria'), findsOneWidget);
      expect(find.text('Acceso reservado'), findsOneWidget);
      expect(find.text('Directiva · Jipiro'), findsWidgets);
      expect(find.text('Emergencia recibida · Sin acuse'), findsOneWidget);
      expect(find.text('27 nov · 09:20 · Sistema'), findsOneWidget);
      expect(find.text('Canal institucional'), findsOneWidget);
    });

    testWidgets(
      'confirmar recepción pasa a En atención y la lista se recarga',
      (tester) async {
        final deps = await pumpRoute(tester, AppRoutes.directiva);
        await tapVisible(tester, _button('Atender emergencias'));
        await tapVisible(tester, _review('EM-012'));

        await enter(
          tester,
          find.byKey(const Key('emergencia-nota')),
          'Vamos en camino.',
        );
        await tapVisible(tester, _button('Confirmar recepción'));

        expect(find.text('Recepción confirmada · En atención'), findsOneWidget);
        expect(find.text('Nota interna registrada'), findsOneWidget);
        expect(find.text('Guardar nota'), findsOneWidget);
        final e = await deps.emergencias.detail('EM-012');
        expect(e.status, EmergenciaStatus.enAtencion);

        // Volver: la lista muestra 0 sin acuse y 2 en atención.
        await tester.tap(find.byTooltip('Volver'));
        await tester.pumpAndSettle();
        expect(
          find.bySemanticsLabel(RegExp(r'^0\s+Sin acuse')),
          findsOneWidget,
        );
        expect(
          find.bySemanticsLabel(RegExp(r'^2\s+En atención')),
          findsOneWidget,
        );

        // Volver al resumen: ya no aparece el chip "Sin acuse".
        await tester.tap(find.byTooltip('Volver'));
        await tester.pumpAndSettle();
        expect(find.text('2 activas'), findsOneWidget);
        expect(find.text('Sin acuse'), findsNothing);
      },
    );

    testWidgets('en atención la nota es obligatoria', (tester) async {
      await pumpRoute(tester, AppRoutes.emergenciaDetail, arguments: 'EM-011');

      await tapVisible(tester, _button('Guardar nota'));
      expect(
        find.text('Escribe la nota para el equipo responsable.'),
        findsOneWidget,
      );
    });

    testWidgets('una emergencia cerrada no admite cambios', (tester) async {
      await pumpRoute(tester, AppRoutes.emergenciaDetail, arguments: 'EM-010');

      expect(find.text('Esta emergencia está cerrada'), findsOneWidget);
      expect(find.byKey(const Key('emergencia-nota')), findsNothing);
    });

    testWidgets('sin conexión al confirmar conserva la nota', (tester) async {
      final deps = await pumpRoute(
        tester,
        AppRoutes.emergenciaDetail,
        arguments: 'EM-012',
      );
      await enter(
        tester,
        find.byKey(const Key('emergencia-nota')),
        'Nota pendiente',
      );
      deps.demo.scenario = DemoScenario.networkError;
      await tapVisible(tester, _button('Confirmar recepción'));

      expect(find.text('No pudimos guardar'), findsOneWidget);
      expect(find.text('Nota pendiente'), findsOneWidget);
    });

    testWidgets('error al cargar permite reintentar', (tester) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.networkError;
      await pumpRoute(
        tester,
        AppRoutes.emergenciaDetail,
        arguments: 'EM-012',
        deps: deps,
      );
      expect(find.text('No pudimos cargar la emergencia'), findsOneWidget);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Reintentar'));
      expect(find.text('Alerta comunitaria'), findsOneWidget);
    });

    testWidgets('con texto al 200 % no hay desbordes', (tester) async {
      await pumpRoute(
        tester,
        AppRoutes.emergenciaDetail,
        arguments: 'EM-012',
        textScale: 2,
      );
      expect(tester.takeException(), isNull);
    });
  });
}
