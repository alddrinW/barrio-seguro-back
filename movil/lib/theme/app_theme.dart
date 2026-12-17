import 'package:material_ui/material_ui.dart';

import 'app_colors.dart';
import 'app_text_styles.dart';

/// Tema global de la app. Los componentes del UI Kit fijan su propio estilo;
/// aquí se define lo que heredan los widgets de Material que se usan directo.
abstract final class AppTheme {
  static ThemeData get light {
    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: AppColors.background,
      fontFamily: AppFonts.body,
      colorScheme: ColorScheme.fromSeed(
        seedColor: AppColors.primary,
        primary: AppColors.primary,
        error: AppColors.danger,
        surface: AppColors.white,
      ),
      materialTapTargetSize: MaterialTapTargetSize.padded,
      snackBarTheme: const SnackBarThemeData(
        backgroundColor: AppColors.text,
        behavior: SnackBarBehavior.floating,
        contentTextStyle: TextStyle(
          fontFamily: AppFonts.body,
          fontSize: 14,
          fontWeight: FontWeight.w500,
          color: AppColors.white,
          height: 1.4,
        ),
      ),
      bottomSheetTheme: const BottomSheetThemeData(
        backgroundColor: AppColors.white,
        showDragHandle: true,
        dragHandleColor: AppColors.border,
      ),
      textSelectionTheme: const TextSelectionThemeData(
        cursorColor: AppColors.primary,
      ),
      textTheme: const TextTheme(
        headlineMedium: AppTextStyles.title,
        titleLarge: AppTextStyles.section,
        bodyLarge: AppTextStyles.body,
        bodyMedium: TextStyle(
          fontFamily: AppFonts.body,
          fontSize: 14,
          color: AppColors.text,
        ),
        labelLarge: AppTextStyles.button,
      ),
    );
  }
}
