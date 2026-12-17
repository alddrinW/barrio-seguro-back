// Genera las capturas del PR en docs/capturas/ con las fuentes reales.
// No forma parte de la suite: flutter test tool/capturas_test.dart
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_auth_repository.dart';
import 'package:movil/navigation/app_routes.dart';

import '../test/helpers/test_app.dart';

const _outDir = 'docs/capturas/acceso';

Future<void> _loadFonts() async {
  Future<void> load(String family, List<String> paths) async {
    final loader = FontLoader(family);
    for (final p in paths) {
      final bytes = File(p).readAsBytesSync();
      loader.addFont(Future.value(ByteData.view(bytes.buffer)));
    }
    await loader.load();
  }

  await load('Montserrat', [
    'assets/fonts/Montserrat-SemiBold.ttf',
    'assets/fonts/Montserrat-Bold.ttf',
  ]);
  await load('Inter', [
    'assets/fonts/Inter-Regular.ttf',
    'assets/fonts/Inter-Medium.ttf',
    'assets/fonts/Inter-SemiBold.ttf',
  ]);
  final sdk = Platform.environment['FLUTTER_ROOT']!;
  await load('MaterialIcons', [
    '$sdk/bin/cache/artifacts/material_fonts/materialicons-regular.otf',
  ]);
}

Future<void> _shot(WidgetTester tester, String name) async {
  await tester.runAsync(() async {
    for (final e in find.byType(Image).evaluate()) {
      final img = e.widget as Image;
      await precacheImage(img.image, e);
    }
  });
  await tester.pumpAndSettle();
  await tester.runAsync(() async {
    final boundary = tester.renderObject<RenderRepaintBoundary>(
      find.byKey(appCaptureKey),
    );
    final image = await boundary.toImage(pixelRatio: 2);
    final data = await image.toByteData(format: ui.ImageByteFormat.png);
    File('$_outDir/$name.png')
      ..createSync(recursive: true)
      ..writeAsBytesSync(data!.buffer.asUint8List());
  });
}

/// Lleva cada lista al inicio para capturar la pantalla como en Figma.
Future<void> _toTop(WidgetTester tester) async {
  for (final state in tester.stateList<ScrollableState>(
    find.byType(Scrollable),
  )) {
    state.position.jumpTo(0);
  }
  await tester.pumpAndSettle();
}

Future<void> _login(WidgetTester tester, String password) async {
  await enter(tester, find.byKey(const Key('login-identifier')), '0102030405');
  await enter(tester, find.byKey(const Key('login-password')), password);
  final retry = find.widgetWithText(TextButton, 'Reintentar');
  await tapVisible(
    tester,
    retry.evaluate().isNotEmpty
        ? retry
        : find.widgetWithText(TextButton, 'Iniciar sesión'),
  );
}

