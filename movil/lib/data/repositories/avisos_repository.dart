import '../../models/aviso_models.dart';

/// Contrato de ADM-SEG · Directiva y avisos. Errores: [NetworkException].
abstract interface class AvisosRepository {
  /// Resumen de la directiva (solo totales donde aplica).
  Future<DirectivaSummary> summary();

  /// `GET /incidents` con filtros y paginación (página desde 1).
  Future<AvisoPage> list(AvisoFilter filter, {int page = 1, int pageSize = 5});

  /// `GET /incidents/:id`.
  Future<Aviso> detail(String code);

  /// Aprueba (pasa a En gestión) o rechaza (cierra sin derivar).
  Future<Aviso> review(
    String code, {
    required bool approve,
    required String reason,
    String? messageForResident,
  });

  /// Deriva a una institución. Solo envía código, categoría, sector,
  /// descripción y motivo; nunca identidad, contacto ni domicilio.
  Future<Aviso> derive(
    String code, {
    required String institution,
    required AvisoUrgency priority,
    required String reason,
  });

  /// Cambia el estado de un aviso aprobado y publica la nota al morador.
  Future<Aviso> updateStatus(
    String code, {
    required AvisoStatus status,
    required String note,
  });

  /// Agrega un comentario a la bitácora interna (no se publica).
  Future<Aviso> addInternalComment(String code, String comment);
}
