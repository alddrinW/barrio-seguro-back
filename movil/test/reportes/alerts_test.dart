import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/models/alerta_models.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _button(String label) => find.widgetWithText(TextButton, label);

void main() {
  group('MOR-REP 37 y 39 · Alertas', () {
    testWidgets('marcar como leída actualiza la lista y el Inicio', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.home, signedIn: true);
      await tapVisible(tester, find.text('2 sin leer'));
      expect(find.text('2 sin leer de 3 alertas'), findsOneWidget);

      await tapVisible(tester, _button('Marcar como leída'));
      expect(find.text('Alerta marcada como leída'), findsOneWidget);
      expect(find.textContaining('Leída por Ana Torres'), findsOneWidget);

      await tapVisible(tester, _button('Volver a alertas'));
      expect(find.text('1 sin leer de 3 alertas'), findsOneWidget);
      expect(_button('Ver emergencia'), findsOneWidget);

      await tapVisible(tester, find.text('Sin leer · 1'));
      expect(find.textContaining('EMG-028'), findsNothing);
      await tapVisible(tester, _button('Ver historial'));
      expect(find.text('Aviso JIP-026'), findsOneWidget);

      await tester.tap(find.byTooltip('Volver'));
      await tester.pumpAndSettle();
      expect(find.text('No tienes alertas sin leer'), findsOneWidget);
      await tester.tap(find.byTooltip('Volver'));
      await tester.pumpAndSettle();
      expect(find.text('0 sin leer'), findsOneWidget);
    });

    testWidgets('el aviso del barrio se abre completo', (tester) async {
      await pumpRoute(tester, AppRoutes.alerts);
      await tapVisible(tester, _button('Ver aviso'));
      expect(find.byTooltip('Cerrar'), findsOneWidget);
    });

    testWidgets('sin conexión: no marca y permite reintentar', (tester) async {
      final deps = await pumpRoute(tester, AppRoutes.alerts);
      deps.demo.scenario = DemoScenario.networkError;
      await tapVisible(tester, _button('Marcar como leída'));
      expect(find.textContaining('No pudimos marcarla'), findsOneWidget);
      expect(deps.reportes.counters.value.unread, 2);

      await pumpRoute(tester, AppRoutes.alerts, deps: deps);
      expect(find.text('No pudimos cargar tus alertas'), findsOneWidget);
      deps.demo.scenario = DemoScenario.empty;
      await tapVisible(tester, _button('Reintentar'));
      expect(find.text('No tienes alertas'), findsOneWidget);
    });
  });

  group('MOR-REP 40 · Configurar alertas', () {
    testWidgets('guarda los cambios', (tester) async {
      final deps = await pumpRoute(tester, AppRoutes.alerts);
      await tapVisible(tester, _button('Configurar alertas'));
      await tapVisible(tester, find.text('Avisos de barrios conectados'));
      await tapVisible(tester, find.text('Correo electrónico'));

      deps.demo.scenario = DemoScenario.networkError;
      await tapVisible(tester, _button('Guardar cambios'));
      expect(find.text('No se guardaron los cambios'), findsOneWidget);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Guardar cambios'));
      expect(find.text('Preferencias guardadas.'), findsOneWidget);
      final saved = await deps.reportes.alertPreferences();
      expect(saved.topics, contains(AlertTopic.barriosConectados));
      expect(saved.channels, {AlertChannel.app, AlertChannel.correo});
    });

    testWidgets('exige un canal y confirma antes de salir', (tester) async {
      await pumpRoute(tester, AppRoutes.alertPreferences);
      await tapVisible(tester, find.text('En Barrio Seguro').first);
      expect(find.text('Desactivadas'), findsOneWidget);
      await tapVisible(tester, _button('Guardar cambios'));
      expect(find.text('Elige al menos una opción.'), findsOneWidget);

      await tapVisible(tester, _button('Volver a alertas'));
      expect(find.text('¿Salir sin guardar?'), findsOneWidget);
    });
  });

  testWidgets('Avisos abiertos y la barra inferior abren Mis avisos', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.home, signedIn: true);
    await tapVisible(tester, find.text('Avisos abiertos'));
    expect(find.text('6 avisos · 3 abiertos'), findsOneWidget);

    await pumpRoute(tester, AppRoutes.profile, signedIn: true);
    await tester.tap(find.text('Avisos'));
    await tester.pumpAndSettle();
    expect(find.text('6 avisos · 3 abiertos'), findsOneWidget);
  });

  testWidgets('MOR-REP · alertas con texto al 200 % sin desbordes', (
    tester,
  ) async {
    final deps = TestDeps();
    final alert = await deps.reportes.markAlertRead('ALR-028');
    await pumpRoute(tester, AppRoutes.alerts, deps: deps, textScale: 2);
    await pumpRoute(
      tester,
      AppRoutes.alertRead,
      deps: deps,
      arguments: alert,
      textScale: 2,
    );
    await pumpRoute(tester, AppRoutes.alertPreferences, textScale: 2);
    expect(tester.takeException(), isNull);
  });
}
