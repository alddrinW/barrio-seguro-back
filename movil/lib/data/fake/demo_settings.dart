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

/// Ajustes del "Modo demo": permite provocar cada estado sin backend.
class DemoSettings extends ChangeNotifier {
  DemoScenario _scenario = DemoScenario.normal;
  bool _expiredResetLink = false;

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

  Duration get latency =>
      _scenario == DemoScenario.slow ? const Duration(seconds: 3) : baseLatency;
}
