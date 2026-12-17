import '../../models/account_models.dart';
import '../../utils/login_attempt_limiter.dart';
import '../repositories/auth_repository.dart';
import 'demo_settings.dart';

/// Cuenta de prueba. Todos los datos son ficticios.
abstract final class DemoAccount {
  static const String nationalId = '0102030405';
  static const String email = 'ana@example.com';
  static const String password = 'Barrio2026';
  static const String validCode = 'JIP-2026';
  static const String invalidCode = 'JIP-0000';
  static const String resetToken = 'demo-token';
}

/// Implementación simulada de [AuthRepository] para desarrollo y pruebas.
class FakeAuthRepository implements AuthRepository {
  final DemoSettings settings;
  final LoginAttemptLimiter limiter;

  String _password = DemoAccount.password;
  UserProfile _profile = const UserProfile(
    firstName: 'Ana',
    lastName: 'Torres',
    nationalIdMasked: '••••••1234',
    phone: '0991234512',
    email: DemoAccount.email,
    address: 'Calle Principal, vivienda 12',
    sector: 'Norte',
    neighborhood: 'Jipiro',
    roleLabel: 'Morador',
    verified: true,
  );

  FakeAuthRepository({required this.settings, LoginAttemptLimiter? limiter})
    : limiter = limiter ?? LoginAttemptLimiter();

  Future<void> _respond() async {
    final latency = settings.latency;
    if (latency > Duration.zero) await Future<void>.delayed(latency);
    if (settings.scenario == DemoScenario.networkError) {
      throw const NetworkException();
    }
  }

  @override
  Future<UserProfile> login({
    required LoginMethod method,
    required String identifier,
    required String password,
  }) async {
    await _respond();
    final locked = limiter.remainingLock(identifier);
    if (locked != null) throw TooManyAttemptsException(locked);

    final expected = method == LoginMethod.email
        ? DemoAccount.email
        : DemoAccount.nationalId;
    final ok =
        identifier.trim().toLowerCase() == expected && password == _password;
    if (!ok) {
      final lock = limiter.registerFailure(identifier);
      if (lock != null) throw TooManyAttemptsException(lock);
      throw const InvalidCredentialsException();
    }
    limiter.reset(identifier);
    return _profile;
  }

  @override
  Future<CommunityCodeResult> validateCommunityCode(String code) async {
    await _respond();
    if (code.trim().toUpperCase() != DemoAccount.validCode) {
      throw const InvalidCommunityCodeException();
    }
    return const CommunityCodeResult(neighborhood: 'Jipiro');
  }

  @override
  Future<UserProfile> register(
    RegistrationDraft draft,
    String communityCode,
  ) async {
    await validateCommunityCode(communityCode);
    final id = draft.nationalId;
    _profile = UserProfile(
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      nationalIdMasked: '••••••${id.substring(id.length - 4)}',
      phone: draft.phone.trim(),
      email: draft.email.trim().isEmpty ? null : draft.email.trim(),
      address: draft.address.trim(),
      sector: draft.sector ?? jipiroSectors.first,
      neighborhood: 'Jipiro',
      roleLabel: 'Morador',
      verified: true,
    );
    _password = draft.password;
    return _profile;
  }

  @override
  Future<void> requestPasswordReset(String email) => _respond();

  @override
  Future<void> verifyResetLink(String token) async {
    await _respond();
    if (settings.expiredResetLink || token != DemoAccount.resetToken) {
      throw const ExpiredLinkException();
    }
  }

  @override
  Future<void> resetPassword({
    required String token,
    required String newPassword,
  }) async {
    await verifyResetLink(token);
    if (newPassword == _password) throw const SamePasswordException();
    _password = newPassword;
  }

  @override
  Future<UserProfile> updateProfile(UserProfile profile) async {
    await _respond();
    _profile = profile;
    return _profile;
  }

  @override
  Future<void> changePassword({
    required String current,
    required String next,
  }) async {
    await _respond();
    if (current != _password) throw const WrongCurrentPasswordException();
    if (next == _password) throw const SamePasswordException();
    _password = next;
  }
}
