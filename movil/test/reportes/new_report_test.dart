import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/models/aviso_models.dart';
import 'package:movil/models/map_models.dart';
import 'package:movil/models/reporte_models.dart';
import 'package:movil/navigation/app_routes.dart';
import 'package:movil/widgets/ui_kit/bs_form_controls.dart';

import '../helpers/test_app.dart';

const _draft = ReportDraft(
  category: IncidentCategory.vialidad,
  title: 'Obstáculo en paso peatonal',
  description: 'Hay materiales que bloquean el paso.',
  urgency: AvisoUrgency.media,
  place: 'Acceso norte del parque',
);

Finder _button(String label) => find.widgetWithText(TextButton, label);

bool _enabled(WidgetTester tester, String label) =>
    tester.widget<TextButton>(_button(label)).onPressed != null;

Future<void> _select(WidgetTester tester, String label, String option) async {
  final select = find.byWidgetPredicate(
    (w) => w is BsSelect && w.label == label,
  );
  await tapVisible(
    tester,
    find.descendant(of: select, matching: find.byType(InputDecorator)),
  );
  await tester.tap(find.text(option).last);
  await tester.pumpAndSettle();
}

Future<void> _fillStepOne(WidgetTester tester) async {
  await _select(tester, 'Categoría', 'Calles y tránsito');
  await _select(tester, 'Urgencia', 'Importante');
  await enter(tester, bsField('Título'), _draft.title);
  await enter(tester, bsField('Descripción'), _draft.description);
}

/// Completa los pasos 1 y 2 y llega a la revisión.
Future<void> _fillToReview(WidgetTester tester) async {
  await _fillStepOne(tester);
  await tapVisible(tester, _button('Siguiente: indicar el lugar'));
  await enter(tester, bsField('¿Dónde ocurrió?'), _draft.place);
  await tapVisible(tester, _button('Revisar aviso'));
}

Future<void> _systemBack(WidgetTester tester) async {
  await tester.binding.handlePopRoute();
  await tester.pumpAndSettle();
}

