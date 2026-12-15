import 'package:material_ui/material_ui.dart';

import '../navigation/app_routes.dart';
import '../theme/app_colors.dart';
import '../widgets/app_bottom_nav.dart';
import '../widgets/app_header.dart';
import '../widgets/category_chips.dart';
import '../widgets/common_cards.dart';
import '../widgets/jipiro_map.dart';
import '../widgets/map_tabs.dart';
import '../widgets/search_filter_bar.dart';

class ReportsMapScreen extends StatefulWidget {
  const ReportsMapScreen({super.key});

  @override
  State<ReportsMapScreen> createState() => _ReportsMapScreenState();
}

class _ReportsMapScreenState extends State<ReportsMapScreen> {
  final Set<int> _selectedChips = {0, 1, 2};

  static const List<String> _chips = [
    'Seguridad',
    'Vialidad',
    'Servicios',
    'Comercio',
    'Comunitario',
    'Otros',
  ];

  static const List<JipiroMarker> _markers = [
    JipiroMarker.incident(left: 161, top: 71),
  ];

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
                        if (tab == MapTab.places) AppNavigator.back(context);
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
                    const JipiroMap(markers: _markers),
                    const SizedBox(height: 12),
                    const SectionTitle('8 reportes'),
                    const SizedBox(height: 12),
                    _buildReportsList(),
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

  Widget _buildReportsList() {
    return SurfaceCard(
      child: Column(
        children: [
          GestureDetector(
            onTap: () => AppNavigator.toHighlightedReport(context),
            behavior: HitTestBehavior.opaque,
            child: const ReportListTile(
              title: 'Reporte de vialidad',
              subtitle: 'Vialidad Â· Zona seleccionada Â· hace 2 h',
              statusLabel: 'En revisiÃ³n',
              statusBg: AppColors.primarySoft,
              statusFg: AppColors.primary,
              showDivider: true,
            ),
          ),
          const ReportListTile(
            title: 'Riesgo en espacio pÃºblico',
            subtitle: 'Seguridad Â· Zona norte Â· hace 3 h',
            statusLabel: 'En revisiÃ³n',
            statusBg: AppColors.primarySoft,
            statusFg: AppColors.primary,
            showDivider: true,
          ),
          const ReportListTile(
            title: 'Luminaria apagada',
            subtitle: 'Servicios Â· Parque central Â· hace 1 dÃ­a',
            statusLabel: 'Activo',
            statusBg: AppColors.warningSoft,
            statusFg: AppColors.warningText,
            showDivider: true,
          ),
          const ReportListTile(
            title: 'Ruido en espacio pÃºblico',
            subtitle: 'Comunitario Â· Sector sur Â· hace 2 dÃ­as',
            statusLabel: 'Pendiente',
            statusBg: AppColors.background,
            statusFg: AppColors.textSecondary,
            showDivider: true,
          ),
          const ReportListTile(
            title: 'Solicitud de apoyo',
            subtitle: 'Seguridad Â· Calle principal Â· hace 3 dÃ­as',
            statusLabel: 'Resuelto',
            statusBg: AppColors.successSoft,
            statusFg: AppColors.success,
            showDivider: false,
          ),
        ],
      ),
    );
  }
}
