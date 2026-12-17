import 'package:material_ui/material_ui.dart';

class AppColors {
  static const Color primary = Color(0xFF2D5DB0);
  static const Color primarySoft = Color(0xFFEAF0FB);
  static const Color text = Color(0xFF14213D);
  static const Color textSecondary = Color(0xFF6B7A93);

  /// Texto de apoyo menor de 18 px. `textSecondary` da 4,3:1 sobre blanco y
  /// no llega a WCAG AA; este tono da 5,6:1 (blanco) y 5,3:1 (`background`).
  static const Color textMuted = Color(0xFF5A6880);
  static const Color border = Color(0xFFE6EAF1);
  static const Color disabled = Color(0xFFCBD2DE);
  static const Color background = Color(0xFFF6F8FB);
  static const Color white = Color(0xFFFFFFFF);

  static const Color success = Color(0xFF0B633B);
  static const Color successSoft = Color(0xFFE9F6EE);

  static const Color warning = Color(0xFFE1A92A);
  static const Color warningSoft = Color(0xFFFFF6DD);
  static const Color warningText = Color(0xFF2B1E00);
  static const Color warningBorder = Color(0xFFF2DFA8);

  static const Color danger = Color(0xFFC0392B);
  static const Color dangerSoft = Color(0xFFFDEFED);

  static const Color mapSurface = Color(0xFFF4F6F3);
  static const Color mapGrid = Color(0xFFE4E9E3);
  static const Color mapGreen = Color(0xFFCFE8D3);
  static const Color mapBlue = Color(0xFFCFE0F3);
  static const Color accentGold = Color(0xFFC9A227);
  static const Color divider = Color(0xFFE6EAF1);
}

class AppFonts {
  // UI Kit: Montserrat / Inter
  static const String heading = 'Montserrat';
  static const String body = 'Inter';
}
