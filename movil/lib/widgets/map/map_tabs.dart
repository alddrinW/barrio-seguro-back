import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';

enum MapTab { places, incidents }

/// PestaÃ±as "Lugares pÃºblicos" / "Reportes de incidentes".
/// Sin [onChanged] se renderizan estÃ¡ticas (fondo de las hojas de filtros).
class MapTabs extends StatelessWidget {
  final MapTab active;
  final ValueChanged<MapTab>? onChanged;

  const MapTabs({super.key, required this.active, this.onChanged});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 48,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: AppColors.primarySoft,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Expanded(child: _tab('Lugares pÃºblicos', MapTab.places)),
          Expanded(child: _tab('Reportes de incidentes', MapTab.incidents)),
        ],
      ),
    );
  }

  Widget _tab(String label, MapTab tab) {
    final selected = active == tab;
    final child = Container(
      height: 40,
      decoration: BoxDecoration(
        color: selected ? AppColors.white : Colors.transparent,
        borderRadius: BorderRadius.circular(9),
      ),
      alignment: Alignment.center,
      child: Text(
        label,
        textAlign: TextAlign.center,
        style: TextStyle(
          fontFamily: AppFonts.body,
          fontSize: 12,
          fontWeight: selected ? FontWeight.w600 : FontWeight.w400,
          color: selected ? AppColors.text : AppColors.textSecondary,
          height: 1.2,
        ),
      ),
    );
    final onChanged = this.onChanged;
    if (onChanged == null) return child;
    return GestureDetector(onTap: () => onChanged(tab), child: child);
  }
}
