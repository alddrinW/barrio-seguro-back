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
      roleLabel: roleLabel,
      verified: verified,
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
