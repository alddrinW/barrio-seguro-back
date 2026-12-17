import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import 'bs_text_field.dart';

/// Selector del UI Kit ("Selecciona una opción"), con error opcional.
class BsSelect<T> extends StatelessWidget {
  final String label;
  final String hint;
  final T? value;
  final List<T> options;
  final String Function(T) optionLabel;
  final ValueChanged<T?>? onChanged;
  final String? error;
  final String? helper;
  final bool required;

  const BsSelect({
    super.key,
    required this.label,
    required this.options,
    required this.optionLabel,
    required this.onChanged,
    this.value,
    this.hint = 'Selecciona una opción',
    this.error,
    this.helper,
    this.required = false,
  });

  @override
  Widget build(BuildContext context) {
    final hasError = error != null && error!.isNotEmpty;
    OutlineInputBorder border(Color c, [double w = 1]) => OutlineInputBorder(
      borderRadius: BorderRadius.circular(10),
      borderSide: BorderSide(color: c, width: w),
    );

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ExcludeSemantics(
          child: Text(
            required ? '$label *' : label,
            style: AppTextStyles.label,
          ),
        ),
        const SizedBox(height: 6),
        Semantics(
          label: required ? '$label, obligatorio' : label,
          hint: hasError ? 'Error: $error' : helper,
          child: DropdownButtonFormField<T>(
            initialValue: value,
            isExpanded: true,
            onChanged: onChanged,
            icon: const Icon(
              Icons.keyboard_arrow_down_rounded,
              color: AppColors.textMuted,
            ),
            style: AppTextStyles.body,
            hint: Text(
              hint,
              style: AppTextStyles.body.copyWith(color: AppColors.textMuted),
            ),
            dropdownColor: AppColors.white,
            borderRadius: BorderRadius.circular(10),
            items: [
              for (final o in options)
                DropdownMenuItem<T>(value: o, child: Text(optionLabel(o))),
            ],
            decoration: InputDecoration(
              filled: true,
              fillColor: onChanged == null
                  ? AppColors.background
                  : AppColors.white,
              isDense: true,
              contentPadding: const EdgeInsets.symmetric(
                horizontal: 14,
                vertical: 12,
              ),
              enabledBorder: border(
                hasError ? AppColors.danger : AppColors.border,
              ),
              disabledBorder: border(AppColors.border),
              focusedBorder: border(
                hasError ? AppColors.danger : AppColors.primary,
                2,
              ),
            ),
          ),
        ),
        BsFieldMessage(error: error, helper: helper),
      ],
    );
  }
}

/// Control segmentado de dos o más opciones (p. ej. "Correo electrónico" / "Cédula").
class BsSegmented<T> extends StatelessWidget {
  final List<T> options;
  final T selected;
  final String Function(T) optionLabel;
  final ValueChanged<T>? onChanged;

  const BsSegmented({
    super.key,
    required this.options,
    required this.selected,
    required this.optionLabel,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: AppColors.primarySoft,
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        children: [
          for (final o in options)
            Expanded(
              child: Semantics(
                inMutuallyExclusiveGroup: true,
                selected: o == selected,
                button: true,
                child: Material(
                  color: o == selected ? AppColors.white : Colors.transparent,
                  borderRadius: BorderRadius.circular(8),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(8),
                    onTap: onChanged == null ? null : () => onChanged!(o),
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(minHeight: 44),
                      child: Center(
                        child: Padding(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 8,
                          ),
                          child: Text(
                            optionLabel(o),
                            textAlign: TextAlign.center,
                            style: AppTextStyles.strong.copyWith(
                              color: o == selected
                                  ? AppColors.primary
                                  : AppColors.textMuted,
                              fontWeight: o == selected
                                  ? FontWeight.w600
                                  : FontWeight.w500,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// Casilla con texto; toda la fila es tocable.
class BsCheckbox extends StatelessWidget {
  final bool value;
  final String label;
  final ValueChanged<bool>? onChanged;
  final String? error;

  const BsCheckbox({
    super.key,
    required this.value,
    required this.label,
    required this.onChanged,
    this.error,
  });

  @override
  Widget build(BuildContext context) {
    final hasError = error != null && error!.isNotEmpty;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        MergeSemantics(
          child: InkWell(
            borderRadius: BorderRadius.circular(8),
            onTap: onChanged == null ? null : () => onChanged!(!value),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 48),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Checkbox(
                    value: value,
                    onChanged: onChanged == null
                        ? null
                        : (v) => onChanged!(v ?? false),
                    activeColor: AppColors.primary,
                    side: BorderSide(
                      color: hasError ? AppColors.danger : AppColors.textMuted,
                      width: 1.5,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(4),
                    ),
                  ),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.only(top: 12, bottom: 8),
                      child: Text(
                        label,
                        style: AppTextStyles.body.copyWith(fontSize: 14),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
        if (hasError)
          Padding(
            padding: const EdgeInsets.only(left: 12),
            child: Text(
              error!,
              style: AppTextStyles.helper.copyWith(color: AppColors.danger),
            ),
          ),
      ],
    );
  }
}

/// Indicador "Paso N de M" con barras.
class BsStepIndicator extends StatelessWidget {
  final int current;
  final int total;

  const BsStepIndicator({
    super.key,
    required this.current,
    required this.total,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: 'Paso $current de $total',
      excludeSemantics: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Paso $current de $total', style: AppTextStyles.helper),
          const SizedBox(height: 8),
          Row(
            children: [
              for (var i = 1; i <= total; i++) ...[
                if (i > 1) const SizedBox(width: 4),
                Expanded(
                  child: Container(
                    height: 4,
                    decoration: BoxDecoration(
                      color: i <= current
                          ? AppColors.primary
                          : AppColors.border,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ],
      ),
    );
  }
}

/// Chip de filtro rápido (seleccionable). Área táctil mínima de 48 dp.
class BsFilterChip extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const BsFilterChip({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      selected: selected,
      label: label,
      excludeSemantics: true,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(24),
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 48),
          child: Center(
            widthFactor: 1,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
              decoration: BoxDecoration(
                color: selected ? AppColors.primary : AppColors.white,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(
                  color: selected ? AppColors.primary : AppColors.border,
                ),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  if (selected) ...[
                    const Icon(
                      Icons.check_rounded,
                      size: 16,
                      color: AppColors.white,
                    ),
                    const SizedBox(width: 4),
                  ],
                  Flexible(
                    child: Text(
                      label,
                      style: AppTextStyles.strong.copyWith(
                        color: selected ? AppColors.white : AppColors.text,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
