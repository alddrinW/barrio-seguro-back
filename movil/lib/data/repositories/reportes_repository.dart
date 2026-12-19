import 'package:flutter/foundation.dart';

import '../../models/alerta_models.dart';
import '../../models/mi_emergencia_models.dart';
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

  /// Totales que muestra Inicio; cambian al enviar avisos o leer alertas.
  ValueListenable<({int openReports, int unread})> get counters;

  /// Alertas recibidas, de la más reciente a la más antigua.
  Future<List<ResidentAlert>> alerts();

  /// Marca la alerta como leída y la devuelve con su hora de lectura.
  Future<ResidentAlert> markAlertRead(String id);

  Future<AlertPreferences> alertPreferences();

  Future<void> saveAlertPreferences(AlertPreferences preferences);

  /// Registra una emergencia privada y agrega su alerta.
  Future<MyEmergency> registerEmergency(String place);

  /// Emergencia propia por su código (ej. `EMG-028`).
  Future<MyEmergency> emergency(String code);
}
