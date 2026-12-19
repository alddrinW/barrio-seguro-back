import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _button(String label) => find.widgetWithText(TextButton, label);

Future<void> _systemBack(WidgetTester tester) async {
  await tester.binding.handlePopRoute();
  await tester.pumpAndSettle();
}

void main() {
  group('MOR-REP 34 a 38 · Emergencia', () {
    testWidgets('del botón de pánico al detalle y las alertas', (tester) async {
      await pumpRoute(tester, AppRoutes.home, signedIn: true);
      await tapVisible(tester, find.text('Registrar emergencia'));
      await tapVisible(tester, find.text('Pedir ayuda'));
      expect(find.text('Confirma la emergencia'), findsOneWidget);

      await tapVisible(tester, _button('Registrar emergencia'));
      expect(find.text('Escribe dónde ocurrió.'), findsOneWidget);

      await tapVisible(tester, _button('Usar mi ubicación (ejemplo)'));
      expect(
        find.text('Necesito ayuda. Lugar: Acceso norte del parque.'),
        findsOneWidget,
      );
      await tapVisible(tester, _button('Registrar emergencia'));
      expect(find.text('EMG-029'), findsOneWidget);

      await tapVisible(tester, _button('Ver emergencia'));
      expect(find.text('EMG-029 · Emergencia registrada'), findsOneWidget);
      expect(find.text('Ayuda sin confirmar'), findsOneWidget);

      await tapVisible(tester, _button('Ver mis alertas'));
      expect(find.text('3 sin leer de 4 alertas'), findsOneWidget);
      await _systemBack(tester);
      expect(find.text('3 sin leer'), findsOneWidget);
    });

    testWidgets('atrás desde «registrada» vuelve a Inicio', (tester) async {
      await pumpRoute(tester, AppRoutes.home, signedIn: true);
      await tapVisible(tester, find.text('Registrar emergencia'));
      await tapVisible(tester, find.text('Pedir ayuda'));
      await enter(tester, bsField('Lugar de la emergencia'), 'Parque infantil');
      await tapVisible(tester, _button('Registrar emergencia'));
      await _systemBack(tester);
      expect(find.text('Crear alerta'), findsOneWidget);
    });

    testWidgets('sin conexión: no confirmada y reintento', (tester) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.networkError;
      await pumpRoute(tester, AppRoutes.confirmEmergency, deps: deps);
      await enter(tester, bsField('Lugar de la emergencia'), 'Parque infantil');
      await tapVisible(tester, _button('Registrar emergencia'));
      expect(find.text('Sin internet: no se registró'), findsOneWidget);
      expect(find.text('No confirmada'), findsOneWidget);

      await tapVisible(tester, _button('Volver a intentar'));
      expect(find.textContaining('Sigues sin conexión'), findsOneWidget);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Volver a intentar'));
      expect(find.text('EMG-029'), findsOneWidget);
      expect(find.textContaining('Parque infantil'), findsOneWidget);
    });

    testWidgets('la alerta leída abre su emergencia', (tester) async {
      await pumpRoute(tester, AppRoutes.alerts);
      await tapVisible(tester, _button('Marcar como leída'));
      await tapVisible(tester, _button('Ver emergencia'));
      expect(find.text('EMG-028 · Emergencia registrada'), findsOneWidget);
    });

    testWidgets('con texto al 200 % no hay desbordes', (tester) async {
      final deps = TestDeps();
      final emergency = await deps.reportes.emergency('EMG-028');
      for (final (route, args) in <(String, Object?)>[
        (AppRoutes.panicButton, null),
        (AppRoutes.confirmEmergency, null),
        (AppRoutes.emergencyRegistered, emergency),
        (AppRoutes.emergencyDetail, 'EMG-028'),
        (AppRoutes.emergencyUnconfirmed, 'Acceso norte del parque'),
      ]) {
        await pumpRoute(
          tester,
          route,
          deps: deps,
          arguments: args,
          textScale: 2,
        );
      }
      expect(tester.takeException(), isNull);
    });
  });
}
