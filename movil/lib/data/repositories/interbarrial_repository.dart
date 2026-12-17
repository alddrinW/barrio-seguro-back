import '../../models/interbarrial_models.dart';

/// Contrato de ADM-INT · Red interbarrial. Errores: [NetworkException] y
/// [AlreadyRespondedException].
abstract interface class InterbarrialRepository {
  Future<InterbarrialOverview> overview();

  /// Barrios a los que se puede enviar una solicitud.
  Future<List<String>> availableNeighborhoods();

  Future<LinkedNeighborhood> requestLink({
    required String destination,
    required String reason,
  });

  Future<void> cancelRequest(String linkId);

  /// Aprueba o rechaza una solicitud recibida.
  Future<LinkedNeighborhood> respondRequest(
    String linkId, {
    required bool approve,
    String? reason,
  });

  Future<List<ShareableAlert>> shareableAlerts();

  Future<void> shareAlert({
    required String alertCode,
    required List<String> linkIds,
    required String message,
  });

  Future<List<PresidencyMessage>> messages(String linkId);

  Future<PresidencyMessage> sendMessage(String linkId, String text);

  /// Totales del mes; [linkId] `null` = todos los barrios vinculados.
  Future<InterStats> stats({required String month, String? linkId});
}

/// La solicitud ya fue respondida (por otra sesión o antes).
class AlreadyRespondedException implements Exception {
  const AlreadyRespondedException();
}
