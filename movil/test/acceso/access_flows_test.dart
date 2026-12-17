import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_auth_repository.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _btn(String label) => find.widgetWithText(TextButton, label);

void main() {
  group('Bienvenida y enlaces de acceso', () {
    testWidgets('abre invitación comunitaria y colaborador externo', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.welcome);

      await tapVisible(tester, _btn('Tengo una invitación comunitaria'));
      expect(find.text('Únete a tu barrio'), findsOneWidget);

      await tester.tap(find.byTooltip('Volver'));
      await tester.pumpAndSettle();

      await tapVisible(tester, _btn('Soy colaborador externo'));
      expect(find.text('Colabora con Jipiro'), findsOneWidget);
    });
  });

  group('Invitación comunitaria (ACC 27 / 28 / 29)', () {
    testWidgets('valida campo vacío y acepta código JIP-2026 hacia ACC 28', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.communityInvitation);

      await tapVisible(tester, _btn('Aceptar y enviar solicitud'));
      expect(
        find.text('Ingresa el código que te entregó la directiva.'),
        findsOneWidget,
      );

      await enter(
        tester,
        find.byKey(const Key('invitation-code')),
        DemoAccount.validCode,
      );
      expect(find.text('Código válido'), findsOneWidget);
      expect(find.text('Barrio: Jipiro'), findsOneWidget);

      await tapVisible(tester, _btn('Aceptar y enviar solicitud'));
      expect(find.text('Solicitud enviada'), findsOneWidget);
      expect(find.text('Pendiente de revisión'), findsOneWidget);

      await tapVisible(tester, _btn('Consultar estado de solicitud'));
      expect(find.text('Solicitud pendiente'), findsOneWidget);
    });

    testWidgets('ACC 29 muestra motivo vencida / agotada / inválida', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.communityInvitation);

      await enter(
        tester,
        find.byKey(const Key('invitation-code')),
        DemoAccount.expiredCode,
      );
      await tapVisible(tester, _btn('Aceptar y enviar solicitud'));
      expect(find.text('No pudimos usar el código'), findsOneWidget);
      expect(find.text('Vencida'), findsOneWidget);

      await tapVisible(tester, _btn('Ingresar otro código'));
      await enter(
        tester,
        find.byKey(const Key('invitation-code')),
        DemoAccount.exhaustedCode,
      );
      await tapVisible(tester, _btn('Aceptar y enviar solicitud'));
      expect(find.text('Agotada'), findsOneWidget);

      await tapVisible(tester, _btn('Ingresar otro código'));
      await enter(
        tester,
        find.byKey(const Key('invitation-code')),
        DemoAccount.invalidCode,
      );
      await tapVisible(tester, _btn('Aceptar y enviar solicitud'));
      expect(find.text('Inválida'), findsOneWidget);
    });

    testWidgets('error de red en ACC 27 conserva el código', (tester) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.networkError;
      await pumpRoute(tester, AppRoutes.communityInvitation, deps: deps);

      await enter(
        tester,
        find.byKey(const Key('invitation-code')),
        DemoAccount.validCode,
      );
      await tapVisible(tester, _btn('Aceptar y enviar solicitud'));

      expect(find.text('No pudimos conectar'), findsOneWidget);
      expect(find.text(DemoAccount.validCode), findsOneWidget);
    });
  });

  group('Acceso restringido (ACC 31)', () {
    testWidgets('muestra rol actual y permite volver al perfil', (tester) async {
      await pumpRoute(tester, AppRoutes.restrictedAccess, signedIn: true);

      expect(find.text('No tienes permiso'), findsOneWidget);
      expect(find.text('No es un error de contraseña'), findsOneWidget);
      expect(find.textContaining('Rol actual: Morador'), findsOneWidget);

      await tapVisible(tester, _btn('Volver a mi perfil'));
      expect(find.text('Ana Torres'), findsOneWidget);
    });

    testWidgets('desde Inicio al tocar Comité de barrio como morador abre ACC 31', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.home, signedIn: true);

      await tapVisible(tester, find.text('Comité de barrio'));
      expect(find.text('No tienes permiso'), findsOneWidget);
    });
  });

  group('Colaborador externo (ACC 32)', () {
    testWidgets('valida pasos 1 y 2 y registra colaborador con éxito', (
      tester,
    ) async {
      final deps = await pumpRoute(tester, AppRoutes.externalCollaborator);

      await tapVisible(tester, _btn('Continuar'));
      expect(find.text('Ingresa tus nombres y apellidos.'), findsOneWidget);
      expect(find.text('Ingresa tu número de cédula.'), findsOneWidget);
      expect(find.text('Ingresa tu institución.'), findsOneWidget);
      expect(find.text('Ingresa el código de colaborador.'), findsOneWidget);

      await enter(tester, find.byKey(const Key('collab-name')), 'Luis Mora');
      await enter(
        tester,
        find.byKey(const Key('collab-national-id')),
        DemoAccount.nationalId,
      );
      await enter(
        tester,
        find.byKey(const Key('collab-institution')),
        'Unidad de Policía Comunitaria',
      );
      await enter(
        tester,
        find.byKey(const Key('collab-code')),
        DemoAccount.collaboratorCode,
      );
      await tapVisible(tester, _btn('Continuar'));

      expect(find.text('Crea tu contraseña'), findsOneWidget);

      await enter(
        tester,
        find.byKey(const Key('collab-password')),
        'Colab2026',
      );
      await enter(
        tester,
        find.byKey(const Key('collab-confirm')),
        'Colab2026',
      );
      await tapVisible(
        tester,
        find.textContaining('Confirmo mi vínculo institucional'),
      );
      await tapVisible(tester, _btn('Registrar colaborador'));

      expect(find.text('Acceso habilitado'), findsOneWidget);
      expect(deps.session.profile?.roleLabel, 'Colaborador externo');
    });

    testWidgets('código de colaborador incorrecto vuelve al paso 1', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.externalCollaborator);

      await enter(tester, find.byKey(const Key('collab-name')), 'Luis Mora');
      await enter(
        tester,
        find.byKey(const Key('collab-national-id')),
        DemoAccount.nationalId,
      );
      await enter(
        tester,
        find.byKey(const Key('collab-institution')),
        'Cruz Roja',
      );
      await enter(
        tester,
        find.byKey(const Key('collab-code')),
        DemoAccount.invalidCode,
      );
      await tapVisible(tester, _btn('Continuar'));

      await enter(
        tester,
        find.byKey(const Key('collab-password')),
        'Colab2026',
      );
      await enter(
        tester,
        find.byKey(const Key('collab-confirm')),
        'Colab2026',
      );
      await tapVisible(
        tester,
        find.textContaining('Confirmo mi vínculo institucional'),
      );
      await tapVisible(tester, _btn('Registrar colaborador'));

      expect(find.text('Código no válido'), findsOneWidget);
      expect(find.text('Colabora con Jipiro'), findsOneWidget);
    });
  });

  group('Traspaso de presidencia (ACC 33 / 34)', () {
    testWidgets('valida campos, error de contraseña y completa traspaso', (
      tester,
    ) async {
      final deps = await pumpRoute(
        tester,
        AppRoutes.presidencyTransfer,
        signedIn: true,
      );

      await tapVisible(tester, _btn('Confirmar traspaso'));
      expect(
        find.text('Ingresa tu contraseña para confirmar.'),
        findsOneWidget,
      );

      await enter(
        tester,
        find.byKey(const Key('presidency-password')),
        'Incorrecta1',
      );
      await tapVisible(
        tester,
        find.textContaining('Revisé a la persona destinataria'),
      );
      await tapVisible(tester, _btn('Confirmar traspaso'));
      expect(find.text('No se completó el traspaso'), findsOneWidget);
      expect(find.text('La contraseña no es correcta.'), findsOneWidget);

      await enter(
        tester,
        find.byKey(const Key('presidency-password')),
        DemoAccount.password,
      );
      await tapVisible(tester, _btn('Confirmar traspaso'));

      expect(find.text('Presidencia transferida'), findsOneWidget);
      expect(
        find.textContaining('Luis Mora es la nueva presidencia'),
        findsOneWidget,
      );
      expect(deps.session.profile?.roleLabel, 'Morador');
    });

    testWidgets('se enlaza desde Resumen de la directiva', (tester) async {
      await pumpRoute(tester, AppRoutes.directiva);

      await tapVisible(tester, _btn('Traspasar presidencia'));
      expect(find.text('DIRECTIVA · ACCIÓN SENSIBLE'), findsOneWidget);
    });
  });

  group('Modo demo y texto al 200 %', () {
    testWidgets('Modo demo permite cambiar estado de cuenta', (tester) async {
      final deps = await pumpRoute(tester, AppRoutes.demo);

      await tapVisible(tester, find.text('Cuenta suspendida (ACC 35)'));
      expect(deps.demo.accountState, DemoAccountState.suspended);
    });

    testWidgets('ACC 24, 27, 31, 32 y 33 no se desbordan al 200 %', (
      tester,
    ) async {
      for (final route in [
        AppRoutes.familyUnit,
        AppRoutes.communityInvitation,
        AppRoutes.restrictedAccess,
        AppRoutes.externalCollaborator,
        AppRoutes.presidencyTransfer,
      ]) {
        await pumpRoute(tester, route, signedIn: true, textScale: 2);
        expect(tester.takeException(), isNull);
      }
    });
  });
}
