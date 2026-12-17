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
