import 'package:material_ui/material_ui.dart';

import '../data/fake/demo_settings.dart';
import '../data/fake/fake_auth_repository.dart';
import '../data/fake/fake_avisos_repository.dart';
import '../data/fake/fake_interbarrial_repository.dart';
import '../data/fake/fake_reportes_repository.dart';
import '../data/repositories/auth_repository.dart';
import '../data/repositories/avisos_repository.dart';
import '../data/repositories/interbarrial_repository.dart';
import '../data/repositories/reportes_repository.dart';
import 'session_controller.dart';

/// Dependencias compartidas por las pantallas (repositorios y sesion).
///
/// Para conectar la API basta con pasar otra implementacion de cada
/// repositorio al crear el scope.
class AppScope extends InheritedWidget {
  final AuthRepository auth;
  final ReportesRepository reportes;
  final InterbarrialRepository interbarrial;
  final AvisosRepository avisos;
  final SessionController session;
  final DemoSettings demo;

  const AppScope({
    super.key,
    required this.auth,
    required this.reportes,
    required this.interbarrial,
    required this.avisos,
    required this.session,
    required this.demo,
    required super.child,
  });

  /// Scope con repositorios simulados.
  factory AppScope.fake({Key? key, DemoSettings? demo, required Widget child}) {
    final settings = demo ?? DemoSettings();
    return AppScope(
      key: key,
      auth: FakeAuthRepository(settings: settings),
      reportes: FakeReportesRepository(settings: settings),
      interbarrial: FakeInterbarrialRepository(settings: settings),
      avisos: FakeAvisosRepository(settings: settings),
      session: SessionController(),
      demo: settings,
      child: child,
    );
  }

  static AppScope of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'Falta AppScope sobre MaterialApp.');
    return scope!;
  }

  @override
  bool updateShouldNotify(AppScope oldWidget) =>
      auth != oldWidget.auth ||
      reportes != oldWidget.reportes ||
      interbarrial != oldWidget.interbarrial ||
      avisos != oldWidget.avisos ||
      session != oldWidget.session ||
      demo != oldWidget.demo;
}
