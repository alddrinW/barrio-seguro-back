import 'package:material_ui/material_ui.dart';

/// Escenario que aplican los repositorios simulados a su próxima respuesta.
enum DemoScenario {
  /// Respuesta normal según los datos ingresados.
  normal,

  /// Igual que normal, pero tarda 3 s (estados de carga).
  slow,

  /// Falla como si no hubiera conexión.
  networkError,

  /// Listas sin elementos.
  empty,
}

extension DemoScenarioLabel on DemoScenario {
  String get label {
    switch (this) {
      case DemoScenario.normal:
        return 'Normal';
      case DemoScenario.slow:
        return 'Carga lenta (3 s)';
      case DemoScenario.networkError:
        return 'Sin conexión';
      case DemoScenario.empty:
        return 'Sin resultados';
    }
  }

  String get description {
    switch (this) {
      case DemoScenario.normal:
        return 'Respuestas según los datos que escribas.';
      case DemoScenario.slow:
        return 'Muestra los estados "Procesando…" y de carga.';
      case DemoScenario.networkError:
        return 'Toda petición falla como si no hubiera internet.';
      case DemoScenario.empty:
        return 'Las listas vuelven vacías.';
    }
  }
}

/// Escenarios de estado de cuenta al iniciar sesión (ACC 19 / 20 / 35).
enum DemoAccountState { active, pending, rejected, inactive, suspended }

extension DemoAccountStateLabel on DemoAccountState {
  String get label {
    switch (this) {
      case DemoAccountState.active:
        return 'Activa (acceso normal)';
      case DemoAccountState.pending:
        return 'Solicitud pendiente (ACC 19)';
      case DemoAccountState.rejected:
        return 'Solicitud rechazada (ACC 30)';
      case DemoAccountState.inactive:
        return 'Cuenta inactiva (ACC 20)';
      case DemoAccountState.suspended:
        return 'Cuenta suspendida (ACC 35)';
    }
  }
}

/// Ajustes del "Modo demo": permite provocar cada estado sin backend.
class DemoSettings extends ChangeNotifier {
  DemoScenario _scenario = DemoScenario.normal;
  bool _expiredResetLink = false;
  DemoAccountState _accountState = DemoAccountState.active;

  /// Latencia normal de las respuestas simuladas.
  final Duration baseLatency;

  DemoSettings({this.baseLatency = const Duration(milliseconds: 600)});

  DemoScenario get scenario => _scenario;
  set scenario(DemoScenario value) {
    if (value == _scenario) return;
    _scenario = value;
    notifyListeners();
  }

  /// El enlace de recuperación abre "Solicita un enlace nuevo" (ACC 17).
  bool get expiredResetLink => _expiredResetLink;
  set expiredResetLink(bool value) {
    if (value == _expiredResetLink) return;
    _expiredResetLink = value;
    notifyListeners();
  }

  /// Estado simulado de la cuenta al iniciar sesión o consultar solicitud.
  DemoAccountState get accountState => _accountState;
  set accountState(DemoAccountState value) {
    if (value == _accountState) return;
    _accountState = value;
    notifyListeners();
  }

  Duration get latency =>
      _scenario == DemoScenario.slow ? const Duration(seconds: 3) : baseLatency;
}
