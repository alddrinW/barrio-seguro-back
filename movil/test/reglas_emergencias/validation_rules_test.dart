import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/models/validation_rules_models.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _button(String label) => find.widgetWithText(TextButton, label);

bool _enabled(WidgetTester tester, String label) =>
    tester.widget<TextButton>(_button(label)).onPressed != null;

/// Cambia "Aviso de revisión atrasada" a "Después de 12 horas".
Future<void> _changeOverdue(WidgetTester tester) async {
  await tester.ensureVisible(find.text('Después de 24 horas'));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Después de 24 horas'));
  await tester.pumpAndSettle();
  await tester.tap(find.text('Después de 12 horas').last);
  await tester.pumpAndSettle();
}

void main() {
  group('ADM-SEG 35 · Reglas de validación', () {
    testWidgets('se abre desde el Modo demo con los valores de Figma', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.demo);
      await tapVisible(tester, _button('Reglas de validación (presidencia)'));

      expect(find.text('Presidencia · Jipiro'), findsOneWidget);
      expect(find.text('Obligatoria'), findsOneWidget);
      expect(find.text('Presidente y Directiva'), findsOneWidget);
      expect(find.text('Revisión obligatoria activada'), findsOneWidget);
      expect(
        find.text('27 nov · 09:15 · Presidencia · Jipiro'),
        findsOneWidget,
      );
      expect(_enabled(tester, 'Guardar cambios'), isFalse);
      expect(_enabled(tester, 'Descartar cambios'), isFalse);
    });

    testWidgets('guardar agrega el cambio al historial', (tester) async {
      final deps = await pumpRoute(tester, AppRoutes.validationRules);
      await _changeOverdue(tester);
      expect(_enabled(tester, 'Guardar cambios'), isTrue);

      await tapVisible(tester, _button('Guardar cambios'));
      expect(
        find.text('Aviso de revisión atrasada: Después de 12 horas'),
        findsOneWidget,
      );
      expect(_enabled(tester, 'Guardar cambios'), isFalse);
      final rules = await deps.emergencias.rules();
      expect(rules.overdue, OverdueNotice.after12h);
    });

    testWidgets('descartar pide confirmación y vuelve a lo guardado', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.validationRules);
      await _changeOverdue(tester);

      await tapVisible(tester, _button('Descartar cambios'));
      expect(find.text('¿Descartar los cambios?'), findsOneWidget);
      await tapVisible(tester, _button('Descartar cambios').last);

      expect(find.text('Después de 24 horas'), findsOneWidget);
      expect(_enabled(tester, 'Guardar cambios'), isFalse);
    });

    testWidgets('salir con cambios pregunta antes', (tester) async {
      await pumpRoute(tester, AppRoutes.validationRules);
      await _changeOverdue(tester);

      await tester.tap(find.byTooltip('Volver'));
      await tester.pumpAndSettle();
      expect(find.text('¿Descartar los cambios?'), findsOneWidget);

      await tapVisible(tester, _button('Seguir editando'));
      expect(find.text('Después de 12 horas'), findsOneWidget);
    });

    testWidgets('sin conexión al guardar conserva los cambios', (tester) async {
      final deps = await pumpRoute(tester, AppRoutes.validationRules);
      await _changeOverdue(tester);
      deps.demo.scenario = DemoScenario.networkError;

      await tapVisible(tester, _button('Guardar cambios'));
      expect(find.text('No pudimos guardar'), findsOneWidget);
      expect(find.text('Después de 12 horas'), findsOneWidget);
    });

    testWidgets('con texto al 200 % no hay desbordes', (tester) async {
      await pumpRoute(tester, AppRoutes.validationRules, textScale: 2);
      expect(tester.takeException(), isNull);
    });
  });
}
