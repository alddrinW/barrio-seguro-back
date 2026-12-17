import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../utils/ui_feedback.dart';

enum AppNavItem { home, map, alerts, profile }

/// Barra inferior compartida: misma altura, iconos, colores y radios del UI Kit.
class AppBottomNav extends StatelessWidget {
  final AppNavItem active;
  final VoidCallback? onHomeTap;
  final VoidCallback? onMapTap;
  final VoidCallback? onAlertsTap;
  final VoidCallback? onProfileTap;

  const AppBottomNav({
    super.key,
    required this.active,
    this.onHomeTap,
    this.onMapTap,
    this.onAlertsTap,
    this.onProfileTap,
  });

  void _handleHome(BuildContext context) {
    if (onHomeTap != null) {
      onHomeTap!();
      return;
    }
    if (active != AppNavItem.home) AppNavigator.toHome(context);
  }

  void _handleMap(BuildContext context) {
    if (onMapTap != null) {
      onMapTap!();
      return;
    }
    if (active != AppNavItem.map) AppNavigator.toMap(context);
  }

  void _handleAlerts(BuildContext context) {
    if (onAlertsTap != null) {
      onAlertsTap!();
      return;
    }
    UiFeedback.showInDevelopment(context, 'Avisos');
  }

  void _handleProfile(BuildContext context) {
    if (onProfileTap != null) {
      onProfileTap!();
      return;
    }
    if (active != AppNavItem.profile) AppNavigator.toProfile(context);
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        color: AppColors.white,
        border: Border(top: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: SafeArea(
        top: false,
        // Altura mínima 64; crece si el texto del sistema es grande.
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 64),
          child: IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Expanded(
                  child: _BottomNavItem(
                    icon: active == AppNavItem.home
                        ? Icons.home_filled
                        : Icons.home_outlined,
                    label: 'Inicio',
                    selected: active == AppNavItem.home,
                    onTap: () => _handleHome(context),
                  ),
                ),
                Expanded(
                  child: _BottomNavItem(
                    icon: active == AppNavItem.map
                        ? Icons.map
                        : Icons.map_outlined,
                    label: 'Mapa',
                    selected: active == AppNavItem.map,
                    onTap: () => _handleMap(context),
                  ),
                ),
                Expanded(
                  child: _BottomNavItem(
                    icon: active == AppNavItem.alerts
                        ? Icons.notifications_rounded
                        : Icons.notifications_none_rounded,
                    label: 'Avisos',
                    selected: active == AppNavItem.alerts,
                    onTap: () => _handleAlerts(context),
                  ),
                ),
                Expanded(
                  child: _BottomNavItem(
                    icon: active == AppNavItem.profile
                        ? Icons.person
                        : Icons.person_outline_rounded,
                    label: 'Perfil',
                    selected: active == AppNavItem.profile,
                    onTap: () => _handleProfile(context),
                  ),
                ),
              ],
            ),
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
    final color = selected ? AppColors.primary : AppColors.textMuted;
    final content = Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 22, color: color),
          const SizedBox(height: 4),
          Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 12,
              fontWeight: selected ? FontWeight.w600 : FontWeight.w400,
              color: color,
              height: 1.2,
            ),
          ),
        ],
      ),
    );
    // Botón con estado "seleccionado" para lectores de pantalla.
    return Semantics(
      button: true,
      selected: selected,
      label: label,
      excludeSemantics: true,
      onTap: onTap,
      child: InkWell(onTap: onTap, child: content),
    );
  }
}
