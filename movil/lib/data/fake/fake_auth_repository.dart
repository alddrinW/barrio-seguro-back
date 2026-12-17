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
  static const String expiredCode = 'JIP-VENC';
  static const String exhaustedCode = 'JIP-AGOT';
  static const String collaboratorCode = 'JIP-COL-2026';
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

  final List<FamilyMember> _familyMembers = [];
  int _familySeq = 0;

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
    switch (settings.accountState) {
      case DemoAccountState.active:
        return _profile;
      case DemoAccountState.pending:
        throw PendingAccountException(
          MembershipStatusInfo(
            status: MembershipReviewStatus.pendiente,
            applicantLabel: '${_profile.fullName} · ${_profile.neighborhood}',
            neighborhood: _profile.neighborhood,
            sentDate: '12 nov 2026',
          ),
        );
      case DemoAccountState.rejected:
        throw PendingAccountException(
          MembershipStatusInfo(
            status: MembershipReviewStatus.rechazada,
            applicantLabel: '${_profile.fullName} · Barrio ${_profile.neighborhood}',
            neighborhood: _profile.neighborhood,
            sentDate: '12 nov 2026',
            rejectionReason:
                'No se pudo confirmar que la dirección registrada pertenezca a Jipiro.',
          ),
        );
      case DemoAccountState.inactive:
        throw const InactiveAccountException();
      case DemoAccountState.suspended:
        throw const SuspendedAccountException(
          reason: 'Incumplimiento de las normas de convivencia.',
          validUntil: 'Hasta el 20 dic 2026',
        );
    }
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

  @override
  Future<MembershipStatusInfo> checkMembershipStatus() async {
    await _respond();
    switch (settings.accountState) {
      case DemoAccountState.active:
        return MembershipStatusInfo(
          status: MembershipReviewStatus.aprobada,
          applicantLabel: '${_profile.fullName} · ${_profile.neighborhood}',
          neighborhood: _profile.neighborhood,
          sentDate: '12 nov 2026',
        );
      case DemoAccountState.rejected:
        return MembershipStatusInfo(
          status: MembershipReviewStatus.rechazada,
          applicantLabel: '${_profile.fullName} · Barrio ${_profile.neighborhood}',
          neighborhood: _profile.neighborhood,
          sentDate: '12 nov 2026',
          rejectionReason:
              'No se pudo confirmar que la dirección registrada pertenezca a Jipiro.',
        );
      case DemoAccountState.pending:
      case DemoAccountState.inactive:
      case DemoAccountState.suspended:
        return MembershipStatusInfo(
          status: MembershipReviewStatus.pendiente,
          applicantLabel: '${_profile.fullName} · ${_profile.neighborhood}',
          neighborhood: _profile.neighborhood,
          sentDate: '12 nov 2026',
        );
    }
  }

  @override
  Future<List<FamilyMember>> familyMembers() async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) return const [];
    return List<FamilyMember>.unmodifiable(_familyMembers);
  }

  @override
  Future<FamilyMember> addFamilyMember({
    required String firstName,
    required String lastName,
    required String relation,
  }) async {
    await _respond();
    _familySeq++;
    final member = FamilyMember(
      id: 'FAM-$_familySeq',
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      relation: relation,
    );
    _familyMembers.add(member);
    return member;
  }

  @override
  Future<CommunityCodeResult> acceptCommunityInvitation(String code) async {
    await _respond();
    final normalized = code.trim().toUpperCase();
    if (normalized == DemoAccount.expiredCode) {
      throw const UnavailableInvitationException(
        InvitationUnavailableReason.vencida,
      );
    }
    if (normalized == DemoAccount.exhaustedCode) {
      throw const UnavailableInvitationException(
        InvitationUnavailableReason.agotada,
      );
    }
    if (normalized != DemoAccount.validCode) {
      throw const UnavailableInvitationException(
        InvitationUnavailableReason.invalida,
      );
    }
    return const CommunityCodeResult(neighborhood: 'Jipiro');
  }

  @override
  Future<UserProfile> registerExternalCollaborator(
    CollaboratorDraft draft,
  ) async {
    await _respond();
    final normalized = draft.collaboratorCode.trim().toUpperCase();
    if (normalized != DemoAccount.collaboratorCode &&
        normalized != DemoAccount.validCode) {
      throw const InvalidCommunityCodeException();
    }
    final parts = draft.fullName.trim().split(RegExp(r'\s+'));
    final first = parts.first;
    final last = parts.length > 1 ? parts.sublist(1).join(' ') : 'Externo';
    final id = draft.nationalId.trim();
    _profile = UserProfile(
      firstName: first,
      lastName: last,
      nationalIdMasked: '••••••${id.substring(id.length - 4)}',
      phone: '0990000000',
      email: null,
      address: draft.institution.trim(),
      sector: 'Asignado',
      neighborhood: 'Jipiro',
      roleLabel: 'Colaborador externo',
      verified: true,
    );
    _password = draft.password;
    return _profile;
  }

  @override
  Future<PresidencyTransferResult> transferPresidency({
    required String currentPresident,
    required String newPresidentCandidate,
    required String password,
  }) async {
    await _respond();
    if (password != _password) throw const WrongCurrentPasswordException();
    final newName = newPresidentCandidate.split(' · ').first.trim();
    final prevName = currentPresident.split(' · ').first.trim();
    _profile = _profile.copyWith(roleLabel: 'Morador');
    return PresidencyTransferResult(
      previousPresident: prevName,
      newPresident: newName,
      neighborhood: 'Jipiro',
    );
  }

  @override
  Future<void> requestAccountReview(String note) => _respond();
}
