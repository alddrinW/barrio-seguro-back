/// Modelos de cuenta (ACC). Alineados a `/auth/*` y `/users/*` del backend,
/// sin llamadas HTTP: los llena un repositorio (hoy, uno simulado).
library;

/// Forma de identificarse al iniciar sesión.
enum LoginMethod { email, nationalId }

extension LoginMethodLabel on LoginMethod {
  String get label =>
      this == LoginMethod.email ? 'Correo electrónico' : 'Cédula';
}

/// Sectores de Jipiro disponibles en los formularios (catálogo simulado).
const List<String> jipiroSectors = ['Norte', 'Centro', 'Sur'];

/// Perfil propio. Cédula y teléfono llegan ya enmascarados para mostrarse
/// (`nationalIdMasked`), como indica docs/PRIVACY.md.
class UserProfile {
  final String firstName;
  final String lastName;
  final String nationalIdMasked;
  final String phone;
  final String? email;
  final String address;
  final String sector;
  final String neighborhood;
  final String roleLabel;
  final bool verified;

  const UserProfile({
    required this.firstName,
    required this.lastName,
    required this.nationalIdMasked,
    required this.phone,
    required this.email,
    required this.address,
    required this.sector,
    required this.neighborhood,
    required this.roleLabel,
    required this.verified,
  });

  String get fullName => '$firstName $lastName';

  String get initials =>
      '${firstName.isEmpty ? '' : firstName[0]}${lastName.isEmpty ? '' : lastName[0]}'
          .toUpperCase();

  /// "09••••••12": muestra solo los 2 primeros y 2 últimos dígitos.
  String get phoneMasked {
    if (phone.length < 4) return phone;
    return '${phone.substring(0, 2)}${'•' * (phone.length - 4)}${phone.substring(phone.length - 2)}';
  }

  UserProfile copyWith({
    String? firstName,
    String? lastName,
    String? phone,
    String? email,
    bool clearEmail = false,
    String? address,
    String? sector,
    String? roleLabel,
    bool? verified,
  }) {
    return UserProfile(
      firstName: firstName ?? this.firstName,
      lastName: lastName ?? this.lastName,
      nationalIdMasked: nationalIdMasked,
      phone: phone ?? this.phone,
      email: clearEmail ? null : (email ?? this.email),
      address: address ?? this.address,
      sector: sector ?? this.sector,
      neighborhood: neighborhood,
      roleLabel: roleLabel ?? this.roleLabel,
      verified: verified ?? this.verified,
    );
  }
}

/// Datos que se acumulan en los pasos 1 y 2 de "Crear cuenta".
class RegistrationDraft {
  String firstName = '';
  String lastName = '';
  String nationalId = '';
  String phone = '';
  String address = '';
  String? sector;
  String email = '';
  String password = '';
  bool consent = false;
}

/// Resultado de validar el código comunitario (`POST /invitations/validate`).
class CommunityCodeResult {
  final String neighborhood;

  const CommunityCodeResult({required this.neighborhood});
}

/// Parentesco o vínculo dentro de la unidad familiar (ACC 26).
const List<String> familyRelations = [
  'Cónyuge',
  'Hijo / Hija',
  'Padre / Madre',
  'Hermano / Hermana',
  'Otro familiar',
];

class FamilyMember {
  final String id;
  final String firstName;
  final String lastName;
  final String relation;

  const FamilyMember({
    required this.id,
    required this.firstName,
    required this.lastName,
    required this.relation,
  });

  String get fullName => '$firstName $lastName';

  String get initials =>
      '${firstName.isEmpty ? '' : firstName[0]}${lastName.isEmpty ? '' : lastName[0]}'
          .toUpperCase();
}

/// Motivos posibles cuando una invitación comunitaria no está disponible (ACC 29).
enum InvitationUnavailableReason { vencida, invalida, agotada }

extension InvitationUnavailableReasonMeta on InvitationUnavailableReason {
  String get chipLabel {
    switch (this) {
      case InvitationUnavailableReason.vencida:
        return 'Vencida';
      case InvitationUnavailableReason.invalida:
        return 'Inválida';
      case InvitationUnavailableReason.agotada:
        return 'Agotada';
    }
  }

  String get message {
    switch (this) {
      case InvitationUnavailableReason.vencida:
        return 'El plazo de la invitación terminó. Pide un código vigente a la directiva.';
      case InvitationUnavailableReason.invalida:
        return 'El código no existe o no pertenece a este barrio. Revisa las letras y números.';
      case InvitationUnavailableReason.agotada:
        return 'La invitación alcanzó su límite de usos. Solicita un nuevo código a la directiva.';
    }
  }
}

/// Estado de la solicitud de pertenencia en ACC 19 / ACC 30.
enum MembershipReviewStatus { pendiente, aprobada, rechazada }

class MembershipStatusInfo {
  final MembershipReviewStatus status;
  final String applicantLabel;
  final String neighborhood;
  final String sentDate;
  final String? rejectionReason;

  const MembershipStatusInfo({
    required this.status,
    required this.applicantLabel,
    required this.neighborhood,
    required this.sentDate,
    this.rejectionReason,
  });
}

/// Alcances disponibles para colaboradores externos (ACC 32).
const List<String> collaboratorScopes = [
  'Solo lectura · Barrio Jipiro',
  'Tareas asignadas · Barrio Jipiro',
  'Inspecciones asignadas · Barrio Jipiro',
];

class CollaboratorDraft {
  String fullName = '';
  String nationalId = '';
  String institution = '';
  String collaboratorCode = '';
  String scope = collaboratorScopes.first;
  String password = '';
}

/// Candidatos activos y verificados para traspaso de presidencia (ACC 33).
const List<String> presidencyCandidates = [
  'Luis Mora · morador verificado',
  'Ana Torres · moradora verificada',
  'Carlos Mora · morador verificado',
];

class PresidencyTransferResult {
  final String previousPresident;
  final String newPresident;
  final String neighborhood;

  const PresidencyTransferResult({
    required this.previousPresident,
    required this.newPresident,
    required this.neighborhood,
  });
}
