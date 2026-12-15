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

class PlacesMapScreen extends StatefulWidget {
  final MapTab initialTab;

  const PlacesMapScreen({super.key, this.initialTab = MapTab.places});

  @override
  State<PlacesMapScreen> createState() => _PlacesMapScreenState();
}

class _PlacesMapScreenState extends State<PlacesMapScreen> {
  late MapTab _activeTab;
  final Set<int> _selectedPlaceChips = {0, 1};
  final Set<int> _selectedIncidentChips = {0, 1, 2};

  static const List<String> _placeChips = [
    'Puntos seguros',
    'Ãreas verdes',
    'Comercios',
    'Servicios',
  ];

  static const List<String> _incidentChips = [
    'Seguridad',
    'Vialidad',
    'Servicios',
    'Comercio',
    'Comunitario',
    'Otros',
  ];

  static const List<JipiroMarker> _placeMarkers = [
    JipiroMarker.letter(left: 61, top: 41, label: 'S'),
    JipiroMarker.letter(left: 251, top: 41, label: 'C'),
    JipiroMarker.letter(left: 151, top: 111, label: 'V'),
    JipiroMarker.letter(left: 291, top: 141, label: 'I'),
    JipiroMarker.letter(left: 201, top: 191, label: 'T'),
    JipiroMarker.letter(left: 41, top: 201, label: 'M'),
  ];

  static const List<JipiroMarker> _incidentMarkers = [
    JipiroMarker.incident(left: 161, top: 71),
  ];

  @override
  void initState() {
    super.initState();
    _activeTab = widget.initialTab;
  }

  @override
  Widget build(BuildContext context) {
    final isPlaces = _activeTab == MapTab.places;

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
                      active: _activeTab,
                      onChanged: (tab) => setState(() => _activeTab = tab),
                    ),
                    const SizedBox(height: 12),
                    SearchFilterBar(
                      hint: isPlaces
                          ? 'Buscar por lugar o direcciÃ³n'
                          : 'Buscar por lugar o incidente',
                      onFiltersTap: () => isPlaces
                          ? AppNavigator.toPlaceFilters(context)
                          : AppNavigator.toIncidentFilters(context),
                    ),
                    const SizedBox(height: 12),
                    FilterChips(
                      labels: isPlaces ? _placeChips : _incidentChips,
                      selected: isPlaces ? _selectedPlaceChips : _selectedIncidentChips,
                      onChanged: (index) => _toggleChip(isPlaces, index),
                    ),
                    const SizedBox(height: 12),
                    JipiroMap(
                      height: isPlaces ? 240 : 180,
                      markers: isPlaces ? _placeMarkers : _incidentMarkers,
                    ),
                    const SizedBox(height: 12),
                    if (isPlaces) _buildPlacesHeader() else const SectionTitle('8 reportes'),
                    const SizedBox(height: 12),
                    if (isPlaces) _buildPlacesList() else _buildReportsList(),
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

  void _toggleChip(bool isPlaces, int index) {
    setState(() {
      final selected = isPlaces ? _selectedPlaceChips : _selectedIncidentChips;
      if (selected.contains(index)) {
        selected.remove(index);
      } else {
        selected.add(index);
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

  Widget _buildPlacesHeader() {
    return const Row(
      children: [
        Expanded(
          child: Text(
            '8 lugares públicos',
            style: TextStyle(
              fontFamily: AppFonts.heading,
              fontSize: 16,
              fontWeight: FontWeight.w700,
              color: AppColors.text,
              height: 1.2,
            ),
          ),
        ),
        Text(
          'Ver todos',
          style: TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: AppColors.primary,
            height: 1.2,
          ),
        ),
      ],
    );
  }

  Widget _buildPlacesList() {
    return SurfaceCard(
      child: Column(
        children: [
          _placeItem(
            icon: Icons.park_outlined,
            title: 'Punto de encuentro seguro',
            subtitle: 'Punto seguro Â· Jipiro',
            placeId: 'map-06',
            showDivider: true,
          ),
          _placeItem(
            icon: Icons.park,
            title: 'Parque Jipiro',
            subtitle: 'Ãrea verde Â· Av. 8 de Diciembre',
            placeId: 'map-07',
            showDivider: true,
          ),
          _placeItem(
            icon: Icons.storefront_outlined,
            title: 'Negocios del barrio',
            subtitle: 'Comercio Â· Sector norte',
            placeId: 'map-08',
            showDivider: true,
          ),
          _placeItem(
            icon: Icons.route_outlined,
            title: 'Recorrido cultural',
            subtitle: 'Servicio Â· Ruta sugerida',
            placeId: 'map-09',
            showDivider: true,
          ),
          _placeItem(
            icon: Icons.account_balance_outlined,
            title: 'AtenciÃ³n municipal',
            subtitle: 'Municipio Â· Jipiro',
            placeId: 'map-10',
            showDivider: true,
          ),
          _placeItem(
            icon: Icons.computer_outlined,
            title: 'Infocentro comunitario',
            subtitle: 'Servicio Â· Calle principal',
            placeId: 'map-11',
            showDivider: false,
          ),
        ],
      ),
    );
  }

  Widget _placeItem({
    required IconData icon,
    required String title,
    required String subtitle,
    required String placeId,
    required bool showDivider,
  }) {
    return GestureDetector(
      onTap: () => AppNavigator.toPlaceDetail(context, placeId),
      behavior: HitTestBehavior.opaque,
      child: IconListTile(
        icon: icon,
        title: title,
        subtitle: subtitle,
        showDivider: showDivider,
      ),
    );
  }

  Widget _buildReportsList() {
    return SurfaceCard(
      child: Column(
        children: [
          _reportItem(
            title: 'Reporte de vialidad',
            subtitle: 'Vialidad Â· Zona seleccionada Â· hace 2 h',
            statusLabel: 'En revisiÃ³n',
            statusBg: AppColors.primarySoft,
            statusFg: AppColors.primary,
            showDivider: true,
          ),
          _reportItem(
            title: 'Riesgo en espacio pÃºblico',
            subtitle: 'Seguridad Â· Zona norte Â· hace 3 h',
            statusLabel: 'En revisiÃ³n',
            statusBg: AppColors.primarySoft,
            statusFg: AppColors.primary,
            showDivider: true,
          ),
          _reportItem(
            title: 'Luminaria apagada',
            subtitle: 'Servicios Â· Parque central Â· hace 1 dÃ­a',
            statusLabel: 'Activo',
            statusBg: AppColors.warningSoft,
            statusFg: AppColors.warningText,
            showDivider: true,
          ),
          _reportItem(
            title: 'Ruido en espacio pÃºblico',
            subtitle: 'Comunitario Â· Sector sur Â· hace 2 dÃ­as',
            statusLabel: 'Pendiente',
            statusBg: AppColors.background,
            statusFg: AppColors.textSecondary,
            showDivider: true,
          ),
          _reportItem(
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

  Widget _reportItem({
    required String title,
    required String subtitle,
    required String statusLabel,
    required Color statusBg,
    required Color statusFg,
    required bool showDivider,
  }) {
    return GestureDetector(
      onTap: () => AppNavigator.toHighlightedReport(context),
      behavior: HitTestBehavior.opaque,
      child: ReportListTile(
        title: title,
        subtitle: subtitle,
        statusLabel: statusLabel,
        statusBg: statusBg,
        statusFg: statusFg,
        showDivider: showDivider,
      ),
    );
  }
}
