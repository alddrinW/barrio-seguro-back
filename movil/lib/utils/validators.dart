/// Validaciones de formularios de Acceso. Cada función devuelve el mensaje
/// de error a mostrar bajo el campo, o `null` si el valor es válido.
abstract final class Validators {
  static final RegExp _digits = RegExp(r'^\d+$');
  static final RegExp _email = RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$');
  static final RegExp _letter = RegExp(r'[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]');
  static final RegExp _number = RegExp(r'\d');

  static const int passwordMinLength = 8;

  static String? requiredText(String value, String message) =>
      value.trim().isEmpty ? message : null;

  /// Cédula: 10 dígitos, sin guiones.
  static String? nationalId(String value) {
    final v = value.trim();
    if (v.isEmpty) return 'Ingresa tu número de cédula.';
    if (v.length != 10 || !_digits.hasMatch(v)) {
      return 'Ingresa 10 dígitos y verifica el número.';
    }
    return null;
  }

  /// Celular ecuatoriano: 10 dígitos que empiezan con 09.
  static String? phone(String value) {
    final v = value.trim();
    if (v.isEmpty) return 'Ingresa tu teléfono.';
    if (!_digits.hasMatch(v) || v.length != 10) {
      return 'Completa los 10 dígitos del teléfono.';
    }
    if (!v.startsWith('09')) return 'El teléfono debe empezar con 09.';
    return null;
  }

  static String? email(String value, {bool required = true}) {
    final v = value.trim();
    if (v.isEmpty) return required ? 'Ingresa tu correo electrónico.' : null;
    if (!_email.hasMatch(v)) {
      return 'Revisa el formato del correo (ejemplo: ana@correo.com).';
    }
    return null;
  }

  /// Contraseña: mínimo 8 caracteres, con letras y números.
  static String? password(String value) {
    if (value.isEmpty) return 'Ingresa una contraseña.';
    if (!passwordMeetsLength(value) ||
        !passwordHasLetter(value) ||
        !passwordHasNumber(value)) {
      return 'Usa al menos 8 caracteres con letras y números.';
    }
    return null;
  }

  static bool passwordMeetsLength(String v) => v.length >= passwordMinLength;
  static bool passwordHasLetter(String v) => _letter.hasMatch(v);
  static bool passwordHasNumber(String v) => _number.hasMatch(v);

  static String? passwordConfirmation(String password, String confirmation) {
    if (confirmation.isEmpty) return 'Vuelve a escribir la contraseña.';
    if (password != confirmation) return 'Las contraseñas no coinciden.';
    return null;
  }

  /// Código comunitario: formato `ABC-1234` (solo forma; la vigencia la decide el servidor).
  static String? communityCode(String value) {
    final v = value.trim().toUpperCase();
    if (v.isEmpty) return 'Ingresa el código que te entregó la directiva.';
    if (!RegExp(r'^[A-Z]{3}-\d{4}$').hasMatch(v)) {
      return 'El código tiene 3 letras, un guion y 4 números (ejemplo: JIP-2026).';
    }
    return null;
  }

  /// Código de invitación comunitaria: permite códigos como `JIP-2026`,
  /// `JIP-VENC` o `JIP-AGOT` para que el servidor informe su estado real.
  static String? invitationCode(String value) {
    final v = value.trim().toUpperCase();
    if (v.isEmpty) return 'Ingresa el código que te entregó la directiva.';
    if (!RegExp(r'^[A-Z]{3}-[A-Z0-9]{4}$').hasMatch(v)) {
      return 'El código tiene 3 letras, un guion y 4 caracteres (ejemplo: JIP-2026).';
    }
    return null;
  }

  /// Código de colaborador externo: formato `JIP-COL-2026` o `JIP-2026`.
  static String? collaboratorCode(String value) {
    final v = value.trim().toUpperCase();
    if (v.isEmpty) return 'Ingresa el código de colaborador.';
    if (!RegExp(r'^[A-Z]{3}(?:-[A-Z0-9]{3,4})+$').hasMatch(v)) {
      return 'Revisa el formato del código (ejemplo: JIP-COL-2026).';
    }
    return null;
  }
}
