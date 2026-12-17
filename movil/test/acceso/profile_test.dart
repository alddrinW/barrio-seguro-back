import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_auth_repository.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

void main() {
  testWidgets('ACC 12 enmascara cédula y teléfono', (tester) async {
    await pumpRoute(tester, AppRoutes.profile, signedIn: true);

    expect(find.text('Ana Torres'), findsOneWidget);
    expect(find.text('Morador validado'), findsOneWidget);
    expect(find.text('••••••1234'), findsOneWidget);
    expect(find.text('09••••••12'), findsOneWidget);
    expect(find.text('0991234512'), findsNothing);
  });

  testWidgets('la barra inferior marca Perfil como seleccionado', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.profile, signedIn: true);
    final handle = tester.ensureSemantics();

    expect(
      tester.getSemantics(find.bySemanticsLabel('Perfil')),
      matchesSemantics(
        isButton: true,
        hasSelectedState: true,
        isSelected: true,
        hasTapAction: true,
        label: 'Perfil',
      ),
    );

    handle.dispose();
  });

  testWidgets('sin sesión invita a iniciar sesión', (tester) async {
    await pumpRoute(tester, AppRoutes.profile);
    expect(find.text('Inicia sesión para ver tu perfil'), findsOneWidget);
  });

  testWidgets('ACC 13 valida el teléfono y ACC 23 confirma al guardar', (
    tester,
  ) async {
    final deps = await pumpRoute(tester, AppRoutes.profile, signedIn: true);

    await tapVisible(tester, find.text('Editar perfil'));
    expect(find.text('Bloqueado'), findsNWidgets(2));

    await enter(tester, find.byKey(const Key('edit-phone')), '0991');
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar cambios'),
    );
    expect(find.text('No se guardaron cambios'), findsOneWidget);
    expect(find.text('Completa los 10 dígitos del teléfono.'), findsOneWidget);

    await enter(tester, find.byKey(const Key('edit-phone')), '0987654321');
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar cambios'),
    );

    expect(
      find.text('Cambios guardados. Tu rol y validación no cambian.'),
      findsOneWidget,
    );
    expect(deps.session.profile?.phone, '0987654321');
    expect(find.text('09••••••21'), findsOneWidget);
  });

  testWidgets('ACC 13 sin conexión no pierde los cambios', (tester) async {
    final deps = await pumpRoute(tester, AppRoutes.editProfile, signedIn: true);
    deps.demo.scenario = DemoScenario.networkError;

    await enter(tester, bsField('Nombres'), 'Ana María');
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar cambios'),
    );

    expect(find.text('No pudimos conectar'), findsOneWidget);
    expect(find.text('Ana María'), findsOneWidget);
    expect(deps.session.profile?.firstName, 'Ana');
  });

  testWidgets('ACC 16 marca contraseña actual incorrecta', (tester) async {
    await pumpRoute(tester, AppRoutes.changePassword, signedIn: true);

    await enter(tester, find.byKey(const Key('change-current')), 'Incorrecta1');
    await enter(tester, find.byKey(const Key('change-next')), 'Nueva2027');
    await enter(tester, find.byKey(const Key('change-confirm')), 'Nueva2027');
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar contraseña'),
    );

    expect(find.text('No se guardaron cambios'), findsOneWidget);
    expect(find.text('La contraseña actual no es correcta.'), findsOneWidget);
    expect(find.text('Recuperar mi acceso'), findsOneWidget);
  });

  testWidgets('ACC 16 valida requisitos y coincidencia antes de enviar', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.changePassword, signedIn: true);

    await enter(
      tester,
      find.byKey(const Key('change-current')),
      DemoAccount.password,
    );
    await enter(tester, find.byKey(const Key('change-next')), 'corta');
    await enter(tester, find.byKey(const Key('change-confirm')), 'otra');
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar contraseña'),
    );

    expect(
      find.text('Usa al menos 8 caracteres con letras y números.'),
      findsOneWidget,
    );
    expect(find.text('Las contraseñas no coinciden.'), findsOneWidget);
  });

  testWidgets('ACC 14 al cambiar la contraseña cierra la sesión', (
    tester,
  ) async {
    final deps = await pumpRoute(
      tester,
      AppRoutes.changePassword,
      signedIn: true,
    );

    await enter(
      tester,
      find.byKey(const Key('change-current')),
      DemoAccount.password,
    );
    await enter(tester, find.byKey(const Key('change-next')), 'Nueva2027');
    await enter(tester, find.byKey(const Key('change-confirm')), 'Nueva2027');
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar contraseña'),
    );

    expect(deps.session.isSignedIn, isFalse);
    expect(find.text('Iniciar sesión'), findsWidgets);
    expect(
      find.text('Contraseña actualizada. Vuelve a iniciar sesión.'),
      findsOneWidget,
    );
  });

  testWidgets('cerrar sesión vuelve a Bienvenida', (tester) async {
    final deps = await pumpRoute(tester, AppRoutes.profile, signedIn: true);

    await tapVisible(tester, find.text('Cerrar sesión'));

    expect(find.text('Juntos por un barrio más seguro'), findsOneWidget);
    expect(deps.session.isSignedIn, isFalse);
  });

  testWidgets('ACC 24 / ACC 26 unidad familiar vacía y agregar familiar', (
    tester,
  ) async {
    await pumpRoute(tester, AppRoutes.profile, signedIn: true);

    await tapVisible(tester, find.text('Unidad familiar · Familia Torres'));

    expect(find.text('Aún no hay otros familiares'), findsOneWidget);
    expect(find.text('Titular · 1 integrante'), findsOneWidget);

    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Agregar familiar'),
    );

    // Valida campos requeridos.
    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar familiar'),
    );
    expect(find.text('Ingresa los nombres del familiar.'), findsOneWidget);
    expect(find.text('Ingresa los apellidos del familiar.'), findsOneWidget);
    expect(find.text('Selecciona un parentesco o vínculo.'), findsOneWidget);

    await enter(tester, find.byKey(const Key('family-first-name')), 'Carlos');
    await enter(tester, find.byKey(const Key('family-last-name')), 'Torres');
    await tapVisible(
      tester,
      find.descendant(
        of: find.byKey(const Key('family-relation')),
        matching: find.byType(DropdownButtonFormField<String>),
      ),
    );
    await tester.tap(find.text('Cónyuge').last);
    await tester.pumpAndSettle();

    await tapVisible(
      tester,
      find.widgetWithText(TextButton, 'Guardar familiar'),
    );

    expect(find.text('Carlos Torres'), findsOneWidget);
    expect(find.text('Cónyuge'), findsOneWidget);
    expect(
      find.text('Familia Torres · 2 integrantes. Ana Torres es la titular.'),
      findsOneWidget,
    );
  });

  testWidgets('ACC 24 escenario empty y error de red en unidad familiar', (
    tester,
  ) async {
    final deps = TestDeps()..demo.scenario = DemoScenario.networkError;
    await pumpRoute(tester, AppRoutes.familyUnit, deps: deps, signedIn: true);

    expect(find.text('No pudimos cargar la unidad familiar'), findsOneWidget);

    deps.demo.scenario = DemoScenario.empty;
    await tapVisible(tester, find.widgetWithText(TextButton, 'Reintentar'));
    expect(find.text('Aún no hay otros familiares'), findsOneWidget);
  });
}
