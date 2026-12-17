import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';

/// Buscador + botón "Filtros". Sin callback el botón queda estático.
class SearchFilterBar extends StatelessWidget {
  final String hint;
  final VoidCallback? onFiltersTap;

  const SearchFilterBar({super.key, required this.hint, this.onFiltersTap});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Container(
            height: 47,
            padding: const EdgeInsets.symmetric(horizontal: 14),
            decoration: BoxDecoration(
              color: AppColors.white,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: AppColors.border),
            ),
            child: Row(
              children: [
                const Icon(
                  Icons.search,
                  size: 20,
                  color: AppColors.textSecondary,
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Text(
                    hint,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 12,
                      fontWeight: FontWeight.w400,
                      color: AppColors.textSecondary,
                      height: 1.2,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(width: 9),
        _filtersButton(),
      ],
    );
  }

  Widget _filtersButton() {
    final child = Container(
      height: 47,
      padding: const EdgeInsets.symmetric(horizontal: 14),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.primary, width: 1.5),
      ),
      child: const Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(Icons.tune, size: 18, color: AppColors.primary),
          SizedBox(width: 8),
          Text(
            'Filtros',
            style: TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 13,
              fontWeight: FontWeight.w600,
              color: AppColors.primary,
              height: 1.2,
            ),
          ),
        ],
      ),
    );
    final onFiltersTap = this.onFiltersTap;
    if (onFiltersTap == null) return child;
    return GestureDetector(
      onTap: onFiltersTap,
      behavior: HitTestBehavior.opaque,
      child: child,
    );
  }
}
