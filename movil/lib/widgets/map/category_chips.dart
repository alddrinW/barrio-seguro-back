import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';

/// Chips de categorÃ­a/filtro. Sin [onChanged] se renderizan estÃ¡ticos.
class FilterChips extends StatelessWidget {
  final List<String> labels;
  final Set<int> selected;
  final ValueChanged<int>? onChanged;

  const FilterChips({
    super.key,
    required this.labels,
    required this.selected,
    this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 9,
      runSpacing: 9,
      children: List.generate(labels.length, (i) {
        final isSelected = selected.contains(i);
        final child = Container(
          height: 43,
          padding: const EdgeInsets.symmetric(horizontal: 16),
          decoration: BoxDecoration(
            color: isSelected ? AppColors.primarySoft : AppColors.white,
            borderRadius: BorderRadius.circular(22),
            border: Border.all(
              color: isSelected ? AppColors.primary : AppColors.border,
              width: isSelected ? 1.5 : 1,
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                labels[i],
                style: TextStyle(
                  fontFamily: AppFonts.body,
                  fontSize: 12,
                  fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
                  color: isSelected ? AppColors.primary : AppColors.text,
                  height: 1.2,
                ),
              ),
            ],
          ),
        );
        final onChanged = this.onChanged;
        if (onChanged == null) return child;
        return GestureDetector(onTap: () => onChanged(i), child: child);
      }),
    );
  }
}
