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

const _outDir = 'docs/capturas';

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
        : find.widgetWithText(TextButton, 'Iniciar sesiÃƒÂ³n'),
  );
}

void main() {
  setUpAll(_loadFonts);

  testWidgets('ACC 01', (t) async {
    await pumpRoute(t, AppRoutes.welcome);
    await _shot(t, 'acceso/ACC-01-bienvenida');
  });

  testWidgets('ACC 02 / 03 / 25', (t) async {
    await pumpRoute(t, AppRoutes.login);
    await _shot(t, 'acceso/ACC-02-iniciar-sesion');
    await _login(t, 'Incorrecta1');
    await _toTop(t);
    await _shot(t, 'acceso/ACC-03-error-de-acceso');
    for (var i = 0; i < 4; i++) {
      await _login(t, 'Incorrecta$i');
    }
    await _shot(t, 'acceso/ACC-25-demasiados-intentos');
    await t.pump(const Duration(minutes: 15));
  });

  testWidgets('ACC 21 / 22', (t) async {
    final deps = TestDeps()..demo.scenario = DemoScenario.slow;
    await pumpRoute(t, AppRoutes.login, deps: deps);
    await enter(t, find.byKey(const Key('login-identifier')), '0102030405');
    await enter(t, find.byKey(const Key('login-password')), 'Barrio2026');
    await t.tap(find.widgetWithText(TextButton, 'Iniciar sesiÃƒÂ³n'));
    await t.pump(const Duration(milliseconds: 100));
    await t.runAsync(() async {
      final boundary = t.renderObject<RenderRepaintBoundary>(
        find.byKey(appCaptureKey),
      );
      final image = await boundary.toImage(pixelRatio: 2);
      final data = await image.toByteData(format: ui.ImageByteFormat.png);
      File('$_outDir/acceso/ACC-21-verificando.png')
          .writeAsBytesSync(data!.buffer.asUint8List());
    });
    await t.pump(const Duration(seconds: 3));
    await t.pumpAndSettle();

    final offline = TestDeps()..demo.scenario = DemoScenario.networkError;
    await pumpRoute(t, AppRoutes.login, deps: offline);
    await _login(t, 'Barrio2026');
    await _shot(t, 'acceso/ACC-22-sin-conexion');
  });

  testWidgets('ACC 04 / 15 / 04b / 05 / 06 / 07', (t) async {
    await pumpRoute(t, AppRoutes.register);
    await _shot(t, 'acceso/ACC-04-crear-cuenta-paso-1');
    await enter(t, bsField('Nombres'), 'Ana');
    await enter(t, find.byKey(const Key('register-national-id')), '123456789');
    await enter(t, find.byKey(const Key('register-phone')), '09');
    await tapVisible(t, find.widgetWithText(TextButton, 'Continuar'));
    await _toTop(t);
    await _shot(t, 'acceso/ACC-15-revisa-tus-datos');

    await enter(t, bsField('Apellidos'), 'Torres');
    await enter(t, find.byKey(const Key('register-national-id')), '0102030405');
    await enter(t, find.byKey(const Key('register-phone')), '0991234512');
    await tapVisible(t, find.widgetWithText(TextButton, 'Continuar'));
    await _shot(t, 'acceso/ACC-04b-crear-cuenta-paso-2');

    await enter(t, bsField('DirecciÃƒÂ³n'), 'Calle Principal, vivienda 12');
    await tapVisible(t, find.byType(DropdownButtonFormField<String>));
    await t.tap(find.text('Norte').last);
    await t.pumpAndSettle();
    await enter(t, find.byKey(const Key('register-password')), 'Barrio2026');
    await enter(t, find.byKey(const Key('register-confirm')), 'Barrio2026');
    await tapVisible(t, find.textContaining('Acepto el uso de mis datos'));
    await tapVisible(t, find.widgetWithText(TextButton, 'Continuar'));
    await _shot(t, 'acceso/ACC-05-validar-pertenencia');

    await enter(t, find.byKey(const Key('register-code')), 'JIP-0000');
    await tapVisible(
      t,
      find.widgetWithText(TextButton, 'Validar y crear cuenta'),
    );
    await _toTop(t);
    await _shot(t, 'acceso/ACC-06-codigo-no-valido');

    await enter(t, find.byKey(const Key('register-code')), 'JIP-2026');
    await tapVisible(t, find.widgetWithText(TextButton, 'Corregir y validar'));
    await _shot(t, 'acceso/ACC-07-cuenta-registrada');
  });

  testWidgets('ACC 08 / 18 / 09 / 10 / 11 / 17', (t) async {
    await pumpRoute(t, AppRoutes.recoverPassword);
    await enter(t, find.byKey(const Key('recover-email')), 'ana@example.com');
    await _shot(t, 'acceso/ACC-08-recuperar-contrasena');
    await tapVisible(t, find.text('No registrÃƒÂ© correo'));
    await _shot(t, 'acceso/ACC-18-no-registraste-correo');
    await t.tap(find.text('Entendido'));
    await t.pumpAndSettle();
    await tapVisible(t, find.widgetWithText(TextButton, 'Enviar enlace'));
    await _shot(t, 'acceso/ACC-09-revisa-tu-correo');

    await pumpRoute(
      t,
      AppRoutes.newPassword,
      arguments: DemoAccount.resetToken,
    );
    await enter(t, find.byKey(const Key('new-password')), 'Nueva2027');
    await _shot(t, 'acceso/ACC-10-nueva-contrasena');
    await enter(t, find.byKey(const Key('new-password-confirm')), 'Nueva2027');
    await tapVisible(
      t,
      find.widgetWithText(TextButton, 'Guardar nueva contraseÃƒÂ±a'),
    );
    await _shot(t, 'acceso/ACC-11-contrasena-actualizada');

    final expired = TestDeps()..demo.expiredResetLink = true;
    await pumpRoute(
      t,
      AppRoutes.newPassword,
      deps: expired,
      arguments: DemoAccount.resetToken,
    );
    await _shot(t, 'acceso/ACC-17-solicita-un-enlace-nuevo');
  });

  testWidgets('ACC 12 / 13 / 23 / 14 / 16', (t) async {
    await pumpRoute(t, AppRoutes.profile, signedIn: true);
    await _shot(t, 'acceso/ACC-12-mi-perfil');
    await tapVisible(t, find.text('Editar perfil'));
    await _shot(t, 'acceso/ACC-13-editar-perfil');
    await tapVisible(t, find.widgetWithText(TextButton, 'Guardar cambios'));
    await _shot(t, 'acceso/ACC-23-cambios-guardados');
    await t.pump(const Duration(seconds: 5));

    await pumpRoute(t, AppRoutes.changePassword, signedIn: true);
    await _shot(t, 'acceso/ACC-14-cambiar-contrasena');
    await enter(t, find.byKey(const Key('change-current')), 'Incorrecta1');
    await enter(t, find.byKey(const Key('change-next')), 'corta');
    await enter(t, find.byKey(const Key('change-confirm')), 'otra');
    await tapVisible(t, find.widgetWithText(TextButton, 'Guardar contraseÃƒÂ±a'));
    await _toTop(t);
    await _shot(t, 'acceso/ACC-16-revisa-tu-contrasena');
  });

  testWidgets('Texto al 200 % y modo demo', (t) async {
    await pumpRoute(t, AppRoutes.login, textScale: 2);
    await _shot(t, 'acceso/A11Y-iniciar-sesion-texto-200');
    await pumpRoute(t, AppRoutes.demo);
    await _shot(t, 'acceso/DEMO-modo-demo');
  });

  testWidgets('ADM-INT red interbarrial', (t) async {
    Future<void> tap(String label) =>
        tapVisible(t, find.widgetWithText(TextButton, label));

    await pumpRoute(t, AppRoutes.interbarrial);
    await _shot(t, 'interbarrial/INT-41-barrios-vinculados');
    await tapVisible(t, find.bySemanticsLabel('EstadÃƒÂ­sticas'));
    await t.tap(find.byTooltip('Volver'));
    await t.pumpAndSettle();
    await _toTop(t);
    await t.drag(find.byType(Scrollable).last, const Offset(0, -900));
    await t.pumpAndSettle();
    await _shot(t, 'interbarrial/INT-41-accesos');

    await pumpRoute(t, AppRoutes.interbarrial);
    await tapVisible(t, find.bySemanticsLabel(RegExp(r'^La Paz\.')));
    await _shot(t, 'interbarrial/INT-41A-vinculo');
    await t.tap(find.byTooltip('Cerrar'));
    await t.pumpAndSettle();
    await tapVisible(t, find.bySemanticsLabel(RegExp(r'^San Cayetano\.')));
    await _shot(t, 'interbarrial/INT-41B-solicitud-enviada');
    await tap('Cancelar solicitud');
    await _shot(t, 'interbarrial/INT-41C-cancelar-solicitud');

    await pumpRoute(t, AppRoutes.interConnect);
    await enter(
      t,
      find.byKey(const Key('connect-reason')),
      'Coordinar alertas preventivas y acciones de convivencia entre ambos barrios.',
    );
    await _shot(t, 'interbarrial/INT-42-conectar-barrio');
    await tapVisible(t, find.byType(DropdownButtonFormField<String>));
    await t.tap(find.text('Las OrquÃƒÂ­deas').last);
    await t.pumpAndSettle();
    await tapVisible(
      t,
      find.text('Solo compartirÃƒÂ© alertas y mensajes del barrio.'),
    );
    await tap('Revisar solicitud');
    await _shot(t, 'interbarrial/INT-42A-confirmar-solicitud');

    await pumpRoute(t, AppRoutes.interReview, arguments: 'el-valle');
    await _shot(t, 'interbarrial/INT-43-revisar-solicitud');
    await tap('Aprobar vÃƒÂ­nculo');
    await _shot(t, 'interbarrial/INT-43A-aprobar');
    await t.tap(find.byTooltip('Cerrar'));
    await t.pumpAndSettle();
    await enter(
      t,
      find.byKey(const Key('review-reject-reason')),
      'Por ahora no compartimos sector.',
    );
    await tap('Rechazar');
    await _shot(t, 'interbarrial/INT-43B-rechazar');

    await pumpRoute(t, AppRoutes.interShare);
    await _shot(t, 'interbarrial/INT-44-compartir-alerta');
    await tapVisible(
      t,
      find.text('La alerta no incluye nombres, ausencias ni direcciones.'),
    );
    await tap('Revisar envÃƒÂ­o');
    await _shot(t, 'interbarrial/INT-44A-revisar-y-compartir');

    await pumpRoute(t, AppRoutes.interMessages, arguments: 'la-paz');
    await _shot(t, 'interbarrial/INT-45-mensajes');
    await enter(
      t,
      find.byKey(const Key('message-draft')),
      'Mi nÃƒÂºmero es 0991234512',
    );
    await t.tap(find.byTooltip('Enviar mensaje'));
    await t.pumpAndSettle();
    await _shot(t, 'interbarrial/INT-45-telefono-bloqueado');

    await pumpRoute(t, AppRoutes.interStats);
    await _shot(t, 'interbarrial/INT-46-estadisticas');
    await tapVisible(t, find.text('Noviembre 2026'));
    await t.tap(find.text('Octubre 2026').last);
    await t.pumpAndSettle();
    await t.drag(find.byType(Scrollable).last, const Offset(0, -500));
    await t.pumpAndSettle();
    await _shot(t, 'interbarrial/INT-46-grupo-menor-a-5');

    final offline = TestDeps()..demo.scenario = DemoScenario.networkError;
    await pumpRoute(t, AppRoutes.interbarrial, deps: offline);
    await _shot(t, 'interbarrial/INT-EST-error');
  });

  testWidgets('ADM-INT texto al 200 %', (t) async {
    await pumpRoute(t, AppRoutes.interbarrial, textScale: 2);
    await _shot(t, 'interbarrial/A11Y-barrios-vinculados-texto-200');
  });

  testWidgets('ADM-SEG directiva y avisos', (t) async {
    await pumpRoute(t, AppRoutes.directiva);
    await _shot(t, 'directiva/SEG-01-resumen-directiva');

    await pumpRoute(t, AppRoutes.avisos);
    await _shot(t, 'directiva/SEG-02-gestion-avisos');
    await tapVisible(t, find.bySemanticsLabel('MÃƒÂ¡s filtros'));
    await _shot(t, 'directiva/SEG-02-mas-filtros');
    await t.tap(find.byTooltip('Cerrar'));
    await t.pumpAndSettle();

    final empty = TestDeps()..demo.scenario = DemoScenario.empty;
    await pumpRoute(t, AppRoutes.avisos, deps: empty);
    await _shot(t, 'directiva/SEG-02-sin-resultados');

    final offline = TestDeps()..demo.scenario = DemoScenario.networkError;
    await pumpRoute(t, AppRoutes.avisos, deps: offline);
    await _shot(t, 'directiva/SEG-02-error');

    final slow = TestDeps();
    await pumpRoute(t, AppRoutes.welcome, deps: slow);
    slow.demo.scenario = DemoScenario.slow;
    Navigator.of(t.element(find.text('Ya tengo cuenta')))
        .pushNamed(AppRoutes.avisos);
    await t.pump();
    await t.pump(const Duration(milliseconds: 400));
    await t.runAsync(() async {
      final boundary = t.renderObject<RenderRepaintBoundary>(
        find.byKey(appCaptureKey),
      );
      final image = await boundary.toImage(pixelRatio: 2);
      final data = await image.toByteData(format: ui.ImageByteFormat.png);
      File('$_outDir/directiva/SEG-02-cargando.png')
          .writeAsBytesSync(data!.buffer.asUint8List());
    });
    await t.pump(const Duration(seconds: 7));
    await t.pumpAndSettle();

    await pumpRoute(t, AppRoutes.avisoDetail, arguments: 'AV-024');
    await _shot(t, 'directiva/SEG-03-detalle-por-validar');
    await tapVisible(t, find.widgetWithText(TextButton, 'Aprobar'));
    await enter(
      t,
      find.byKey(const Key('review-reason')),
      'Se confirmÃƒÂ³ en sitio con el vecino.',
    );
    await _shot(t, 'directiva/SEG-03-modal-aprobar');
    await tapVisible(t, find.widgetWithText(TextButton, 'Aprobar aviso'));
    await t.pump(const Duration(seconds: 5));
    await t.pumpAndSettle();
    await t.ensureVisible(find.text('Actualizar estado'));
    await t.pumpAndSettle();
    await _shot(t, 'directiva/SEG-03-detalle-actualizar-estado');

    await pumpRoute(t, AppRoutes.avisoDetail, arguments: 'AV-024');
    await tapVisible(t, find.widgetWithText(TextButton, 'Derivar'));
    await _shot(t, 'directiva/SEG-03-modal-derivar');
  });

  testWidgets('ADM-SEG texto al 200 %', (t) async {
    await pumpRoute(t, AppRoutes.avisos, textScale: 2);
    await _shot(t, 'directiva/A11Y-gestion-texto-200');
  });

  testWidgets('MOR-REP reportes, alertas y emergencias', (t) async {
    const dir = 'reportes';
    Finder button(String label) => find.widgetWithText(TextButton, label);

    /// Alto suficiente para ver la pantalla completa.
    Future<void> shot(String name, double height) async {
      t.view.physicalSize = Size(390 * 3, height * 3);
      await t.pumpAndSettle();
      await _shot(t, '$dir/$name');
    }

    final deps = TestDeps();
    final report = await deps.reportes.detail('JIP-027');
    final emergency = await deps.reportes.emergency('EMG-028');
    Future<void> open(String route, [Object? arguments]) =>
        pumpRoute(t, route, deps: deps, arguments: arguments, signedIn: true);

    await open(AppRoutes.newReport, report.data);
    await shot('REP-10-nuevo-aviso-paso-1', 920);
    await tapVisible(t, button('Siguiente: indicar el lugar'));
    await shot('REP-11-nuevo-aviso-paso-2', 1260);
    await tapVisible(t, button('Revisar aviso'));
    await shot('REP-12-nuevo-aviso-paso-3', 1150);
    await open(AppRoutes.reportSent, report);
    await shot('REP-13-aviso-recibido', 844);
    final saved = deps.reportes.saveDraft(report.data);
    await open(AppRoutes.reportOffline, saved);
    await shot('REP-50-aviso-no-enviado', 1060);
    deps.reportes.discardDraft();

    await open(AppRoutes.myReports);
    await shot('REP-14-mis-avisos', 1030);
    for (final (code, name) in [
      ('JIP-027', 'REP-28-recibido'),
      ('JIP-025', 'REP-29-en-revision'),
      ('JIP-026', 'REP-15-enviado-para-atencion'),
      ('JIP-024', 'REP-30-atendido'),
      ('JIP-023', 'REP-31-cerrado'),
      ('JIP-022', 'REP-31-falsa-alarma'),
    ]) {
      await open(AppRoutes.reportTracking, code);
      await shot(name, 1060);
    }
    await open(AppRoutes.correctReport, report);
    await shot('REP-26-corregir-aviso', 960);
    await open(AppRoutes.incidentDetail);
    await shot('REP-detalle-de-incidente', 960);

    await open(AppRoutes.panicButton);
    await shot('REP-34-boton-de-panico', 900);
    await open(AppRoutes.confirmEmergency);
    await tapVisible(t, button('Usar mi ubicación (ejemplo)'));
    await shot('REP-35-confirmar-emergencia', 900);
    await open(AppRoutes.emergencyRegistered, emergency);
    await shot('REP-36-emergencia-registrada', 900);
    await open(AppRoutes.emergencyDetail, emergency.code);
    await shot('REP-38-detalle-de-emergencia', 960);
    await open(AppRoutes.emergencyUnconfirmed, emergency.place);
    await shot('REP-emergencia-no-confirmada', 1080);

    await open(AppRoutes.alerts);
    await shot('REP-37-alertas-recibidas', 1030);
    await tapVisible(t, button('Marcar como leída'));
    await shot('REP-39-alerta-leida', 844);
    await open(AppRoutes.alertPreferences);
    await shot('REP-40-configurar-alertas', 1260);
  });
}
