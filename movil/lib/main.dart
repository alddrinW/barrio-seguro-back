import 'package:material_ui/material_ui.dart';

import 'data/fake/demo_settings.dart';
import 'data/fake/fake_auth_repository.dart';
import 'data/fake/fake_interbarrial_repository.dart';
import 'data/fake/fake_avisos_repository.dart';
import 'data/fake/fake_seguridad_gestion_repository.dart';
import 'navigation/app_routes.dart';
import 'state/app_scope.dart';
import 'state/session_controller.dart';
import 'theme/app_theme.dart';

void main() {
  runApp(const BarrioSeguroApp());
}

class BarrioSeguroApp extends StatefulWidget {
  final String initialRoute;

  const BarrioSeguroApp({super.key, this.initialRoute = AppRoutes.welcome});

  @override
  State<BarrioSeguroApp> createState() => _BarrioSeguroAppState();
}

class _BarrioSeguroAppState extends State<BarrioSeguroApp> {
  // Repositorios simulados: se reemplazan por los de API sin tocar pantallas.
  late final DemoSettings _demo = DemoSettings();
  late final FakeAuthRepository _auth = FakeAuthRepository(settings: _demo);
  late final FakeInterbarrialRepository _interbarrial =
      FakeInterbarrialRepository(settings: _demo);
  late final FakeAvisosRepository _avisos = FakeAvisosRepository(
    settings: _demo,
  );
  late final FakeSeguridadGestionRepository _seguridadGestion =
      FakeSeguridadGestionRepository(settings: _demo);
  late final SessionController _session = SessionController();

  @override
  void dispose() {
    _demo.dispose();
    _session.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      auth: _auth,
      interbarrial: _interbarrial,
      avisos: _avisos,
      seguridadGestion: _seguridadGestion,
      session: _session,
      demo: _demo,
      child: MaterialApp(
        debugShowCheckedModeBanner: false,
        title: 'Barrio Seguro',
        theme: AppTheme.light,
        initialRoute: widget.initialRoute,
        onGenerateRoute: AppRoutes.onGenerateRoute,
      ),
    );
  }
}
