import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_auth_repository.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Future<void> _continue(WidgetTester tester) =>
    tapVisible(tester, find.widgetWithText(TextButton, 'Continuar'));

Future<void> _fillStepOne(WidgetTester tester) async {
  await enter(tester, bsField('Nombres'), 'Ana');
  await enter(tester, bsField('Apellidos'), 'Torres');
  await enter(
    tester,
    find.byKey(const Key('register-national-id')),
    '0102030405',
  );
  await enter(tester, find.byKey(const Key('register-phone')), '0991234512');
}

Future<void> _fillStepTwo(WidgetTester tester) async {
  await enter(tester, bsField('Dirección'), 'Calle Principal, vivienda 12');
  await tapVisible(tester, find.byType(DropdownButtonFormField<String>));
  await tester.tap(find.text('Norte').last);
  await tester.pumpAndSettle();
  await enter(tester, find.byKey(const Key('register-password')), 'Barrio2026');
  await enter(tester, find.byKey(const Key('register-confirm')), 'Barrio2026');
  await tapVisible(tester, find.textContaining('Acepto el uso de mis datos'));
}

Future<void> _validate(WidgetTester tester, String code) async {
  await enter(tester, find.byKey(const Key('register-code')), code);
  final button =
      find
          .widgetWithText(TextButton, 'Validar y crear cuenta')
          .evaluate()
          .isEmpty
      ? find.widgetWithText(TextButton, 'Corregir y validar')
      : find.widgetWithText(TextButton, 'Validar y crear cuenta');
  await tapVisible(tester, button);
}

void main() {
  testWidgets('ACC 15 paso 1 marca los campos y conserva los datos', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.register);
    expect(find.text('PASO 1 DE 3 · TUS DATOS'), findsOneWidget);

    await enter(tester, bsField('Nombres'), 'Ana');
    await enter(
      tester,
      find.byKey(const Key('register-national-id')),
      '123456789',
    );
    await enter(tester, find.byKey(const Key('register-phone')), '09');
    await _continue(tester);

    expect(find.text('Revisa tus datos'), findsOneWidget);
    expect(find.text('Ingresa tus apellidos.'), findsOneWidget);
    expect(
      find.text('Ingresa 10 dígitos y verifica el número.'),
      findsOneWidget,
    );
    expect(find.text('Completa los 10 dígitos del teléfono.'), findsOneWidget);
    expect(find.text('Ana'), findsOneWidget);
  });

  testWidgets('paso 2 exige sector, contraseña válida y consentimiento', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.register);
    await _fillStepOne(tester);
    await _continue(tester);
    expect(find.text('PASO 2 DE 3 · HOGAR Y ACCESO'), findsOneWidget);

    await enter(tester, find.byKey(const Key('register-password')), 'corta1');
    await enter(tester, find.byKey(const Key('register-confirm')), 'otra');
    await _continue(tester);

    expect(find.text('Selecciona una opción para continuar.'), findsOneWidget);
    expect(
      find.text('Usa al menos 8 caracteres con letras y números.'),
      findsOneWidget,
    );
    expect(find.text('Las contraseñas no coinciden.'), findsOneWidget);
    expect(
      find.text('Necesitamos tu aceptación para validar tu pertenencia.'),
      findsOneWidget,
    );
  });

  testWidgets('la flecha atrás vuelve al paso anterior sin perder datos', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.register);
    await _fillStepOne(tester);
    await _continue(tester);

    await tester.tap(find.byTooltip('Volver'));
    await tester.pumpAndSettle();

    expect(find.text('PASO 1 DE 3 · TUS DATOS'), findsOneWidget);
    expect(find.text('0102030405'), findsOneWidget);
  });

  testWidgets('ACC 06 código JIP-0000 no es válido y se puede corregir', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.register);
    await _fillStepOne(tester);
    await _continue(tester);
    await _fillStepTwo(tester);
    await _continue(tester);
    expect(find.text('Valida tu pertenencia'), findsOneWidget);

    await _validate(tester, DemoAccount.invalidCode);

    expect(find.text('Código no válido'), findsOneWidget);
    expect(
      find.text('El código no existe o no corresponde a Jipiro.'),
      findsOneWidget,
    );
    expect(find.text('Corregir y validar'), findsOneWidget);

    await _validate(tester, DemoAccount.validCode);
    expect(find.text('¡Ya eres parte!'), findsOneWidget);
    expect(find.text('Ana Torres · Barrio Jipiro'), findsOneWidget);
  });

  testWidgets('ACC 07 código JIP-2026 crea la cuenta e inicia sesión', (
    tester,
  ) async {
    final deps = await pumpRoute(tester, AppRoutes.register);
    await _fillStepOne(tester);
    await _continue(tester);
    await _fillStepTwo(tester);
    await _continue(tester);

    await _validate(tester, 'jip-2026');

    expect(find.text('¡Ya eres parte!'), findsOneWidget);
    expect(deps.session.isSignedIn, isTrue);
  });

  testWidgets('paso 3 sin conexión avisa y conserva el código', (tester) async {
    final deps = await pumpRoute(tester, AppRoutes.register);
    await _fillStepOne(tester);
    await _continue(tester);
    await _fillStepTwo(tester);
    await _continue(tester);

    deps.demo.scenario = DemoScenario.networkError;
    await _validate(tester, DemoAccount.validCode);

    expect(find.text('No pudimos conectar'), findsOneWidget);
    expect(find.text(DemoAccount.validCode), findsOneWidget);
  });

  testWidgets('con texto al 200 % el paso 2 no se desborda', (tester) async {
    await pumpRoute(tester, AppRoutes.register, textScale: 2);
    await _fillStepOne(tester);
    await _continue(tester);
    expect(tester.takeException(), isNull);
  });
}
