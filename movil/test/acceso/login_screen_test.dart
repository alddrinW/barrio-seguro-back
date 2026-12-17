import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_auth_repository.dart';
import 'package:movil/navigation/app_routes.dart';
import 'package:movil/screens/home/home_screen.dart';

import '../helpers/test_app.dart';

Future<void> _login(WidgetTester tester, String id, String password) async {
  await enter(tester, find.byKey(const Key('login-identifier')), id);
  await enter(tester, find.byKey(const Key('login-password')), password);
  final submit =
      find.widgetWithText(TextButton, 'Iniciar sesión').evaluate().isNotEmpty
      ? find.widgetWithText(TextButton, 'Iniciar sesión')
      : find.widgetWithText(TextButton, 'Reintentar');
  await tapVisible(tester, submit);
}

void main() {
  testWidgets('ACC 02 muestra el formulario con cédula por defecto', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.login);

    expect(find.text('ACCESO A TU CUENTA'), findsOneWidget);
    expect(find.text('Cédula'), findsWidgets);
    expect(find.text('10 dígitos, sin guiones.'), findsOneWidget);
    expect(find.text('Acceso según tus permisos'), findsOneWidget);
  });

  testWidgets('valida campos vacíos sin llamar al servidor', (tester) async {
    await pumpRoute(tester, AppRoutes.login);

    await tapVisible(tester, find.widgetWithText(TextButton, 'Iniciar sesión'));

    expect(find.text('Ingresa tu número de cédula.'), findsOneWidget);
    expect(find.text('Ingresa tu contraseña.'), findsOneWidget);
  });

  testWidgets('ACC 03 contraseña incorrecta muestra el error de acceso', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.login);

    await _login(tester, DemoAccount.nationalId, 'Incorrecta1');

    expect(find.text('No pudimos iniciar sesión'), findsOneWidget);
    expect(find.text('Verifica tu contraseña.'), findsOneWidget);
    expect(find.text('¿Cuenta suspendida o bloqueada?'), findsOneWidget);
    expect(find.text('Reintentar'), findsOneWidget);
  });

  testWidgets('ACC 25 bloquea 15 minutos tras 5 intentos fallidos', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.login);

    for (var i = 0; i < 5; i++) {
      await _login(tester, DemoAccount.nationalId, 'Incorrecta$i');
    }

    expect(find.text('Demasiados intentos'), findsOneWidget);
    expect(find.textContaining('15 minutos'), findsWidgets);

    await tester.tap(find.text('Entendido'));
    await tester.pumpAndSettle();
    expect(find.text('Acceso bloqueado por unos minutos'), findsOneWidget);

    // Aun con la contraseña correcta, el botón queda deshabilitado.
    final button = tester.widget<TextButton>(
      find.widgetWithText(TextButton, 'Iniciar sesión'),
    );
    expect(button.onPressed, isNull);

    // Pasado el bloqueo el formulario vuelve a estar disponible.
    await tester.pump(const Duration(minutes: 15));
    await tester.pumpAndSettle();
    expect(find.text('Acceso bloqueado por unos minutos'), findsNothing);
  });

  testWidgets('ACC 22 sin conexión conserva los datos', (tester) async {
    final deps = TestDeps()..demo.scenario = DemoScenario.networkError;
    await pumpRoute(tester, AppRoutes.login, deps: deps);

    await _login(tester, DemoAccount.nationalId, DemoAccount.password);

    expect(find.text('No pudimos conectar'), findsOneWidget);
    expect(find.text(DemoAccount.nationalId), findsOneWidget);
    expect(find.text('Volver al acceso'), findsOneWidget);
  });

  testWidgets('ACC 21 muestra "Procesando…" y deshabilita el envío', (
    tester,
  ) async {
    final deps = TestDeps()..demo.scenario = DemoScenario.slow;
    await pumpRoute(tester, AppRoutes.login, deps: deps);

    await enter(
      tester,
      find.byKey(const Key('login-identifier')),
      DemoAccount.nationalId,
    );
    await enter(
      tester,
      find.byKey(const Key('login-password')),
      DemoAccount.password,
    );
    await tester.ensureVisible(
      find.widgetWithText(TextButton, 'Iniciar sesión'),
    );
    await tester.tap(find.widgetWithText(TextButton, 'Iniciar sesión'));
    await tester.pump();

    expect(find.text('Procesando…'), findsOneWidget);
    expect(
      find.text(
        'Las acciones de envío quedan deshabilitadas mientras se valida.',
      ),
      findsOneWidget,
    );

    await tester.pump(const Duration(seconds: 3));
    await tester.pumpAndSettle();
    expect(find.byType(HomeScreen), findsOneWidget);
  });

  testWidgets('acceso correcto con correo abre Inicio y guarda la sesión', (
    tester,
  ) async {
    final deps = await pumpRoute(tester, AppRoutes.login);

    await tester.tap(find.text('Correo electrónico'));
    await tester.pumpAndSettle();
    await _login(tester, DemoAccount.email, DemoAccount.password);

    expect(find.byType(HomeScreen), findsOneWidget);
    expect(deps.session.profile?.fullName, 'Ana Torres');
  });

  testWidgets('"Ver" muestra la contraseña y se anuncia como acción', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.login);
    final handle = tester.ensureSemantics();

    expect(find.bySemanticsLabel('Mostrar contraseña'), findsOneWidget);
    await tester.tap(find.text('Ver'));
    await tester.pump();
    expect(find.text('Ocultar'), findsOneWidget);
    expect(find.bySemanticsLabel('Ocultar contraseña'), findsOneWidget);

    handle.dispose();
  });

  testWidgets('con texto al 200 % no hay desbordes', (tester) async {
    await pumpRoute(tester, AppRoutes.login, textScale: 2);
    expect(tester.takeException(), isNull);

    await tapVisible(tester, find.widgetWithText(TextButton, 'Iniciar sesión'));
    expect(tester.takeException(), isNull);
  });

  testWidgets('ACC 19 solicitud pendiente y actualización a rechazada (ACC 30)', (
    tester,
  ) async {
    final deps = TestDeps()..demo.accountState = DemoAccountState.pending;
    await pumpRoute(tester, AppRoutes.login, deps: deps);

    await _login(tester, DemoAccount.nationalId, DemoAccount.password);

    expect(find.text('Solicitud pendiente'), findsOneWidget);
    expect(find.text('En revisión'), findsOneWidget);
    expect(find.text('Revisión de la directiva'), findsOneWidget);

    deps.demo.accountState = DemoAccountState.rejected;
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Actualizar estado'),
    );

    expect(find.text('No se aprobó tu solicitud'), findsOneWidget);
    expect(find.text('Rechazada'), findsOneWidget);
    expect(find.text('Pedir revisión'), findsOneWidget);
  });

  testWidgets('ACC 20 cuenta inactiva abre pantalla y permite pedir revisión', (
    tester,
  ) async {
    final deps = TestDeps()..demo.accountState = DemoAccountState.inactive;
    await pumpRoute(tester, AppRoutes.login, deps: deps);

    await _login(tester, DemoAccount.nationalId, DemoAccount.password);

    expect(find.text('Tu cuenta está inactiva'), findsOneWidget);
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Contactar a la directiva'),
    );

    // Valida motivo obligatorio en la hoja.
    await tapVisible(tester, find.widgetWithText(TextButton, 'Enviar solicitud'));
    expect(find.text('Escribe el motivo de tu solicitud.'), findsOneWidget);

    await enter(
      tester,
      find.byKey(const Key('account-review-note')),
      'Regresé al barrio y necesito reactivar mi cuenta.',
    );
    await tapVisible(tester, find.widgetWithText(TextButton, 'Enviar solicitud'));
    expect(
      find.text('Solicitud de revisión enviada a la directiva.'),
      findsOneWidget,
    );
  });

  testWidgets('ACC 35 cuenta suspendida muestra motivo, vigencia y revisión', (
    tester,
  ) async {
    final deps = TestDeps()..demo.accountState = DemoAccountState.suspended;
    await pumpRoute(tester, AppRoutes.login, deps: deps);

    await _login(tester, DemoAccount.nationalId, DemoAccount.password);

    expect(find.text('Tu cuenta está suspendida'), findsOneWidget);
    expect(find.text('Suspensión temporal'), findsOneWidget);
    expect(
      find.text('Incumplimiento de las normas de convivencia.'),
      findsOneWidget,
    );
    expect(find.text('Hasta el 20 dic 2026'), findsOneWidget);
  });
}
