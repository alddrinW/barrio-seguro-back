import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _button(String label) => find.widgetWithText(TextButton, label);

TextField _textField(WidgetTester tester, Key key) => tester.widget<TextField>(
  find.descendant(of: find.byKey(key), matching: find.byType(TextField)),
);

void main() {
  group('ADM 41 · Barrios vinculados', () {
    testWidgets('muestra totales, lista y aviso de privacidad', (tester) async {
      await pumpRoute(tester, AppRoutes.interbarrial);

      expect(find.text('Barrios vinculados'), findsOneWidget);
      expect(find.text('Activos'), findsOneWidget);
      expect(
        find.bySemanticsLabel(RegExp(r'^La Paz\. Comparten')),
        findsOneWidget,
      );
      expect(find.text('Qué queda en privado'), findsOneWidget);
    });

    testWidgets(
      'accesos inferiores: filas de al menos 56 dp con nombre accesible',
      (tester) async {
        await pumpRoute(tester, AppRoutes.interbarrial);

        for (final label in ['Compartir alerta', 'Mensajes', 'Estadísticas']) {
          final row = find.bySemanticsLabel(label);
          await tester.ensureVisible(row);
          expect(tester.getSize(row).height, greaterThanOrEqualTo(56));
          expect(tester.getSize(row).width, greaterThan(300));
        }
      },
    );

    testWidgets('41A vínculo activo abre la conversación', (tester) async {
      await pumpRoute(tester, AppRoutes.interbarrial);

      await tapVisible(tester, find.bySemanticsLabel(RegExp(r'^La Paz\.')));
      expect(find.text('Vínculo con La Paz'), findsOneWidget);
      await tapVisible(tester, _button('Abrir conversación'));

      expect(find.text('La Paz · Presidencia'), findsOneWidget);
    });

    testWidgets('41B / 41C cancelar una solicitud enviada', (tester) async {
      await pumpRoute(tester, AppRoutes.interbarrial);

      await tapVisible(
        tester,
        find.bySemanticsLabel(RegExp(r'^San Cayetano\.')),
      );
      expect(find.text('Solicitud enviada'), findsOneWidget);
      await tapVisible(tester, _button('Cancelar solicitud'));
      expect(find.text('Confirmar cancelación'), findsWidgets);
      await tapVisible(tester, _button('Confirmar cancelación'));

      expect(find.text('Solicitud a San Cayetano cancelada.'), findsOneWidget);
      expect(find.bySemanticsLabel(RegExp(r'^San Cayetano\.')), findsNothing);
    });

    testWidgets('estados de carga vacía y error', (tester) async {
      final empty = TestDeps()..demo.scenario = DemoScenario.empty;
      await pumpRoute(tester, AppRoutes.interbarrial, deps: empty);
      expect(find.text('Aún no hay barrios vinculados'), findsOneWidget);

      final offline = TestDeps()..demo.scenario = DemoScenario.networkError;
      await pumpRoute(tester, AppRoutes.interbarrial, deps: offline);
      expect(find.text('No pudimos cargar la red'), findsOneWidget);
    });

    testWidgets('con texto al 200 % no hay desbordes', (tester) async {
      await pumpRoute(tester, AppRoutes.interbarrial, textScale: 2);
      expect(tester.takeException(), isNull);
    });
  });

  group('ADM 42 · Conectar barrio', () {
    testWidgets('el motivo es multilínea y se valida todo', (tester) async {
      await pumpRoute(tester, AppRoutes.interConnect);

      expect(
        _textField(tester, const Key('connect-reason')).maxLines,
        greaterThan(1),
      );
      await tapVisible(tester, _button('Revisar solicitud'));

      expect(
        find.text('Selecciona el barrio con el que quieres conectar.'),
        findsOneWidget,
      );
      expect(find.text('Explica por qué quieres conectar.'), findsOneWidget);
      expect(
        find.text(
          'Confirma que solo compartirás alertas y mensajes del barrio.',
        ),
        findsOneWidget,
      );
    });

    testWidgets('rechaza teléfonos en el motivo', (tester) async {
      await pumpRoute(tester, AppRoutes.interConnect);

      await enter(
        tester,
        find.byKey(const Key('connect-reason')),
        'Llamar al 0991234512',
      );
      await tapVisible(tester, _button('Revisar solicitud'));

      expect(
        find.textContaining('Quita el número de teléfono'),
        findsOneWidget,
      );
    });

    testWidgets('42A confirma y vuelve a la lista con la solicitud enviada', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.interbarrial);
      await tapVisible(tester, _button('Conectar con otro barrio'));

      await tapVisible(tester, find.byType(DropdownButtonFormField<String>));
      await tester.tap(find.text('Las Orquídeas').last);
      await tester.pumpAndSettle();
      await enter(
        tester,
        find.byKey(const Key('connect-reason')),
        'Coordinar alertas preventivas y acciones de convivencia entre ambos barrios.',
      );
      await tapVisible(
        tester,
        find.text('Solo compartiré alertas y mensajes del barrio.'),
      );
      await tapVisible(tester, _button('Revisar solicitud'));

      expect(find.text('Confirmar solicitud'), findsOneWidget);
      expect(find.text('Jipiro → Las Orquídeas'), findsOneWidget);
      await tapVisible(tester, _button('Confirmar y enviar'));

      expect(
        find.text('Solicitud enviada. Espera la respuesta de Las Orquídeas.'),
        findsOneWidget,
      );
      expect(
        find.bySemanticsLabel(RegExp(r'^Las Orquídeas\. Aún no comparten')),
        findsOneWidget,
      );
    });
  });

  group('ADM 43 · Revisar solicitud', () {
    testWidgets('rechazar exige motivo y confirma en 43B', (tester) async {
      await pumpRoute(tester, AppRoutes.interReview, arguments: 'el-valle');
      expect(find.text('El Valle → Jipiro'), findsOneWidget);

      await tapVisible(tester, _button('Rechazar'));
      expect(find.text('Escribe el motivo del rechazo.'), findsOneWidget);

      await enter(
        tester,
        find.byKey(const Key('review-reject-reason')),
        'No compartimos sector.',
      );
      await tapVisible(tester, _button('Rechazar'));
      expect(find.text('Rechazar vinculación'), findsOneWidget);
      await tapVisible(tester, _button('Confirmar rechazo'));

      expect(find.text('Solicitud de El Valle rechazada.'), findsOneWidget);
    });

    testWidgets('43A aprobar habilita el vínculo', (tester) async {
      final deps = await pumpRoute(
        tester,
        AppRoutes.interReview,
        arguments: 'el-valle',
      );

      await tapVisible(tester, _button('Aprobar vínculo'));
      expect(find.text('Aprobar vinculación'), findsOneWidget);
      await tapVisible(tester, _button('Confirmar aprobación'));

      expect(find.text('Vínculo con El Valle aprobado.'), findsOneWidget);
      final overview = await deps.interbarrial.overview();
      expect(overview.active, 3);
    });

    testWidgets('una solicitud ya respondida no se puede volver a decidir', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.interReview, arguments: 'la-paz');

      expect(find.text('La solicitud ya fue respondida'), findsOneWidget);
      expect(_button('Aprobar vínculo'), findsNothing);
      expect(_button('Volver a la lista'), findsOneWidget);
    });
  });

  group('ADM 44 · Compartir alerta', () {
    testWidgets(
      'mensaje multilínea, solo barrios activos y confirmación de privacidad',
      (tester) async {
        await pumpRoute(tester, AppRoutes.interShare);

        expect(
          _textField(tester, const Key('share-message')).maxLines,
          greaterThan(1),
        );
        expect(find.text('La Paz · Vínculo activo'), findsOneWidget);
        expect(
          find.text('San Cayetano: no disponible · Vinculación pendiente'),
          findsOneWidget,
        );

        await tapVisible(tester, _button('Revisar envío'));
        expect(
          find.text('Confirma que la alerta no incluye datos personales.'),
          findsOneWidget,
        );
      },
    );

    testWidgets('rechaza teléfonos en el mensaje', (tester) async {
      await pumpRoute(tester, AppRoutes.interShare);

      await enter(
        tester,
        find.byKey(const Key('share-message')),
        'Avisen al 0991234512',
      );
      await tapVisible(
        tester,
        find.text('La alerta no incluye nombres, ausencias ni direcciones.'),
      );
      await tapVisible(tester, _button('Revisar envío'));

      expect(
        find.textContaining('Quita el número de teléfono'),
        findsOneWidget,
      );
    });

    testWidgets('44A comparte con los barrios elegidos', (tester) async {
      await pumpRoute(tester, AppRoutes.interbarrial);
      await tapVisible(tester, find.bySemanticsLabel('Compartir alerta'));

      await tapVisible(
        tester,
        find.text('La alerta no incluye nombres, ausencias ni direcciones.'),
      );
      await tapVisible(tester, _button('Revisar envío'));
      expect(find.text('Revisar y compartir alerta'), findsOneWidget);
      expect(
        find.text('Destinatarios: La Paz y Zamora Huayco'),
        findsOneWidget,
      );
      await tapVisible(tester, _button('Confirmar y compartir'));

      expect(
        find.text('Alerta compartida con La Paz y Zamora Huayco.'),
        findsOneWidget,
      );
    });

    testWidgets('sin conexión conserva el mensaje', (tester) async {
      final deps = await pumpRoute(tester, AppRoutes.interShare);
      deps.demo.scenario = DemoScenario.networkError;

      await tapVisible(
        tester,
        find.text('La alerta no incluye nombres, ausencias ni direcciones.'),
      );
      await tapVisible(tester, _button('Revisar envío'));
      await tapVisible(tester, _button('Confirmar y compartir'));

      expect(find.text('No se pudo compartir la alerta'), findsOneWidget);
      expect(
        find.textContaining('Se reportó una falla de alumbrado'),
        findsWidgets,
      );
    });
  });

  group('ADM 45 · Mensajes entre presidencias', () {
    testWidgets('envía un mensaje y bloquea teléfonos', (tester) async {
      await pumpRoute(tester, AppRoutes.interMessages, arguments: 'la-paz');
      expect(
        find.bySemanticsLabel(RegExp(r'^Presidencia de La Paz dijo')),
        findsOneWidget,
      );

      await enter(
        tester,
        find.byKey(const Key('message-draft')),
        'Mi número es 0991234512',
      );
      await tester.tap(find.byTooltip('Enviar mensaje'));
      await tester.pumpAndSettle();
      expect(
        find.textContaining('Quita el número de teléfono'),
        findsOneWidget,
      );

      await enter(
        tester,
        find.byKey(const Key('message-draft')),
        'Confirmado el viernes.',
      );
      await tester.tap(find.byTooltip('Enviar mensaje'));
      await tester.pumpAndSettle();
      expect(find.text('Confirmado el viernes.'), findsOneWidget);
    });

    testWidgets('sin conexión deja el mensaje como borrador', (tester) async {
      final deps = await pumpRoute(
        tester,
        AppRoutes.interMessages,
        arguments: 'la-paz',
      );
      deps.demo.scenario = DemoScenario.networkError;

      await enter(
        tester,
        find.byKey(const Key('message-draft')),
        'Borrador importante',
      );
      await tester.tap(find.byTooltip('Enviar mensaje'));
      await tester.pumpAndSettle();

      expect(find.text('Mensaje sin enviar'), findsOneWidget);
      expect(find.text('Borrador importante'), findsOneWidget);
    });
  });

  group('ADM 46 · Estadísticas', () {
    testWidgets('muestra totales y oculta grupos pequeños', (tester) async {
      await pumpRoute(tester, AppRoutes.interStats);

      expect(find.text('24'), findsOneWidget);
      expect(find.text('75 % del total'), findsOneWidget);
      expect(find.bySemanticsLabel('La Paz: 14 alertas'), findsOneWidget);

      await tapVisible(tester, find.text('Noviembre 2026'));
      await tester.tap(find.text('Octubre 2026').last);
      await tester.pumpAndSettle();

      expect(
        find.bySemanticsLabel('Zamora Huayco: menos de 5, no se muestra'),
        findsOneWidget,
      );
    });
  });
}
