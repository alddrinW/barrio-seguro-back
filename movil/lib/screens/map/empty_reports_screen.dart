import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/map/category_chips.dart';
import '../../widgets/common/empty_state_card.dart';
import '../../widgets/map/jipiro_map.dart';
import '../../widgets/map/map_tabs.dart';
import '../../widgets/map/search_filter_bar.dart';

class EmptyReportsScreen extends StatefulWidget {
  const EmptyReportsScreen({super.key});

  @override
  State<EmptyReportsScreen> createState() => _EmptyReportsScreenState();
}

class _EmptyReportsScreenState extends State<EmptyReportsScreen> {
  final Set<int> _selectedChips = {0, 1, 2};

  static const List<String> _chips = [
    'Seguridad',
    'Vialidad',
    'Servicios',
    'Comercio',
    'Comunitario',
    'Otros',
  ];

  void _resetFilters() {
    setState(() {
      _selectedChips.clear();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            const AppHeader(),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildTitle(),
                    const SizedBox(height: 16),
                    MapTabs(
                      active: MapTab.incidents,
                      onChanged: (tab) {
                        if (tab == MapTab.places) AppNavigator.toHome(context);
                      },
                    ),
                    const SizedBox(height: 12),
                    SearchFilterBar(
                      hint: 'Buscar por lugar o incidente',
                      onFiltersTap: () => AppNavigator.toIncidentFilters(context),
                    ),
                    const SizedBox(height: 12),
                    FilterChips(
                      labels: _chips,
                      selected: _selectedChips,
                      onChanged: _toggleChip,
                    ),
                    const SizedBox(height: 12),
                    const JipiroMap(),
                    const SizedBox(height: 12),
                    EmptyStateCard(
                      title: 'No encontramos resultados con estos filtros',
                      message: 'Ajusta o limpia los filtros para ver reportes en esta zona.',
                      actionLabel: 'Restablecer filtros',
                      onAction: _resetFilters,
                    ),
                  ],
                ),
              ),
            ),
            AppBottomNav(
              active: AppNavItem.map,
              onHomeTap: () => AppNavigator.toHome(context),
              onMapTap: () => AppNavigator.back(context),
            ),
          ],
        ),
      ),
    );
  }

  void _toggleChip(int index) {
    setState(() {
      if (_selectedChips.contains(index)) {
        _selectedChips.remove(index);
      } else {
        _selectedChips.add(index);
      }
    });
  }

  Widget _buildTitle() {
    return const Text(
      'Mapa de Jipiro',
      style: TextStyle(
        fontFamily: AppFonts.heading,
        fontSize: 28,
        fontWeight: FontWeight.w700,
        color: AppColors.text,
        height: 1.15,
      ),
    );
  }
}
