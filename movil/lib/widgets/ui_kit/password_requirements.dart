import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';

/// Requisitos de contraseña visibles desde el inicio y marcados al escribir.
class PasswordRequirements extends StatelessWidget {
  final String password;
  final String? extra;
  final bool extraMet;

  const PasswordRequirements({
    super.key,
    required this.password,
    this.extra,
    this.extraMet = false,
  });

  @override
  Widget build(BuildContext context) {
    final items = <(String, bool)>[
      ('Mínimo 8 caracteres', Validators.passwordMeetsLength(password)),
      ('Al menos una letra', Validators.passwordHasLetter(password)),
      ('Al menos un número', Validators.passwordHasNumber(password)),
      if (extra != null) (extra!, extraMet),
    ];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final (label, met) in items)
          Semantics(
            label: '$label: ${met ? 'cumplido' : 'pendiente'}',
            excludeSemantics: true,
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 2),
              child: Row(
                children: [
                  Icon(
                    met
                        ? Icons.check_circle_rounded
                        : Icons.radio_button_unchecked_rounded,
                    size: 16,
                    color: met ? AppColors.success : AppColors.textMuted,
                  ),
                  const SizedBox(width: 6),
                  Expanded(
                    child: Text(
                      label,
                      style: AppTextStyles.helper.copyWith(
                        color: met ? AppColors.success : AppColors.textMuted,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }
}