void main() {
  group('MOR-REP 10 a 12 · Nuevo aviso', () {
    testWidgets('de Inicio a Aviso recibido, sin volver al formulario', (
      tester,
    ) async {
      final deps = await pumpRoute(tester, AppRoutes.home, signedIn: true);
      await tapVisible(tester, find.text('Crear alerta'));
      expect(find.text('Cuéntanos qué ocurre'), findsOneWidget);

      await _fillToReview(tester);
      expect(find.text('Revisa antes de enviar'), findsOneWidget);
      expect(find.text('Calles y tránsito'), findsOneWidget);
      expect(find.text('Oculto para los vecinos'), findsOneWidget);
      expect(find.text('Sin archivos'), findsOneWidget);

      await tapVisible(tester, _button('Enviar aviso'));
      expect(find.text('Aviso recibido'), findsOneWidget);
      expect(find.text('JIP-028'), findsOneWidget);
      final sent = await deps.reportes.detail('JIP-028');
      expect(sent.data.place, _draft.place);

      await _systemBack(tester);
      expect(find.text('Crear alerta'), findsOneWidget);
    });

    testWidgets('marca los campos vacíos y no avanza', (tester) async {
      await pumpRoute(tester, AppRoutes.newReport);
      await tapVisible(tester, _button('Siguiente: indicar el lugar'));

      expect(find.text('Selecciona una categoría.'), findsOneWidget);
      expect(find.text('Escribe un título corto.'), findsOneWidget);
      expect(find.text('Describe lo que ocurre.'), findsOneWidget);
      expect(find.text('Selecciona la urgencia.'), findsOneWidget);

      await _fillStepOne(tester);
      await tapVisible(tester, _button('Siguiente: indicar el lugar'));
      await tapVisible(tester, _button('Revisar aviso'));
      expect(
        find.text('Escribe dónde ocurrió o una referencia.'),
        findsOneWidget,
      );
    });

    testWidgets('no acepta teléfonos en la descripción', (tester) async {
      await pumpRoute(tester, AppRoutes.newReport);
      await _fillStepOne(tester);
      await enter(tester, bsField('Descripción'), 'Llamar a 0991234567');
      await tapVisible(tester, _button('Siguiente: indicar el lugar'));

      expect(find.textContaining('Quita el número'), findsOneWidget);
    });

    testWidgets('volver de paso conserva los datos', (tester) async {
      await pumpRoute(tester, AppRoutes.newReport);
      await _fillToReview(tester);

      await _systemBack(tester);
      expect(find.text('Lugar y archivos'), findsOneWidget);
      expect(find.text(_draft.place), findsOneWidget);
      await _systemBack(tester);
      expect(find.text(_draft.title), findsOneWidget);
      expect(find.text('Calles y tránsito'), findsOneWidget);

      await _systemBack(tester);
      expect(find.text('¿Salir sin enviar?'), findsOneWidget);
      await tester.tap(_button('Seguir escribiendo'));
      await tester.pumpAndSettle();
      expect(find.text(_draft.title), findsOneWidget);
    });

    testWidgets('agrega y quita archivos de ejemplo', (tester) async {
      await pumpRoute(tester, AppRoutes.newReport, arguments: _draft);
      await tapVisible(tester, _button('Siguiente: indicar el lugar'));
      for (var i = 0; i < 3; i++) {
        await tapVisible(tester, _button('+ Foto'));
      }
      expect(find.text('foto-3.jpg'), findsOneWidget);
      expect(_enabled(tester, '+ Foto'), isFalse);

      await tapVisible(tester, _button('Quitar').first);
      expect(find.text('foto-1.jpg'), findsNothing);
      await tapVisible(tester, find.text('Solo autoridades'));
      await tapVisible(tester, _button('Revisar aviso'));
      expect(find.textContaining('Foto: foto-2.jpg · 1,2 MB'), findsOneWidget);
      expect(find.textContaining('Solo autoridades.'), findsOneWidget);
    });
  });

  group('MOR-REP 50 · Aviso no enviado', () {
    testWidgets('guarda el borrador y lo envía al volver la conexión', (
      tester,
    ) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.networkError;
      await pumpRoute(tester, AppRoutes.home, signedIn: true, deps: deps);
      await tapVisible(tester, find.text('Crear alerta'));
      await _fillToReview(tester);
      await tapVisible(tester, _button('Enviar aviso'));

      expect(find.text('Sin internet: aviso no enviado'), findsOneWidget);
      expect(find.textContaining('BOR-001'), findsOneWidget);
      expect(_enabled(tester, 'Enviar aviso'), isFalse);

      // Al volver a "Crear alerta" se retoma el borrador.
      await _systemBack(tester);
      await tapVisible(tester, find.text('Crear alerta'));
      expect(find.text('Aviso no enviado'), findsOneWidget);

      await tapVisible(tester, _button('Comprobar conexión'));
      expect(_enabled(tester, 'Enviar aviso'), isFalse);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Comprobar conexión'));
      expect(find.text('Conexión recuperada'), findsOneWidget);
      await tapVisible(tester, _button('Enviar aviso'));
      expect(find.text('Aviso recibido'), findsOneWidget);
      expect(deps.reportes.pendingDraft, isNull);
    });

    testWidgets('editar abre el formulario con los datos', (tester) async {
      final deps = TestDeps();
      await pumpRoute(
        tester,
        AppRoutes.reportOffline,
        deps: deps,
        arguments: deps.reportes.saveDraft(_draft),
      );
      await tapVisible(tester, _button('Editar borrador'));

      expect(find.text('Cuéntanos qué ocurre'), findsOneWidget);
      expect(find.text(_draft.title), findsOneWidget);
    });

    testWidgets('borrar pide confirmación', (tester) async {
      final deps = TestDeps();
      await pumpRoute(
        tester,
        AppRoutes.reportOffline,
        deps: deps,
        arguments: deps.reportes.saveDraft(_draft),
      );
      await tapVisible(tester, _button('Borrar borrador'));
      expect(deps.reportes.pendingDraft, isNotNull);
      await tester.tap(_button('Borrar'));
      await tester.pumpAndSettle();
      expect(deps.reportes.pendingDraft, isNull);
    });
  });

  testWidgets('MOR-REP · con texto al 200 % no hay desbordes', (tester) async {
    final deps = TestDeps();
    final saved = deps.reportes.saveDraft(_draft);
    final report = await deps.reportes.detail('JIP-027');
    await pumpRoute(
      tester,
      AppRoutes.newReport,
      deps: deps,
      arguments: _draft,
      textScale: 2,
    );
    await tapVisible(tester, _button('Siguiente: indicar el lugar'));
    await tapVisible(tester, _button('+ Foto'));
    await tapVisible(tester, _button('Revisar aviso'));
    for (final (route, args) in [
      (AppRoutes.reportSent, report as Object),
      (AppRoutes.reportOffline, saved),
    ]) {
      await pumpRoute(tester, route, deps: deps, arguments: args, textScale: 2);
    }
    expect(tester.takeException(), isNull);
  });

  testWidgets('Modo demo abre el Inicio del morador', (tester) async {
    await pumpRoute(tester, AppRoutes.demo);
    await tapVisible(tester, _button('Inicio del morador'));
    expect(find.text('Crear alerta'), findsOneWidget);
  });
}
