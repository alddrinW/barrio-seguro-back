import '../../models/cuidado_apoyo_models.dart';

/// Contrato de ADM-CUID · Cuidado y apoyo. Errores: [NetworkException].
abstract interface class CuidadoApoyoRepository {
  // 5.1 & 5.2 · Contactos institucionales
  Future<ContactCounts> contactCounts();

  Future<ContactPage> listContacts(
    ContactFilter filter, {
    int page = 1,
    int pageSize = 5,
  });

  Future<InstitutionalContact> contactDetail(String code);

  Future<InstitutionalContact> saveContact(
    InstitutionalContact contact, {
    required bool publish,
  });

  Future<InstitutionalContact> hideContact(String code);

  // 5.3, 5.4 & 5.5 · Vigilancia e inspecciones
  Future<WatchCounts> watchCounts();

  Future<WatchPage> listWatchRequests(
    WatchFilter filter, {
    int page = 1,
    int pageSize = 4,
  });

  Future<WatchRequest> watchDetail(String code);

  Future<WatchRequest> assignWatch(
    String code, {
    required String agentCode,
    required String fromDateTime,
    required String toDateTime,
    required WatchFrequency frequency,
    required ContactPriority priority,
    required String visitNote,
  });

  Future<WatchRequest> reviewWatchDecision(
    String code, {
    required bool reject,
    required String reason,
  });

  Future<WatchInspection?> inspectionDraft(String watchCode);

  Future<WatchInspection> saveInspectionDraft(WatchInspection draft);

  Future<WatchInspection> registerInspection(WatchInspection inspection);

  // 5.6 & 5.7 · Registro reservado de apoyo y Red de apoyo autorizada
  Future<List<SupportRecord>> listSupportRecords(SupportFilter filter);

  Future<SupportRecord> supportDetail(String code);

  Future<SupportRecord> registerSupportRequest({
    required String personName,
    required String supportNeeded,
    required String preferredContact,
    required String meetingPlace,
    required bool permissionGranted,
    required String permissionProof,
    required String permissionGrantedBy,
    required String permissionExpiresAt,
    required String permissionGrantedAt,
    required bool activateNow,
  });

  Future<SupportRecord> confirmSupportPermission(
    String code, {
    String? permissionProof,
    String? permissionGrantedBy,
    String? permissionExpiresAt,
    String? permissionGrantedAt,
  });

  Future<SupportRecord> addAuthorizedMember(
    String recordCode, {
    required String name,
    required SupportScope scope,
    required String accessUntil,
  });

  Future<SupportRecord> withdrawMemberPermission(
    String recordCode,
    String memberId,
  );
}

class ExpiredPermissionException implements Exception {
  final String message;
  const ExpiredPermissionException(this.message);
}
