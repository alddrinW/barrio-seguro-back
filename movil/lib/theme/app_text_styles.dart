import 'package:material_ui/material_ui.dart';

import 'app_colors.dart';

/// Escala tipográfica del UI Kit móvil v1.0.
///
/// Los tamaños mínimos suben 1 px respecto al Kit (ayuda y etiquetas a 12-13)
/// para personas mayores; el texto de apoyo usa [AppColors.textMuted] (AA).
abstract final class AppTextStyles {
  /// Título de pantalla · Montserrat 28/700.
  static const TextStyle title = TextStyle(
    fontFamily: AppFonts.heading,
    fontSize: 28,
    fontWeight: FontWeight.w700,
    color: AppColors.text,
    height: 1.2,
  );

  /// Sección · Montserrat 20/600.
  static const TextStyle section = TextStyle(
    fontFamily: AppFonts.heading,
    fontSize: 20,
    fontWeight: FontWeight.w600,
    color: AppColors.text,
    height: 1.25,
  );

  /// Cuerpo · Inter 16/400.
  static const TextStyle body = TextStyle(
    fontFamily: AppFonts.body,
    fontSize: 16,
    fontWeight: FontWeight.w400,
    color: AppColors.text,
    height: 1.4,
  );

  /// Secundario · Inter 14/400.
  static const TextStyle secondary = TextStyle(
    fontFamily: AppFonts.body,
    fontSize: 14,
    fontWeight: FontWeight.w400,
    color: AppColors.textMuted,
    height: 1.45,
  );

  /// Título corto de tarjeta o alerta · Inter 14/600.
  static const TextStyle strong = TextStyle(
    fontFamily: AppFonts.body,
    fontSize: 14,
    fontWeight: FontWeight.w600,
    color: AppColors.text,
    height: 1.35,
  );

  /// Botón · Inter 14/600 (el color lo pone el botón).
  static const TextStyle button = TextStyle(
    fontFamily: AppFonts.body,
    fontSize: 14,
    fontWeight: FontWeight.w600,
    height: 1.3,
  );

  /// Etiqueta de campo · Inter 13/500.
  static const TextStyle label = TextStyle(
    fontFamily: AppFonts.body,
    fontSize: 13,
    fontWeight: FontWeight.w500,
    color: AppColors.text,
    height: 1.3,
  );

  /// Ayuda bajo un campo · Inter 12/400.
  static const TextStyle helper = TextStyle(
    fontFamily: AppFonts.body,
    fontSize: 12,
    fontWeight: FontWeight.w400,
    color: AppColors.textMuted,
    height: 1.35,
  );

  /// Antetítulo en mayúsculas · Inter 12/500 azul.
  static const TextStyle eyebrow = TextStyle(
    fontFamily: AppFonts.body,
    fontSize: 12,
    fontWeight: FontWeight.w500,
    color: AppColors.primary,
    height: 1.3,
    letterSpacing: 0.3,
  );
}
