import '../../models/emergencia_models.dart';
import '../../models/validation_rules_models.dart';

/// Contrato de ADM-SEG · Reglas y emergencias. Errores: [NetworkException].
abstract interface class EmergenciasRepository {
  /// Emergencias filtradas, de mayor a menor urgencia, y contadores generales.
  Future<EmergenciaList> list(EmergenciaFilter filter);

  /// Detalle de una emergencia por su código (ej. `EM-012`).
  Future<Emergencia> detail(String code);

  /// Confirma la recepción: una emergencia "Sin acuse" pasa a "En atención".
  /// La nota interna es opcional y no se publica.
  Future<Emergencia> acknowledge(String code, {String? note});

  /// Reglas de validación vigentes, con su historial.
  Future<ValidationRules> rules();

  /// Guarda las reglas (solo Presidencia) y agrega el cambio al historial.
  Future<ValidationRules> saveRules(ValidationRules rules);
}
