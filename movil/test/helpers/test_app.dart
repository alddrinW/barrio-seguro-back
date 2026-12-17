import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_auth_repository.dart';
import 'package:movil/data/fake/fake_avisos_repository.dart';
import 'package:movil/data/fake/fake_interbarrial_repository.dart';
import 'package:movil/data/fake/fake_seguridad_gestion_repository.dart';
import 'package:movil/models/account_models.dart';
import 'package:movil/navigation/app_routes.dart';
import 'package:movil/state/app_scope.dart';
import 'package:movil/state/session_controller.dart';
import 'package:movil/theme/app_theme.dart';
import 'package:movil/widgets/ui_kit/bs_text_field.dart';

/// Dependencias simuladas de una prueba, accesibles para ajustar escenarios.
class TestDeps {
  final DemoSettings demo;
  final FakeAuthRepository auth;
  final FakeInterbarrialRepository interbarrial;
  final FakeAvisosRepository avisos;
  final FakeSeguridadGestionRepository seguridadGestion;
  final SessionController session;

  TestDeps._(
    this.demo,
    this.auth,
    this.interbarrial,
    this.avisos,
    this.seguridadGestion,
    this.session,
  );

  factory TestDeps() {
    final demo = DemoSettings(baseLatency: Duration.zero);
    return TestDeps._(
      demo,
      FakeAuthRepository(settings: demo),
      FakeInterbarrialRepository(settings: demo),
      FakeAvisosRepository(settings: demo),
      FakeSeguridadGestionRepository(settings: demo),
      SessionController(),
    );
  }
}

/// Envuelve toda la app (incluye hojas y snackbars) para `tool/capturas_test.dart`.
const Key appCaptureKey = Key('app-capture');

const UserProfile testProfile = UserProfile(
  firstName: 'Ana',
  lastName: 'Torres',
  nationalIdMasked: '••••••1234',
  phone: '0991234512',
  email: 'ana@example.com',
  address: 'Calle Principal, vivienda 12',
  sector: 'Norte',
  neighborhood: 'Jipiro',
  roleLabel: 'Morador',
  verified: true,
);

/// Monta la app en tamano de telefono (390 x 844) desde [route].
Future<TestDeps> pumpRoute(
  WidgetTester tester,
  String route, {
  TestDeps? deps,
  bool signedIn = false,
  Object? arguments,
  double textScale = 1,
}) async {
  final d = deps ?? TestDeps();
  if (signedIn) d.session.signIn(testProfile);

  // Desmonta una app previa para que el Navigator arranque de cero.
  await tester.pumpWidget(const SizedBox.shrink());
  tester.view.physicalSize = const Size(390 * 3, 844 * 3);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);

  await tester.pumpWidget(
    AppScope(
      auth: d.auth,
      interbarrial: d.interbarrial,
      avisos: d.avisos,
      seguridadGestion: d.seguridadGestion,
      session: d.session,
      demo: d.demo,
      child: MaterialApp(
        theme: AppTheme.light,
        builder: (context, child) => RepaintBoundary(
          key: appCaptureKey,
          child: MediaQuery(
            data: MediaQuery.of(context)
                .copyWith(textScaler: TextScaler.linear(textScale)),
            child: child!,
          ),
        ),
        // Bienvenida queda debajo, como en la app real.
        onGenerateInitialRoutes: (_) => [
          AppRoutes.onGenerateRoute(
            const RouteSettings(name: AppRoutes.welcome),
          ),
          if (route != AppRoutes.welcome)
            AppRoutes.onGenerateRoute(
              RouteSettings(name: route, arguments: arguments),
            ),
        ],
        onGenerateRoute: AppRoutes.onGenerateRoute,
      ),
    ),
  );
  await tester.pumpAndSettle();
  return d;
}

/// Toca un widget asegurando que este visible (los formularios se desplazan).
Future<void> tapVisible(WidgetTester tester, Finder finder) async {
  await tester.ensureVisible(finder);
  await tester.pumpAndSettle();
  await tester.tap(finder);
  await tester.pumpAndSettle();
}

/// Campo del UI Kit por su etiqueta visible.
Finder bsField(String label) =>
    find.byWidgetPredicate((w) => w is BsTextField && w.label == label);

Future<void> enter(WidgetTester tester, Finder field, String text) async {
  await tester.ensureVisible(field);
  await tester.enterText(
    find.descendant(of: field, matching: find.byType(TextField)),
    text,
  );
  await tester.pump();
}

