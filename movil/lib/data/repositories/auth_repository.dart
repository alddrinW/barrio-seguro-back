import '../../models/account_models.dart';

/// Contrato de cuenta y acceso. Hoy lo implementa [FakeAuthRepository];
/// la versión con API debe respetar las mismas excepciones.
abstract interface class AuthRepository {
  /// `POST /auth/login`.
  Future<UserProfile> login({
    required LoginMethod method,
    required String identifier,
    required String password,
  });

  /// `POST /invitations/validate`.
  Future<CommunityCodeResult> validateCommunityCode(String code);

  /// `POST /users/register-resident`.
  Future<UserProfile> register(RegistrationDraft draft, String communityCode);

  /// `POST /auth/forgot-password`. Responde igual exista o no la cuenta.
  Future<void> requestPasswordReset(String email);

  /// Comprueba el enlace recibido por correo antes de pedir la nueva clave.
  Future<void> verifyResetLink(String token);

  /// `POST /auth/reset-password`.
  Future<void> resetPassword({
    required String token,
    required String newPassword,
  });

  /// `PATCH /users/me`.
  Future<UserProfile> updateProfile(UserProfile profile);

  /// `PATCH /auth/password`. Cierra las demás sesiones.
  Future<void> changePassword({required String current, required String next});

  /// Consulta el estado de la solicitud de pertenencia (ACC 19 / ACC 30).
  Future<MembershipStatusInfo> checkMembershipStatus();

  /// Lista los integrantes agregados a la unidad familiar (ACC 24 / ACC 26).
  Future<List<FamilyMember>> familyMembers();

  /// Registra un nuevo integrante en la unidad familiar (ACC 26).
  Future<FamilyMember> addFamilyMember({
    required String firstName,
    required String lastName,
    required String relation,
  });

  /// Acepta una invitación comunitaria y envía la solicitud de revisión (ACC 27 / 28).
  Future<CommunityCodeResult> acceptCommunityInvitation(String code);

  /// Registra un colaborador externo con código e institución (ACC 32).
  Future<UserProfile> registerExternalCollaborator(CollaboratorDraft draft);

  /// Traspasa la presidencia vigente a otra persona verificada (ACC 33 / 34).
  Future<PresidencyTransferResult> transferPresidency({
    required String currentPresident,
    required String newPresidentCandidate,
    required String password,
  });

  /// Envía una solicitud de revisión para cuentas inactivas o suspendidas (ACC 20 / 35).
  Future<void> requestAccountReview(String note);
}

/// Error base de los repositorios.
sealed class RepositoryException implements Exception {
  const RepositoryException();
}

/// Sin conexión o el servidor no respondió. No se guardó nada.
class NetworkException extends RepositoryException {
  const NetworkException();
}

/// Identificador o contraseña no coinciden (no revela cuál).
class InvalidCredentialsException extends RepositoryException {
  const InvalidCredentialsException();
}

/// Demasiados intentos (`429` con `Retry-After`).
class TooManyAttemptsException extends RepositoryException {
  final Duration retryAfter;

  const TooManyAttemptsException(this.retryAfter);
}

/// Código comunitario inexistente, vencido o de otro barrio.
class InvalidCommunityCodeException extends RepositoryException {
  const InvalidCommunityCodeException();
}

/// Enlace de recuperación usado, vencido o inválido.
class ExpiredLinkException extends RepositoryException {
  const ExpiredLinkException();
}

/// La contraseña actual no es correcta.
class WrongCurrentPasswordException extends RepositoryException {
  const WrongCurrentPasswordException();
}

/// La contraseña nueva es igual a la anterior.
class SamePasswordException extends RepositoryException {
  const SamePasswordException();
}

/// La solicitud de registro sigue en revisión por la directiva (ACC 19).
class PendingAccountException extends RepositoryException {
  final MembershipStatusInfo info;

  const PendingAccountException(this.info);
}

/// La cuenta está inactiva y requiere revisión de la directiva (ACC 20).
class InactiveAccountException extends RepositoryException {
  const InactiveAccountException();
}

/// La cuenta tiene una suspensión temporal vigente (ACC 35).
class SuspendedAccountException extends RepositoryException {
  final String reason;
  final String validUntil;

  const SuspendedAccountException({
    required this.reason,
    required this.validUntil,
  });
}

/// La invitación comunitaria está vencida, inválida o agotada (ACC 29).
class UnavailableInvitationException extends RepositoryException {
  final InvitationUnavailableReason reason;

  const UnavailableInvitationException(this.reason);
}
