import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/map/category_chips.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/map/jipiro_map.dart';
import '../../widgets/map/map_tabs.dart';
import '../../widgets/map/search_filter_bar.dart';

class IncidentFiltersScreen extends StatefulWidget {
  const IncidentFiltersScreen({super.key});

  @override
  State<IncidentFiltersScreen> createState() => _IncidentFiltersScreenState();
}

class _IncidentFiltersScreenState extends State<IncidentFiltersScreen> {
  final Set<int> _selectedTypes = {0, 1};
  int _selectedDate = 1; // 0 Hoy, 1 ÃƒÆ’Ã…Â¡ltimos 7 dÃƒÆ’Ã‚Â­as, 2 ÃƒÆ’Ã…Â¡ltimos 30 dÃƒÆ’Ã‚Â­as, 3 Personalizado
  final Set<int> _selectedStatuses = {0, 1};

  static const List<String> _typeOptions = [
    'Seguridad',
    'Vialidad',
    'Servicios',
    'Comercio',
    'Comunitario',
    'Otros',
  ];

  static const List<String> _dateOptions = [
    'Hoy',
    'ÃƒÆ’Ã…Â¡ltimos 7 dÃƒÆ’Ã‚Â­as',
    'ÃƒÆ’Ã…Â¡ltimos 30 dÃƒÆ’Ã‚Â­as',
    'Personalizado',
  ];

  static const List<String> _statusOptions = [
    'Abierto',
    'En proceso',
    'Resuelto',
    'Verificado',
    'Cerrado',
  ];

  static const List<String> _backgroundChips = ['Seguridad', 'Vialidad', 'Servicios'];
  static const Set<int> _selectedBackgroundChips = {0, 1, 2};

  static const List<JipiroMarker> _markers = [
    JipiroMarker.incident(left: 161, top: 71),
  ];

  void _clear() {
    setState(() {
      _selectedTypes.clear();
      _selectedDate = 1;
      _selectedStatuses.clear();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: Stack(
        children: [
          _buildMapBackground(),
          Positioned.fill(
            child: GestureDetector(
              onTap: () => AppNavigator.back(context),
              child: Container(color: const Color(0x7314213D)),
            ),
          ),
          Align(
            alignment: Alignment.bottomCenter,
            child: _buildSheet(context),
          ),
        ],
      ),
    );
  }

  Widget _buildMapBackground() {
    return SafeArea(
      bottom: false,
      child: Column(
        children: [
          const AppHeader(),
          Expanded(
            child: SingleChildScrollView(
              physics: const NeverScrollableScrollPhysics(),
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildTitle(),
                  const SizedBox(height: 16),
                  const MapTabs(active: MapTab.incidents),
                  const SizedBox(height: 12),
                  const SearchFilterBar(hint: 'Buscar por lugar o incidente'),
                  const SizedBox(height: 12),
                  const FilterChips(
                    labels: _backgroundChips,
                    selected: _selectedBackgroundChips,
                  ),
                  const SizedBox(height: 12),
                  const JipiroMap(markers: _markers),
                  const SizedBox(height: 12),
                  const SectionTitle('8 reportes'),
                ],
              ),
            ),
          ),
          const AppBottomNav(active: AppNavItem.map),
        ],
      ),
    );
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

  Widget _buildSheet(BuildContext context) {
    return Container(
      width: double.infinity,
      constraints: const BoxConstraints(maxHeight: 620),
      decoration: const BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: AppColors.border,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  const Expanded(
                    child: Text(
                      'Filtros de incidentes',
                      style: TextStyle(
                        fontFamily: AppFonts.heading,
                        fontSize: 20,
                        fontWeight: FontWeight.w700,
                        color: AppColors.text,
                        height: 1.2,
                      ),
                    ),
                  ),
                  GestureDetector(
                    onTap: _clear,
                    behavior: HitTestBehavior.opaque,
                    child: const Padding(
                      padding: EdgeInsets.symmetric(vertical: 4, horizontal: 4),
                      child: Text(
                        'Limpiar',
                        style: TextStyle(
                          fontFamily: AppFonts.body,
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: AppColors.primary,
                          height: 1.2,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 20),
              Flexible(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const FilterSectionLabel('Tipo'),
                      const SizedBox(height: 12),
                      FilterChips(
                        labels: _typeOptions,
                        selected: _selectedTypes,
                        onChanged: (i) => _toggle(_selectedTypes, i),
                      ),
                      const SizedBox(height: 20),
                      const FilterSectionLabel('Fecha'),
                      const SizedBox(height: 12),
                      FilterChips(
                        labels: _dateOptions,
                        selected: {_selectedDate},
                        onChanged: (i) => setState(() => _selectedDate = i),
                      ),
                      const SizedBox(height: 20),
                      const FilterSectionLabel('Estado'),
                      const SizedBox(height: 12),
                      FilterChips(
                        labels: _statusOptions,
                        selected: _selectedStatuses,
                        onChanged: (i) => _toggle(_selectedStatuses, i),
                      ),
                      const SizedBox(height: 20),
                      const FilterSectionLabel('Barrio/sector'),
                      const SizedBox(height: 12),
                      _buildDropdownField('Jipiro'),
                      const SizedBox(height: 24),
                    ],
                  ),
                ),
              ),
              SizedBox(
                width: double.infinity,
                height: 48,
                child: ElevatedButton(
                  onPressed: () => AppNavigator.back(context),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: AppColors.white,
                    elevation: 0,
                    shadowColor: Colors.transparent,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    textStyle: const TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  child: const Text('Ver 8 resultados'),
                ),
              ),
              const SizedBox(height: 10),
              SizedBox(
                width: double.infinity,
                height: 20,
                child: TextButton(
                  onPressed: _clear,
                  style: TextButton.styleFrom(
                    padding: EdgeInsets.zero,
                    foregroundColor: AppColors.textSecondary,
                    textStyle: const TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  child: const Text('Limpiar filtros'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _toggle(Set<int> values, int index) {
    setState(() {
      if (values.contains(index)) {
        values.remove(index);
      } else {
        values.add(index);
      }
    });
  }

  Widget _buildDropdownField(String value) {
    return Container(
      height: 48,
      padding: const EdgeInsets.symmetric(horizontal: 14),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        children: [
          Expanded(
            child: Text(
              value,
              style: const TextStyle(
                fontFamily: AppFonts.body,
                fontSize: 13,
                fontWeight: FontWeight.w400,
                color: AppColors.text,
                height: 1.2,
              ),
            ),
          ),
          const Icon(Icons.keyboard_arrow_down_rounded, size: 20, color: AppColors.textSecondary),
        ],
      ),
    );
  }
}
