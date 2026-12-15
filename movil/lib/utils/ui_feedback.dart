import 'package:material_ui/material_ui.dart';

import '../theme/app_colors.dart';

/// Mensajes UI reutilizables (sin pantallas dedicadas).
abstract final class UiFeedback {
  static void showInDevelopment(BuildContext context, [String? feature]) {
    final messenger = ScaffoldMessenger.maybeOf(context);
    if (messenger == null) return;
    messenger
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text(
            feature == null || feature.isEmpty
                ? 'Se está desarrollando.'
                : '$feature: se está desarrollando.',
            style: const TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 13,
              fontWeight: FontWeight.w500,
              color: AppColors.white,
            ),
          ),
          backgroundColor: AppColors.text,
          behavior: SnackBarBehavior.floating,
          duration: const Duration(seconds: 2),
        ),
      );
  }
}
