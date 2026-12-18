import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_cuidado_apoyo_repository.dart';
import 'package:movil/data/repositories/cuidado_apoyo_repository.dart';
import 'package:movil/models/cuidado_apoyo_models.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _button(String label) => find.widgetWithText(TextButton, label);

void main() {
  group('FakeCuidadoApoyoRepository', () {
    test('conteos iniciales coinciden con los diseños ADM-CUID', () async {
      final repo = FakeCuidadoApoyoRepository(
        settings: DemoSettings(baseLatency: Duration.zero),
      );
      final cc = await repo.contactCounts();
      expect([cc.total, cc.publico, cc.borrador, cc.oculto], [9, 1, 7, 1]);

      final wc = await repo.watchCounts();
      expect(
        [wc.total, wc.activas, wc.porAsignar, wc.finalizadas],
        [9, 6, 2, 1],
      );

      final sr = await repo.listSupportRecords(const SupportFilter());
      expect(sr.length, 2);
      expect(sr.first.code, 'R-014');
    });

    test('bloquea asignación con permiso vencido o sin autorización', () async {
      final repo = FakeCuidadoApoyoRepository(
        settings: DemoSettings(baseLatency: Duration.zero),
      );
      await expectLater(
        () => repo.assignWatch(
          'VG-008',
          agentCode: 'SIN-001',
          fromDateTime: '27 nov 2026 · 18:00',
          toDateTime: '30 nov 2026 · 18:00',
          frequency: WatchFrequency.porTurno,
          priority: ContactPriority.normal,
          visitNote: 'Solo exterior.',
        ),
        throwsA(isA<ExpiredPermissionException>()),
      );
      await expectLater(
        () => repo.assignWatch(
          'VG-005',
          agentCode: 'POL-001',
          fromDateTime: '27 nov 2026 · 18:00',
          toDateTime: '30 nov 2026 · 18:00',
          frequency: WatchFrequency.porTurno,
          priority: ContactPriority.normal,
          visitNote: 'Solo exterior.',
        ),
        throwsA(isA<ExpiredPermissionException>()),
      );
    });
  });

  group('5.1 & 5.2 · Contactos institucionales y Editar contacto', () {
    testWidgets('lista contactos, filtra por visibilidad y pagina', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.contacts);

      expect(find.text('Contactos institucionales'), findsWidgets);
      expect(
        find.text('9 contactos · 1 público · 7 borradores · 1 oculto'),
        findsOneWidget,
      );
      expect(find.text('ECU 911'), findsOneWidget);
      expect(_button('Ver contacto'), findsOneWidget);
      expect(_button('Editar contacto'), findsNWidgets(4));

      await tapVisible(tester, _button('Siguiente página'));
      expect(find.textContaining('Página 2 de 2'), findsOneWidget);
      expect(find.text('Cuerpo de Bomberos'), findsOneWidget);

      await tapVisible(tester, find.byKey(const Key('contacts-visibility')));
      await tester.tap(find.text('Público').last);
      await tester.pumpAndSettle();
      expect(find.text('ECU 911'), findsOneWidget);
      expect(find.text('Directiva barrial'), findsNothing);
    });

    testWidgets('edita contacto, valida publicación y publica con modal', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.contacts);

      await tapVisible(tester, _button('Editar contacto').first);
      expect(find.text('CT-001 · Directiva barrial'), findsOneWidget);
      expect(find.text('Aún no se puede publicar'), findsOneWidget);

      await enter(
        tester,
        find.byKey(const Key('contact-phone')),
        '07-257-0000',
      );
      await enter(
        tester,
        find.byKey(const Key('contact-source')),
        'https://jipiro.gob.ec/directiva',
      );
      await enter(
        tester,
        find.byKey(const Key('contact-reviewer')),
        'Ana Torres · Directiva',
      );
      await enter(
        tester,
        find.byKey(const Key('contact-review-date')),
        '27 nov 2026',
      );
      expect(find.text('Listo para publicar'), findsOneWidget);

      await tapVisible(tester, _button('Publicar contacto'));
      expect(find.text('Verificación obligatoria'), findsOneWidget);

      // Exige marcar confirmación.
      await tapVisible(tester, _button('Publicar contacto').last);
      expect(
        find.text(
          'Confirma que revisaste el canal y su visibilidad antes de publicar.',
        ),
        findsOneWidget,
      );

      await tapVisible(
        tester,
        find.text('Confirmo que revisé el canal y su visibilidad.'),
      );
      await tapVisible(tester, _button('Publicar contacto').last);

      expect(
        find.text('9 contactos · 2 públicos · 6 borradores · 1 oculto'),
        findsOneWidget,
      );
    });

    testWidgets('permite crear nuevo contacto borrador y ocultar uno público', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.contacts);

      await tapVisible(tester, _button('Nuevo contacto'));
      expect(find.text('Nuevo canal institucional'), findsOneWidget);

      await tapVisible(tester, _button('Guardar borrador'));
      expect(find.text('Ingresa el nombre de la institución.'), findsOneWidget);

      await enter(
        tester,
        find.byKey(const Key('contact-institution')),
        'Agua Potable Loja',
      );
      await enter(
        tester,
        find.byKey(const Key('contact-phone')),
        '07-258-1111',
      );
      await tapVisible(tester, _button('Guardar borrador'));

      expect(find.text('Agua Potable Loja'), findsOneWidget);

      // Ocultar ECU 911 usando modal "Ocultar contacto".
      await tapVisible(tester, _button('Ver contacto'));
      await tapVisible(tester, _button('Ocultar contacto'));
      expect(find.text('Retirar de la vista pública'), findsOneWidget);
      await tapVisible(tester, _button('Confirmar y ocultar'));

      expect(find.text('ECU 911'), findsOneWidget);
      expect(_button('Ver contacto'), findsNothing);
    });

    testWidgets('estados de carga, vacío, error y texto al 200 %', (
      tester,
    ) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.empty;
      await pumpRoute(tester, AppRoutes.contacts, deps: deps);
      expect(find.text('No hay contactos con estos filtros'), findsOneWidget);

      deps.demo.scenario = DemoScenario.networkError;
      await tapVisible(tester, _button('Limpiar filtros'));
      expect(find.text('No pudimos cargar los contactos'), findsOneWidget);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Reintentar'));
      expect(find.text('ECU 911'), findsOneWidget);

      await pumpRoute(tester, AppRoutes.contacts, textScale: 2);
      expect(tester.takeException(), isNull);
    });
  });

  group('5.3, 5.4 & 5.5 · Vigilancia e inspección', () {
    testWidgets(
      'lista vigilancia, filtra y navega desde Resumen de directiva',
      (tester) async {
        await pumpRoute(tester, AppRoutes.directiva);
        await tapVisible(tester, _button('Ir a vigilancia'));

        expect(find.text('Solicitudes de vigilancia'), findsWidgets);
        expect(find.text('6 activas · 2 por asignar'), findsOneWidget);
        expect(find.text('VG-008'), findsOneWidget);

        await tapVisible(tester, find.byKey(const Key('watch-status-filter')));
        await tester.tap(find.text('Pendiente').last);
        await tester.pumpAndSettle();
        expect(find.text('VG-008'), findsOneWidget);
        expect(find.text('VG-007'), findsNothing);
      },
    );

    testWidgets(
      'asigna vigilancia con POL-001 y bloquea agente vencido SIN-001',
      (tester) async {
        await pumpRoute(tester, AppRoutes.watchRequests);

        await tapVisible(tester, _button('Asignar').first);
        expect(find.text('VG-008 · Pendiente de asignación'), findsOneWidget);

        // Intentar con agente vencido SIN-001.
        await tapVisible(tester, find.byKey(const Key('watch-agent-select')));
        await tester.tap(find.text('SIN-001 · Permiso vencido').last);
        await tester.pumpAndSettle();
        await tapVisible(tester, _button('Revisar asignación'));
        await tapVisible(
          tester,
          find.text('Confirmo la persona, el periodo y el alcance.'),
        );
        await tapVisible(tester, _button('Confirmar asignación'));
        expect(find.text('No se pudo asignar'), findsOneWidget);
        await tapVisible(tester, _button('Cancelar'));

        // Cambiar a POL-001 y confirmar asignación.
        await tapVisible(tester, find.byKey(const Key('watch-agent-select')));
        await tester.tap(find.text('POL-001 · Autorizado por el titular').last);
        await tester.pumpAndSettle();
        await tapVisible(tester, _button('Revisar asignación'));
        await tapVisible(
          tester,
          find.text('Confirmo la persona, el periodo y el alcance.'),
        );
        await tapVisible(tester, _button('Confirmar asignación'));

        expect(find.text('VG-008 · Activa · POL-001'), findsOneWidget);
        expect(find.textContaining('Asignado a POL-001'), findsOneWidget);
      },
    );

    testWidgets('solicitar corrección y rechazar exigen motivo', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.watchDetail, arguments: 'VG-009');

      await tapVisible(tester, _button('Rechazar'));
      await tapVisible(tester, _button('Confirmar decisión'));
      expect(find.text('Escribe el motivo de la decisión.'), findsOneWidget);

      await enter(
        tester,
        find.byKey(const Key('decision-reason')),
        'Falta confirmar horario nocturno.',
      );
      await tapVisible(tester, _button('Confirmar decisión'));
      expect(find.text('VG-009 · Rechazada'), findsOneWidget);
    });

    testWidgets(
      'registra inspección: guarda borrador, valida, adjunta foto y muestra comprobante',
      (tester) async {
        await pumpRoute(tester, AppRoutes.watchDetail, arguments: 'VG-007');
        await tapVisible(tester, _button('Registrar inspección'));

        expect(
          find.text('VG-007 · Vigilancia activa · POL-001'),
          findsOneWidget,
        );

        // Valida hallazgos requeridos.
        await tapVisible(tester, _button('Revisar y registrar'));
        expect(
          find.text('Describe qué encontraste durante la inspección.'),
          findsOneWidget,
        );

        await enter(
          tester,
          find.byKey(const Key('inspection-findings')),
          'Portón cerrado y luminaria operativa.',
        );
        await tapVisible(tester, _button('Adjuntar foto con permiso'));
        expect(find.text('Evidencia adjunta'), findsOneWidget);

        await tapVisible(tester, _button('Guardar borrador'));
        expect(find.text('Borrador recuperado'), findsOneWidget);

        await tapVisible(tester, _button('Revisar y registrar'));
        expect(find.text('Confirmar inspección privada'), findsOneWidget);
        await tapVisible(
          tester,
          find.text('Revisé la visita y quién puede verla.'),
        );
        await tapVisible(tester, _button('Registrar inspección'));

        expect(find.text('Comprobante de inspección'), findsOneWidget);
        expect(
          find.text('Inspección registrada correctamente'),
          findsOneWidget,
        );
        expect(find.text('Trazabilidad conservada'), findsOneWidget);

        await tapVisible(tester, _button('Volver a mis asignaciones'));
        expect(find.text('IN-043 · Sin novedades'), findsOneWidget);
        expect(
          find.textContaining('Inspección IN-043 · Sin novedades'),
          findsOneWidget,
        );
      },
    );
  });

  group(
    '5.6 & 5.7 · Registro reservado de apoyo y Red de apoyo autorizada',
    () {
      testWidgets(
        'oculta datos sensibles en la lista y permite registrar solicitud y revisar permiso',
        (tester) async {
          await pumpRoute(tester, AppRoutes.supportRecords);

          expect(find.text('R-014'), findsOneWidget);
          expect(find.text('R-015'), findsOneWidget);
          // Restricción de privacidad: no mostrar nombres ni diagnósticos/necesidad en la lista.
          expect(find.text('Persona atendida R-014'), findsNothing);
          expect(
            find.text(
              'Acompañamiento comunitario y enlace con servicios locales.',
            ),
            findsNothing,
          );

          // Revisar permiso pendiente R-015.
          await tapVisible(tester, _button('Revisar permiso'));
          expect(find.text('Revisar permiso de apoyo'), findsOneWidget);
          await tapVisible(
            tester,
            find.text('Confirmo que el permiso está vigente y documentado.'),
          );
          await tapVisible(tester, _button('Confirmar permiso'));
          expect(_button('Revisar permiso'), findsNothing);
          expect(_button('Ver red de apoyo'), findsNWidgets(2));

          // Registrar nueva solicitud pendiente.
          await tapVisible(tester, _button('Registrar solicitud'));
          await tapVisible(tester, _button('Guardar pendiente'));
          expect(find.text('Ingresa nombres y apellidos.'), findsOneWidget);

          await enter(
            tester,
            find.byKey(const Key('support-person-name')),
            'Persona Reservada Demo',
          );
          await enter(
            tester,
            find.byKey(const Key('support-needed')),
            'Acompañamiento de compra semanal.',
          );
          await enter(
            tester,
            find.byKey(const Key('support-contact')),
            'Llamada por la tarde',
          );
          await tapVisible(tester, _button('Guardar pendiente'));
          expect(find.text('R-016'), findsOneWidget);
          expect(find.text('Persona Reservada Demo'), findsNothing);
        },
      );

      testWidgets(
        'gestiona red de apoyo autorizada: añade contacto y retira permiso',
        (tester) async {
          await pumpRoute(tester, AppRoutes.supportRecords);
          await tapVisible(tester, _button('Ver red de apoyo').first);

          expect(
            find.text('R-014 · Permiso válido · Solo equipo asignado'),
            findsOneWidget,
          );
          expect(find.text('Lucía Vega'), findsOneWidget);
          expect(find.text('Contacto de confianza A'), findsOneWidget);

          // Añadir contacto autorizado.
          await tapVisible(tester, _button('Añadir contacto'));
          await tapVisible(
            tester,
            find.byKey(const Key('member-person-select')),
          );
          await tester.tap(find.text('Contacto de confianza B').last);
          await tester.pumpAndSettle();
          await tapVisible(
            tester,
            find.byKey(const Key('member-until-select')),
          );
          await tester.tap(find.text('15 dic 2026').last);
          await tester.pumpAndSettle();
          await tapVisible(
            tester,
            find.text(
              'La persona atendida aprueba este contacto y su alcance.',
            ),
          );
          await tapVisible(tester, _button('Confirmar autorización'));

          expect(find.text('Contacto de confianza B'), findsOneWidget);

          // Retirar permiso a Contacto de confianza A.
          await tapVisible(tester, _button('Retirar permiso').at(1));
          expect(
            find.text(
              'Perderá acceso al confirmar. Los permisos de otras personas no cambian.',
            ),
            findsOneWidget,
          );
          await tapVisible(tester, _button('Retirar permiso').last);

          expect(find.text('Contacto de confianza A'), findsNothing);
          expect(
            find.textContaining('Permiso retirado · Contacto de confianza A'),
            findsOneWidget,
          );
        },
      );

      testWidgets('impide abrir red cuando permiso está pendiente', (
        tester,
      ) async {
        await pumpRoute(tester, AppRoutes.supportNetwork, arguments: 'R-015');
        expect(find.text('Permiso no vigente'), findsOneWidget);
        expect(_button('Añadir contacto'), findsNothing);
      });

      testWidgets('soporta estado lento, vacío y error y texto al 200 %', (
        tester,
      ) async {
        final deps = TestDeps()..demo.scenario = DemoScenario.slow;
        await pumpRoute(tester, AppRoutes.welcome, deps: deps);
        Navigator.of(tester.element(find.text('Ya tengo cuenta')))
            .pushNamed(AppRoutes.supportRecords);
        await tester.pump();
        await tester.pump(const Duration(milliseconds: 400));
        expect(find.text('Cargando registros'), findsOneWidget);
        await tester.pump(const Duration(seconds: 7));
        await tester.pumpAndSettle();
        expect(find.text('R-014'), findsOneWidget);

        await pumpRoute(
          tester,
          AppRoutes.supportNetwork,
          arguments: 'R-014',
          textScale: 2,
        );
        expect(tester.takeException(), isNull);
      });
    },
  );
}
