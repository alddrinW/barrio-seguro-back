import 'package:material_ui/material_ui.dart';

import '../theme/app_colors.dart';

enum AppNavItem { home, map }

/// Barra inferior compartida: misma altura, iconos, colores y radios del UI Kit.
class AppBottomNav extends StatelessWidget {
  final AppNavItem active;
  final VoidCallback? onHomeTap;
  final VoidCallback? onMapTap;

  const AppBottomNav({
    super.key,
    required this.active,
    this.onHomeTap,
    this.onMapTap,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        color: AppColors.white,
        border: Border(top: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: SafeArea(
        top: false,
        child: SizedBox(
          height: 64,
          child: Row(
            children: [
              Expanded(
                child: _BottomNavItem(
                  icon: active == AppNavItem.home ? Icons.home_filled : Icons.home_outlined,
                  label: 'Inicio',
                  selected: active == AppNavItem.home,
                  onTap: onHomeTap,
                ),
              ),
              Expanded(
                child: _BottomNavItem(
                  icon: active == AppNavItem.map ? Icons.map : Icons.map_outlined,
                  label: 'Mapa',
                  selected: active == AppNavItem.map,
                  onTap: onMapTap,
                ),
              ),
              const Expanded(
                child: _BottomNavItem(
                  icon: Icons.notifications_none_rounded,
                  label: 'Avisos',
                  selected: false,
                ),
              ),
              const Expanded(
                child: _BottomNavItem(
                  icon: Icons.person_outline_rounded,
                  label: 'Perfil',
                  selected: false,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _BottomNavItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool selected;
  final VoidCallback? onTap;

  const _BottomNavItem({
    required this.icon,
    required this.label,
    required this.selected,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final color = selected ? AppColors.primary : AppColors.textSecondary;
    final content = Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Icon(icon, size: 22, color: color),
        const SizedBox(height: 4),
        Text(
          label,
          style: TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 10,
            fontWeight: selected ? FontWeight.w600 : FontWeight.w400,
            color: color,
            height: 1.2,
          ),
        ),
      ],
    );
    if (onTap == null) return content;
    return GestureDetector(onTap: onTap, child: content);
  }
}