void main() {
  setUpAll(_loadFonts);

  testWidgets('ACC 01', (t) async {
    await pumpRoute(t, AppRoutes.welcome);
    await _shot(t, 'ACC-01-bienvenida');
  });

  testWidgets('ACC 02 / 03 / 25', (t) async {
    await pumpRoute(t, AppRoutes.login);
    await _shot(t, 'ACC-02-iniciar-sesion');
    await _login(t, 'Incorrecta1');
    await _toTop(t);
    await _shot(t, 'ACC-03-error-de-acceso');
    for (var i = 0; i < 4; i++) {
      await _login(t, 'Incorrecta$i');
    }
    await _shot(t, 'ACC-25-demasiados-intentos');
    await t.pump(const Duration(minutes: 15));
  });

  testWidgets('ACC 21 / 22', (t) async {
    final deps = TestDeps()..demo.scenario = DemoScenario.slow;
    await pumpRoute(t, AppRoutes.login, deps: deps);
    await enter(t, find.byKey(const Key('login-identifier')), '0102030405');
    await enter(t, find.byKey(const Key('login-password')), 'Barrio2026');
    await t.tap(find.widgetWithText(TextButton, 'Iniciar sesión'));
    await t.pump(const Duration(milliseconds: 100));
    await t.runAsync(() async {
      final boundary = t.renderObject<RenderRepaintBoundary>(
        find.byKey(appCaptureKey),
      );
      final image = await boundary.toImage(pixelRatio: 2);
      final data = await image.toByteData(format: ui.ImageByteFormat.png);
      File('$_outDir/ACC-21-verificando.png')
          .writeAsBytesSync(data!.buffer.asUint8List());
    });
    await t.pump(const Duration(seconds: 3));
    await t.pumpAndSettle();

    final offline = TestDeps()..demo.scenario = DemoScenario.networkError;
    await pumpRoute(t, AppRoutes.login, deps: offline);
    await _login(t, 'Barrio2026');
    await _shot(t, 'ACC-22-sin-conexion');
  });

  testWidgets('ACC 04 / 15 / 04b / 05 / 06 / 07', (t) async {
    await pumpRoute(t, AppRoutes.register);
    await _shot(t, 'ACC-04-crear-cuenta-paso-1');
    await enter(t, bsField('Nombres'), 'Ana');
    await enter(t, find.byKey(const Key('register-national-id')), '123456789');
    await enter(t, find.byKey(const Key('register-phone')), '09');
    await tapVisible(t, find.widgetWithText(TextButton, 'Continuar'));
    await _toTop(t);
    await _shot(t, 'ACC-15-revisa-tus-datos');

    await enter(t, bsField('Apellidos'), 'Torres');
    await enter(t, find.byKey(const Key('register-national-id')), '0102030405');
    await enter(t, find.byKey(const Key('register-phone')), '0991234512');
    await tapVisible(t, find.widgetWithText(TextButton, 'Continuar'));
    await _shot(t, 'ACC-04b-crear-cuenta-paso-2');

    await enter(t, bsField('Dirección'), 'Calle Principal, vivienda 12');
    await tapVisible(t, find.byType(DropdownButtonFormField<String>));
    await t.tap(find.text('Norte').last);
    await t.pumpAndSettle();
    await enter(t, find.byKey(const Key('register-password')), 'Barrio2026');
    await enter(t, find.byKey(const Key('register-confirm')), 'Barrio2026');
    await tapVisible(t, find.textContaining('Acepto el uso de mis datos'));
    await tapVisible(t, find.widgetWithText(TextButton, 'Continuar'));
    await _shot(t, 'ACC-05-validar-pertenencia');

    await enter(t, find.byKey(const Key('register-code')), 'JIP-0000');
    await tapVisible(
      t,
      find.widgetWithText(TextButton, 'Validar y crear cuenta'),
    );
    await _toTop(t);
    await _shot(t, 'ACC-06-codigo-no-valido');

    await enter(t, find.byKey(const Key('register-code')), 'JIP-2026');
    await tapVisible(t, find.widgetWithText(TextButton, 'Corregir y validar'));
    await _shot(t, 'ACC-07-cuenta-registrada');
  });

  testWidgets('ACC 08 / 18 / 09 / 10 / 11 / 17', (t) async {
    await pumpRoute(t, AppRoutes.recoverPassword);
    await enter(t, find.byKey(const Key('recover-email')), 'ana@example.com');
    await _shot(t, 'ACC-08-recuperar-contrasena');
    await tapVisible(t, find.text('No registré correo'));
    await _shot(t, 'ACC-18-no-registraste-correo');
    await t.tap(find.text('Entendido'));
    await t.pumpAndSettle();
    await tapVisible(t, find.widgetWithText(TextButton, 'Enviar enlace'));
    await _shot(t, 'ACC-09-revisa-tu-correo');

    await pumpRoute(
      t,
      AppRoutes.newPassword,
      arguments: DemoAccount.resetToken,
    );
    await enter(t, find.byKey(const Key('new-password')), 'Nueva2027');
    await _shot(t, 'ACC-10-nueva-contrasena');
    await enter(t, find.byKey(const Key('new-password-confirm')), 'Nueva2027');
    await tapVisible(
      t,
      find.widgetWithText(TextButton, 'Guardar nueva contraseña'),
    );
    await _shot(t, 'ACC-11-contrasena-actualizada');

    final expired = TestDeps()..demo.expiredResetLink = true;
    await pumpRoute(
      t,
      AppRoutes.newPassword,
      deps: expired,
      arguments: DemoAccount.resetToken,
    );
    await _shot(t, 'ACC-17-solicita-un-enlace-nuevo');
  });

  testWidgets('ACC 12 / 13 / 23 / 14 / 16', (t) async {
    await pumpRoute(t, AppRoutes.profile, signedIn: true);
    await _shot(t, 'ACC-12-mi-perfil');
    await tapVisible(t, find.text('Editar perfil'));
    await _shot(t, 'ACC-13-editar-perfil');
    await tapVisible(t, find.widgetWithText(TextButton, 'Guardar cambios'));
    await _shot(t, 'ACC-23-cambios-guardados');
    await t.pump(const Duration(seconds: 5));

    await pumpRoute(t, AppRoutes.changePassword, signedIn: true);
    await _shot(t, 'ACC-14-cambiar-contrasena');
    await enter(t, find.byKey(const Key('change-current')), 'Incorrecta1');
    await enter(t, find.byKey(const Key('change-next')), 'corta');
    await enter(t, find.byKey(const Key('change-confirm')), 'otra');
    await tapVisible(t, find.widgetWithText(TextButton, 'Guardar contraseña'));
    await _toTop(t);
    await _shot(t, 'ACC-16-revisa-tu-contrasena');
  });

  testWidgets('Texto al 200 % y modo demo', (t) async {
    await pumpRoute(t, AppRoutes.login, textScale: 2);
    await _shot(t, 'A11Y-iniciar-sesion-texto-200');
    await pumpRoute(t, AppRoutes.demo);
    await _shot(t, 'DEMO-modo-demo');
  });
}
