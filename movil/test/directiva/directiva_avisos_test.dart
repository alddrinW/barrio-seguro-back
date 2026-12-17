import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_avisos_repository.dart';
import 'package:movil/models/aviso_models.dart';
import 'package:movil/navigation/app_routes.dart';

import '../helpers/test_app.dart';

Finder _button(String label) => find.widgetWithText(TextButton, label);

void main() {
  group('FakeAvisosRepository', () {
    test(
      'totales como en Figma: 24 · 8 por validar · 6 en gestión · 10 atendidos',
      () {
        final repo = FakeAvisosRepository(
          settings: DemoSettings(baseLatency: Duration.zero),
        );
        final c = repo.counts;
        expect(
          [c.total, c.porValidar, c.enGestion, c.atendidos],
          [24, 8, 6, 10],
        );
      },
    );

    test('filtra por estado y pagina de 5 en 5', () async {
      final repo = FakeAvisosRepository(
        settings: DemoSettings(baseLatency: Duration.zero),
      );
      final all = await repo.list(const AvisoFilter());
      expect(all.pageCount, 5);
      expect(all.items.first.code, 'AV-024');

      final pending = await repo.list(
        const AvisoFilter(status: AvisoStatus.porValidar),
      );
      expect(pending.total, 8);
      expect(
        pending.items.every((a) => a.status == AvisoStatus.porValidar),
        isTrue,
      );

      final search = await repo.list(const AvisoFilter(query: 'av-024'));
      expect(search.total, 1);
    });
  });

  group('Resumen de la directiva', () {
    testWidgets('muestra totales y abre Gestión de avisos', (tester) async {
      await pumpRoute(tester, AppRoutes.directiva);

      expect(find.text('Resumen de la directiva'), findsOneWidget);
      expect(find.text('Avisos · 8 por validar'), findsOneWidget);
      expect(find.text('2 activas'), findsOneWidget);

      await tapVisible(tester, _button('Ver todos los avisos'));
      expect(find.text('Mostrando 1–5 de 24 avisos'), findsOneWidget);
    });

    testWidgets('error de carga permite reintentar', (tester) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.networkError;
      await pumpRoute(tester, AppRoutes.directiva, deps: deps);

      expect(find.text('No pudimos cargar el resumen'), findsOneWidget);
      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Reintentar'));
      expect(find.text('Avisos · 8 por validar'), findsOneWidget);
    });
  });

  group('Gestión de avisos', () {
    testWidgets(
      'la lista aparece sin desplazarse y las tarjetas son tocables',
      (tester) async {
        await pumpRoute(tester, AppRoutes.avisos);

        // Mejora: la primera tarjeta se ve en la primera pantalla.
        final firstCard = find.bySemanticsLabel(RegExp(r'^Ver aviso AV-024'));
        expect(firstCard, findsOneWidget);
        expect(tester.getRect(firstCard).top, lessThan(844));
        // Sin botón "Ver aviso" repetido.
        expect(_button('Ver aviso'), findsNothing);

        await tester.tap(firstCard);
        await tester.pumpAndSettle();
        expect(find.text('Luminaria apagada'), findsOneWidget);
      },
    );

    testWidgets('chip "Por validar" filtra y la paginación avanza', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.avisos);

      await tapVisible(tester, find.bySemanticsLabel('Por validar (8)'));
      expect(find.text('Mostrando 1–5 de 8 avisos'), findsOneWidget);

      await tapVisible(tester, _button('Siguiente'));
      expect(find.text('Página 2 de 2'), findsOneWidget);
      expect(find.text('Mostrando 6–8 de 8 avisos'), findsOneWidget);
    });

    testWidgets('"Más filtros" aplica la urgencia y muestra el conteo', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.avisos);

      await tapVisible(tester, find.bySemanticsLabel('Más filtros'));
      expect(find.text('Desde / hasta'), findsOneWidget);
      await tester.tap(find.text('Todas').first);
      await tester.pumpAndSettle();
      await tester.tap(find.text('Alta').last);
      await tester.pumpAndSettle();
      await tapVisible(tester, _button('Aplicar filtros'));

      expect(find.bySemanticsLabel('Más filtros (1)'), findsOneWidget);
      expect(find.textContaining('Urgencia alta'), findsWidgets);
      expect(find.textContaining('Urgencia media'), findsNothing);
    });

    testWidgets('estado sin resultados ofrece limpiar filtros', (tester) async {
      await pumpRoute(tester, AppRoutes.avisos);

      await enter(tester, find.byKey(const Key('avisos-search')), 'no existe');
      await tapVisible(tester, _button('Buscar'));
      expect(find.text('No hay avisos con estos filtros'), findsOneWidget);

      await tapVisible(tester, _button('Limpiar filtros'));
      expect(find.text('Mostrando 1–5 de 24 avisos'), findsOneWidget);
    });

    testWidgets('estado vacío del Modo demo', (tester) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.empty;
      await pumpRoute(tester, AppRoutes.avisos, deps: deps);
      expect(find.text('No hay avisos con estos filtros'), findsOneWidget);
      expect(
        find.text('0 avisos · 0 por validar · 0 en gestión · 0 atendidos'),
        findsOneWidget,
      );
    });

    testWidgets('"Sin resultados": el resumen muestra 0 avisos', (
      tester,
    ) async {
      final deps = TestDeps()..demo.scenario = DemoScenario.empty;
      await pumpRoute(tester, AppRoutes.directiva, deps: deps);
      expect(find.text('Avisos · 0 por validar'), findsOneWidget);
      expect(find.text('Avisos · 8 por validar'), findsNothing);
    });

    testWidgets('estado de error permite reintentar', (tester) async {
      final deps = await pumpRoute(tester, AppRoutes.avisos);

      deps.demo.scenario = DemoScenario.networkError;
      await tapVisible(tester, find.bySemanticsLabel('Todos'));
      expect(find.text('No pudimos cargar los avisos'), findsOneWidget);
      expect(_button('Volver al resumen'), findsOneWidget);

      deps.demo.scenario = DemoScenario.normal;
      await tapVisible(tester, _button('Reintentar'));
      expect(find.text('Mostrando 1–5 de 24 avisos'), findsOneWidget);
    });

    testWidgets('muestra "Cargando avisos" mientras espera', (tester) async {
      final deps = TestDeps();
      await pumpRoute(tester, AppRoutes.welcome, deps: deps);
      deps.demo.scenario = DemoScenario.slow;
      Navigator.of(tester.element(find.text('Ya tengo cuenta')))
          .pushNamed(AppRoutes.avisos);
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));

      expect(find.text('Cargando avisos'), findsOneWidget);
      await tester.pump(const Duration(seconds: 7));
      await tester.pumpAndSettle();
      expect(find.text('Mostrando 1–5 de 24 avisos'), findsOneWidget);
    });

    testWidgets('con texto al 200 % no hay desbordes', (tester) async {
      await pumpRoute(tester, AppRoutes.avisos, textScale: 2);
      expect(tester.takeException(), isNull);
    });
  });

  group('Detalle del aviso', () {
    testWidgets('por validar: decisión sí, "Actualizar estado" no', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.avisoDetail, arguments: 'AV-024');

      expect(find.text('Revisar aviso'), findsOneWidget);
      expect(find.text('Actualizar estado'), findsNothing);
      expect(find.text('Urgencia'), findsOneWidget);
      expect(find.text('Severidad'), findsNothing);
    });

    testWidgets('aprobar exige motivo y luego permite actualizar el estado', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.avisoDetail, arguments: 'AV-024');

      await tapVisible(tester, _button('Aprobar'));
      expect(find.text('Aprobar aviso'), findsWidgets);
      expect(_button('Rechazar aviso'), findsNothing);

      await tapVisible(tester, _button('Aprobar aviso'));
      expect(find.text('Explica el motivo de la decisión.'), findsOneWidget);

      await enter(
        tester,
        find.byKey(const Key('review-reason')),
        'Se confirmó en sitio.',
      );
      await tapVisible(tester, _button('Aprobar aviso'));

      expect(find.text('Aviso aprobado. Pasó a En gestión.'), findsOneWidget);
      expect(find.text('Actualizar estado'), findsOneWidget);
      expect(find.text('Revisar aviso'), findsNothing);

      // Nota obligatoria antes de guardar.
      await tapVisible(tester, _button('Guardar actualización'));
      expect(
        find.text('Escribe la nota que verá la comunidad.'),
        findsOneWidget,
      );

      await tapVisible(
        tester,
        find.byType(DropdownButtonFormField<AvisoStatus>),
      );
      await tester.tap(find.text('Resuelto').last);
      await tester.pumpAndSettle();
      await enter(
        tester,
        find.byKey(const Key('aviso-note')),
        'La luminaria ya funciona.',
      );
      await tapVisible(tester, _button('Guardar actualización'));

      expect(find.text('Aviso cerrado'), findsOneWidget);
      expect(find.text('La luminaria ya funciona.'), findsOneWidget);
    });

    testWidgets('rechazar cierra el aviso', (tester) async {
      await pumpRoute(tester, AppRoutes.avisoDetail, arguments: 'AV-024');

      await tapVisible(tester, _button('Rechazar'));
      await enter(
        tester,
        find.byKey(const Key('review-reason')),
        'Duplicado de AV-020.',
      );
      await tapVisible(tester, _button('Rechazar aviso'));

      expect(find.text('Aviso rechazado y cerrado.'), findsOneWidget);
      expect(find.text('Aviso cerrado'), findsOneWidget);
    });

    testWidgets('derivar exige institución y motivo; no comparte identidad', (
      tester,
    ) async {
      await pumpRoute(tester, AppRoutes.avisoDetail, arguments: 'AV-024');

      await tapVisible(tester, _button('Derivar'));
      expect(find.textContaining('No se comparte identidad'), findsOneWidget);

      await tapVisible(tester, _button('Confirmar y derivar'));
      expect(
        find.text('Selecciona una institución para continuar.'),
        findsOneWidget,
      );
      expect(find.text('Explica el motivo de la derivación.'), findsOneWidget);

      await tapVisible(tester, find.byType(DropdownButtonFormField<String>));
      await tester.tap(find.text('Municipio · Alumbrado').last);
      await tester.pumpAndSettle();
      await enter(
        tester,
        find.byKey(const Key('derive-reason')),
        'Requiere cambio de foco.',
      );
      await tapVisible(tester, _button('Confirmar y derivar'));

      expect(
        find.text('Aviso derivado. Se creó el expediente.'),
        findsOneWidget,
      );
      expect(find.text('Derivado a Municipio · Alumbrado'), findsOneWidget);
    });

    testWidgets('sin conexión en la hoja conserva lo escrito', (tester) async {
      final deps = await pumpRoute(
        tester,
        AppRoutes.avisoDetail,
        arguments: 'AV-024',
      );
      deps.demo.scenario = DemoScenario.networkError;

      await tapVisible(tester, _button('Aprobar'));
      await enter(
        tester,
        find.byKey(const Key('review-reason')),
        'Motivo largo de prueba',
      );
      await tapVisible(tester, _button('Aprobar aviso'));

      expect(find.text('No pudimos conectar'), findsOneWidget);
      expect(find.text('Motivo largo de prueba'), findsOneWidget);
    });

    testWidgets('comentario interno se agrega a la bitácora', (tester) async {
      await pumpRoute(tester, AppRoutes.avisoDetail, arguments: 'AV-024');

      await enter(
        tester,
        find.byKey(const Key('aviso-comment')),
        'Llamar al municipio.',
      );
      await tapVisible(tester, _button('Guardar comentario'));

      expect(find.text('Comentario guardado en la bitácora.'), findsOneWidget);
      expect(
        find.textContaining('Directiva · Llamar al municipio.'),
        findsOneWidget,
      );
    });

    testWidgets('los cambios recargan la lista al volver', (tester) async {
      await pumpRoute(tester, AppRoutes.avisos);
      await tester.tap(find.bySemanticsLabel(RegExp(r'^Ver aviso AV-024')));
      await tester.pumpAndSettle();

      await tapVisible(tester, _button('Rechazar'));
      await enter(
        tester,
        find.byKey(const Key('review-reason')),
        'No corresponde.',
      );
      await tapVisible(tester, _button('Rechazar aviso'));
      await tester.tap(find.byTooltip('Volver'));
      await tester.pumpAndSettle();

      expect(find.bySemanticsLabel('Por validar (7)'), findsOneWidget);
    });
  });
}
