import '../../models/reporte_models.dart';

/// Contrato de MOR-REP · Reportes del morador. Errores: [NetworkException].
abstract interface class ReportesRepository {
  /// Envía el aviso y devuelve el registro con su código (ej. `JIP-028`).
  Future<MyReport> submit(ReportDraft draft);

  /// Avisos propios, del más reciente al más antiguo, y totales generales.
  Future<MyReports> myReports(MyReportsFilter filter);

  /// Aviso propio por su código.
  Future<MyReport> detail(String code);

  /// Corrige un aviso que todavía no se revisa ([MyReport.canCorrect]).
  Future<MyReport> correct(String code, ReportDraft draft);

  /// Termina sin error si hay conexión.
  Future<void> checkConnection();

  /// Aviso sin enviar guardado en el teléfono, si hay uno.
  SavedDraft? get pendingDraft;

  /// Guarda el aviso en el teléfono. No usa conexión, así que no falla.
  SavedDraft saveDraft(ReportDraft draft);

  /// Borra el aviso sin enviar.
  void discardDraft();
}
