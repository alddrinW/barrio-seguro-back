import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/map/category_chips.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/map/jipiro_map.dart';
import '../../widgets/map/map_tabs.dart';
import '../../widgets/map/search_filter_bar.dart';

class HighlightedReportScreen extends StatefulWidget {
  const HighlightedReportScreen({super.key});

  @override
  State<HighlightedReportScreen> createState() => _HighlightedReportScreenState();
}

class _HighlightedReportScreenState extends State<HighlightedReportScreen> {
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
    JipiroMarker.incident(left: 156, top: 68),
    JipiroMarker.incident(left: 240, top: 118, size: 24),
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
                    const JipiroMap(markers: _markers),
                    const SizedBox(height: 12),
                    const SectionTitle('2 reportes'),
                    const SizedBox(height: 12),
                    _buildHighlightedCard(),
                  ],
                ),
              ),
            ),
            const AppBottomNav(active: AppNavItem.map),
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

  Widget _buildHighlightedCard() {
    return SurfaceCard(
      padding: const EdgeInsets.fromLTRB(20, 20, 20, 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Center(
            child: Container(
              width: 56,
              height: 56,
              decoration: const BoxDecoration(
                color: AppColors.primarySoft,
                shape: BoxShape.circle,
              ),
              alignment: Alignment.center,
              child: const Icon(
                Icons.report_problem_outlined,
                color: AppColors.primary,
                size: 28,
              ),
            ),
          ),
          const SizedBox(height: 18),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Expanded(
                child: Text(
                  'Reporte de vialidad',
                  style: TextStyle(
                    fontFamily: AppFonts.heading,
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: AppColors.text,
                    height: 1.25,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              const StatusPill(
                label: 'En revisiÃƒÂ³n',
                background: AppColors.primarySoft,
                foreground: AppColors.primary,
              ),
            ],
          ),
          const SizedBox(height: 8),
          const Text(
            'Vialidad Ã‚Â· Zona seleccionada Ã‚Â· hace 2 h',
            style: TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 12,
              fontWeight: FontWeight.w400,
              color: AppColors.textSecondary,
              height: 1.45,
            ),
          ),
          const SizedBox(height: 6),
          const Text(
            'Se reportÃƒÂ³ un incidente en la vÃƒÂ­a del sector. Revisa el detalle para mÃƒÂ¡s informaciÃƒÂ³n.',
            style: TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 12,
              fontWeight: FontWeight.w400,
              color: AppColors.textSecondary,
              height: 1.45,
            ),
          ),
          const SizedBox(height: 16),
          OutlinedActionButton(
            label: 'Ver detalle',
            onPressed: () => UiFeedback.showInDevelopment(context, 'El detalle del reporte'),
          ),
        ],
      ),
    );
  }


}
