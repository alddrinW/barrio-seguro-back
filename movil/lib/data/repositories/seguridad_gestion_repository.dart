import '../../models/seguridad_gestion_models.dart';

/// Error de negocio cuando se intenta desactivar o quitar rol al último
/// Superadmin activo del sistema.
class LastSuperadminException implements Exception {
  const LastSuperadminException();
}

/// Contrato de ADM-SEG · Moradores y usuarios. Errores: [NetworkException],
/// [LastSuperadminException].
abstract interface class SeguridadGestionRepository {
  Future<ResidentRequestPage> listResidentRequests(
    ResidentFilter filter, {
    int page = 1,
    int pageSize = 4,
  });

  Future<ResidentRequest> residentRequestDetail(String id);

  Future<ResidentRequest> reviewResidentRequest(
    String id, {
    required bool approve,
    required ReviewOutcome outcome,
    required String reason,
  });

  Future<UsersOverview> listUsers(UserFilter filter);

  Future<ManagedUser> changeUserRole(
    String userId, {
    required UserRole newRole,
    required String reason,
  });

  Future<ManagedUser> updateUserAccountStatus(
    String userId, {
    required AccountStatus newStatus,
    required String reason,
  });
}
