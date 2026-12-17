import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_seguridad_gestion_repository.dart';
import 'package:movil/data/repositories/seguridad_gestion_repository.dart';
import 'package:movil/models/seguridad_gestion_models.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _button(String label) => find.widgetWithText(TextButton, label);

void main() {
  group('FakeSeguridadGestionRepository', () {
    test('siembra 12 solicitudes pendientes y pagina de 4 en 4', () async {
      final repo = FakeSeguridadGestionRepository(
        settings: DemoSettings(baseLatency: Duration.zero),
      );
      final page1 = await repo.listResidentRequests(
        const ResidentFilter.defaults(),
      );
      expect(page1.pendingCount, 12);
      expect(page1.total, 12);
      expect(page1.pageCount, 3);
      expect(page1.items.length, 4);
      expect(page1.items.first.fullName, 'Luis Andrade');

      final page2 = await repo.listResidentRequests(
        const ResidentFilter.defaults(),
        page: 2,
      );
      expect(page2.items.length, 4);
      expect(page2.items.first.fullName, 'Carlos Mora');
    });

    test('protege al último Superadmin activo de degradación o suspensión', () async {
      final repo = FakeSeguridadGestionRepository(
        settings: DemoSettings(baseLatency: Duration.zero),
      );
      await expectLater(
        () => repo.changeUserRole(
          'ADM-001',
          newRole: UserRole.directiva,
          reason: 'Prueba de protección.',
        ),
        throwsA(isA<LastSuperadminException>()),
      );
      await expectLater(
        () => repo.updateUserAccountStatus(
          'ADM-001',
          newStatus: AccountStatus.suspendido,
          reason: 'Prueba de protección.',
        ),
        throwsA(isA<LastSuperadminException>()),
      );
    });
  });

  group('Validar moradores', () {
    testWidgets('se abre desde Resumen de la directiva y pagina', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.directiva);

      await tapVisible(tester, _button('Revisar moradores'));
      expect(find.text('12 solicitudes pendientes'), findsOneWidget);
      expect(find.text('Luis Andrade'), findsOneWidget);
      expect(find.text('Mostrando 1–4 de 12 solicitudes'), findsOneWidget);

      await tapVisible(tester, _button('Siguiente'));
      expect(find.text('2 de 3'), findsOneWidget);
      expect(find.text('Carlos Mora'), findsOneWidget);
    });

    testWidgets('filtra por búsqueda y permite limpiar cuando no hay resultados', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.validarMoradores);

      await enter(tester, find.byKey(const Key('moradores-search')), 'no existe');
      await tapVisible(tester, _button('Buscar'));
      expect(find.text('No hay solicitudes con estos filtros'), findsOneWidget);

      await tapVisible(tester, _button('Limpiar filtros'));
      expect(find.text('Luis Andrade'), findsOneWidget);
    });

    testWidgets('error de carga permite reintentar y texto al 200 % no desborda', (
      tester,
    ) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.networkError;
      await pumpRoute(tester, AppRoutes.validarMoradores, deps: deps);
      expect(find.text('No pudimos cargar las solicitudes'), findsOneWidget);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Reintentar'));
      expect(find.text('Luis Andrade'), findsOneWidget);

      await pumpRoute(tester, AppRoutes.validarMoradores, textScale: 2);
      expect(tester.takeException(), isNull);
    });
  });

  group('Revisar solicitud (pertenencia)', () {
    testWidgets('exige motivo, aprueba en modal y recarga lista al volver', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.validarMoradores);

      await tapVisible(
        tester,
        find.bySemanticsLabel('Revisar solicitud de Luis Andrade'),
      );
      expect(find.text('Solicitud de registro · Luis Andrade'), findsOneWidget);
      expect(find.text('FA-042 · Andrade'), findsOneWidget);
      expect(find.text('72 / 90 familias'), findsOneWidget);

      await tapVisible(tester, _button('Aprobar morador'));
      expect(find.text('Explica el motivo de la decisión.'), findsOneWidget);

      await enter(
        tester,
        find.byKey(const Key('solicitud-reason')),
        'Se confirmó la pertenencia con la directiva barrial.',
      );
      await tapVisible(tester, _button('Aprobar morador'));
      expect(find.text('Confirmar aprobación'), findsWidgets);

      await tapVisible(tester, _button('Confirmar aprobación'));
      expect(
        find.text('Luis Andrade aprobado como Vecino Verificado.'),
        findsOneWidget,
      );
      expect(find.text('Solicitud aprobada'), findsOneWidget);

      await tester.tap(find.byTooltip('Volver'));
      await tester.pumpAndSettle();
      expect(find.text('11 solicitudes pendientes'), findsOneWidget);
    });

    testWidgets('rechazar cierra la solicitud y conserva motivo si falla red', (
      tester,
    ) async {
      final deps = await pumpRoute(
        tester,
        AppRoutes.revisarSolicitud,
        arguments: 'SOL-002',
      );
      deps.demo.scenario = DemoScenario.networkError;

      await enter(
        tester,
        find.byKey(const Key('solicitud-reason')),
        'No reside en el sector declarado.',
      );
      await tapVisible(tester, _button('Rechazar'));
      await tapVisible(tester, _button('Confirmar rechazo'));
      expect(find.text('No pudimos conectar'), findsOneWidget);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Confirmar rechazo'));
      expect(find.text('Solicitud de María Vega rechazada.'), findsOneWidget);
      expect(find.text('Solicitud rechazada'), findsOneWidget);
    });

    testWidgets('texto al 200 % no desborda', (tester) async {
      await pumpRoute(
        tester,
        AppRoutes.revisarSolicitud,
        arguments: 'SOL-001',
        textScale: 2,
      );
      expect(tester.takeException(), isNull);
    });
  });

  group('Gestión de usuarios y modales', () {
    testWidgets('muestra métricas, lista y permite cambiar rol en modal', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.gestionUsuarios);

      expect(find.text('654'), findsOneWidget);
      expect(find.text('Cuentas activas'), findsOneWidget);
      expect(find.text('ADM-001 · Administración'), findsOneWidget);
      expect(find.text('DIR-001 · Directiva'), findsOneWidget);
      expect(find.text('Protección de cuentas'), findsOneWidget);

      await tapVisible(
        tester,
        find.bySemanticsLabel('Editar usuario DIR-001 · Directiva'),
      );
      await tapVisible(tester, _button('Cambiar rol y alcance'));
      expect(find.text('Confirmar cambio de rol'), findsWidgets);
      expect(find.text('Accesos añadidos'), findsOneWidget);

      await tapVisible(tester, _button('Confirmar cambio de rol'));
      expect(
        find.text('Escribe el motivo obligatorio del cambio.'),
        findsOneWidget,
      );

      await enter(
        tester,
        find.byKey(const Key('role-change-reason')),
        'Designación aprobada por la directiva comunitaria.',
      );
      await tapVisible(tester, _button('Confirmar cambio de rol'));

      expect(find.text('Cuenta DIR-001 actualizada.'), findsOneWidget);
      expect(find.text('Presidente · Jipiro'), findsWidgets);
    });

    testWidgets('suspender cuenta actualiza métrica y protege al último Superadmin', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.gestionUsuarios);

      // Intentar suspender al último Superadmin activo.
      await tapVisible(
        tester,
        find.bySemanticsLabel('Editar usuario ADM-001 · Administración'),
      );
      await tapVisible(tester, _button('Suspender o bloquear cuenta'));
      expect(find.text('Confirmar suspensión / bloqueo'), findsOneWidget);
      await enter(
        tester,
        find.byKey(const Key('measure-reason')),
        'Intento de prueba.',
      );
      await tapVisible(tester, _button('Confirmar medida'));
      expect(
        find.text('No se puede desactivar al último Superadmin activo.'),
        findsWidgets,
      );
      await tapVisible(tester, _button('Cancelar'));

      // Suspender una cuenta no Superadmin sí funciona.
      await tapVisible(
        tester,
        find.bySemanticsLabel('Editar usuario DIR-001 · Directiva'),
      );
      await tapVisible(tester, _button('Suspender o bloquear cuenta'));
      await enter(
        tester,
        find.byKey(const Key('measure-reason')),
        'Suspensión temporal por cambio de periodo.',
      );
      await tapVisible(tester, _button('Confirmar medida'));

      expect(find.text('Cuenta DIR-001 actualizada.'), findsOneWidget);
      expect(find.text('653'), findsOneWidget);
      expect(find.text('Suspendido'), findsOneWidget);
    });

    testWidgets('estado vacío, error y texto al 200 %', (tester) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.empty;
      await pumpRoute(tester, AppRoutes.gestionUsuarios, deps: deps);
      expect(find.text('No hay usuarios con estos filtros'), findsOneWidget);

      deps.demo.scenario = DemoScenario.networkError;
      await tapVisible(tester, _button('Limpiar filtros'));
      expect(find.text('No pudimos cargar los usuarios'), findsOneWidget);

      await pumpRoute(tester, AppRoutes.gestionUsuarios, textScale: 2);
      expect(tester.takeException(), isNull);
    });
  });
}
