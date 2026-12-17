import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/fake_auth_repository.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

void main() {
  testWidgets('ACC 08 valida el correo antes de enviar', (tester) async {
    await pumpRoute(tester, AppRoutes.recoverPassword);

    await enter(tester, find.byKey(const Key('recover-email')), 'ana@');
    await tapVisible(tester, find.widgetWithText(TextButton, 'Enviar enlace'));

    expect(
      find.text('Revisa el formato del correo (ejemplo: ana@correo.com).'),
      findsOneWidget,
    );
  });

  testWidgets(
    'ACC 08 → ACC 09 con un mensaje que no revela si la cuenta existe',
    (tester) async {
      await pumpRoute(tester, AppRoutes.recoverPassword);

      await enter(
        tester,
        find.byKey(const Key('recover-email')),
        'nadie@example.com',
      );
      await tapVisible(
        tester,
        find.widgetWithText(TextButton, 'Enviar enlace'),
      );

      expect(find.text('Revisa tu correo'), findsOneWidget);
      expect(
        find.textContaining('Si existe una cuenta con ese correo'),
        findsOneWidget,
      );
    },
  );

  testWidgets('ACC 18 explica qué hacer si no registró correo', (tester) async {
    await pumpRoute(tester, AppRoutes.recoverPassword);

    await tapVisible(tester, find.text('No registré correo'));

    expect(find.text('¿No registraste correo?'), findsOneWidget);
    expect(find.text('Sí tengo correo registrado'), findsOneWidget);
    await tester.tap(find.text('Entendido'));
    await tester.pumpAndSettle();
    expect(find.text('¿No registraste correo?'), findsNothing);
  });

  testWidgets('ACC 10 exige requisitos y coincidencia', (tester) async {
    await pumpRoute(
      tester,
      AppRoutes.newPassword,
      arguments: DemoAccount.resetToken,
    );
    expect(find.text('Nueva contraseña'), findsWidgets);
    expect(
      find.bySemanticsLabel('Mínimo 8 caracteres: pendiente'),
      findsOneWidget,
    );

    await enter(tester, find.byKey(const Key('new-password')), 'Nueva2027');
    expect(
      find.bySemanticsLabel('Mínimo 8 caracteres: cumplido'),
      findsOneWidget,
    );
    await enter(
      tester,
      find.byKey(const Key('new-password-confirm')),
      'Nueva2028',
    );
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar nueva contraseña'),
    );

    expect(find.text('Las contraseñas no coinciden.'), findsOneWidget);
  });

  testWidgets('ACC 10 rechaza repetir la contraseña anterior', (tester) async {
    await pumpRoute(
      tester,
      AppRoutes.newPassword,
      arguments: DemoAccount.resetToken,
    );

    await enter(
      tester,
      find.byKey(const Key('new-password')),
      DemoAccount.password,
    );
    await enter(
      tester,
      find.byKey(const Key('new-password-confirm')),
      DemoAccount.password,
    );
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar nueva contraseña'),
    );

    expect(
      find.text('Usa una contraseña distinta a la anterior.'),
      findsOneWidget,
    );
  });

  testWidgets('ACC 10 → ACC 11 y la nueva contraseña sirve para entrar', (
    tester,
  ) async {
    final deps = await pumpRoute(
      tester,
      AppRoutes.newPassword,
      arguments: DemoAccount.resetToken,
    );

    await enter(tester, find.byKey(const Key('new-password')), 'Nueva2027');
    await enter(
      tester,
      find.byKey(const Key('new-password-confirm')),
      'Nueva2027',
    );
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar nueva contraseña'),
    );

    expect(find.text('Contraseña actualizada'), findsOneWidget);
    await expectLater(
      deps.auth.changePassword(current: 'Nueva2027', next: 'Otra2028'),
      completes,
    );
  });

  testWidgets('ACC 17 enlace vencido pide uno nuevo', (tester) async {
    final deps = TestDeps()..demo.expiredResetLink = true;
    await pumpRoute(
      tester,
      AppRoutes.newPassword,
      deps: deps,
      arguments: DemoAccount.resetToken,
    );

    expect(find.text('Solicita un enlace nuevo'), findsOneWidget);
    expect(
      find.textContaining('No hemos cambiado tu contraseña'),
      findsOneWidget,
    );

    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Solicitar nuevo enlace'),
    );
    expect(find.text('¿Olvidaste tu contraseña?'), findsOneWidget);
  });
}
