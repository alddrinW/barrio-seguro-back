/// Revisión básica de textos que salen del barrio (red interbarrial).
///
/// No reemplaza la moderación: evita errores frecuentes como pegar un
/// número de teléfono en un mensaje entre presidencias.
abstract final class PrivacyGuard {
  // 7 o más dígitos seguidos (con espacios o guiones): celulares y fijos.
  static final RegExp _phone = RegExp(r'(?:\+?\d[\s-]?){7,}');

  static bool containsPhone(String text) => _phone.hasMatch(text);

  /// Mensaje de error si el texto incluye datos personales detectables.
  static String? check(String text) {
    if (containsPhone(text)) {
      return 'Quita el número de teléfono. En la red interbarrial no se comparten '
          'teléfonos personales.';
    }
    return null;
  }
}
