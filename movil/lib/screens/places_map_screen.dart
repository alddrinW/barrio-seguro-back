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

class PlacesMapScreen extends StatefulWidget {
  const PlacesMapScreen({super.key});

  @override
  State<PlacesMapScreen> createState() => _PlacesMapScreenState();
}

class _PlacesMapScreenState extends State<PlacesMapScreen> {
  final Set<int> _selectedChips = {0, 1};

  static const List<String> _chips = [
    'Puntos seguros',
    'Áreas verdes',
    'Comercios',
    'Servicios',
  ];

  static const List<JipiroMarker> _markers = [
    JipiroMarker.letter(left: 61, top: 41, label: 'S'),
    JipiroMarker.letter(left: 251, top: 41, label: 'C'),
    JipiroMarker.letter(left: 151, top: 111, label: 'V'),
    JipiroMarker.letter(left: 291, top: 141, label: 'I'),
    JipiroMarker.letter(left: 201, top: 191, label: 'T'),
    JipiroMarker.letter(left: 41, top: 201, label: 'M'),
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
                      active: MapTab.places,
                      onChanged: (tab) {
                        if (tab == MapTab.incidents) AppNavigator.toReports(context);
                      },
                    ),
                    const SizedBox(height: 12),
                    SearchFilterBar(
                      hint: 'Buscar por lugar o dirección',
                      onFiltersTap: () => AppNavigator.toPlaceFilters(context),
                    ),
                    const SizedBox(height: 12),
                    FilterChips(
                      labels: _chips,
                      selected: _selectedChips,
                      onChanged: _toggleChip,
                    ),
                    const SizedBox(height: 12),
                    const JipiroMap(height: 240, markers: _markers),
                    const SizedBox(height: 12),
                    _buildListHeader(),
                    const SizedBox(height: 12),
                    _buildPlacesList(),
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

  Widget _buildListHeader() {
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
            context: context,
            icon: Icons.park_outlined,
            title: 'Punto de encuentro seguro',
            subtitle: 'Punto seguro · Jipiro',
            placeId: 'map-06',
            showDivider: true,
          ),
          _placeItem(
            context: context,
            icon: Icons.park,
            title: 'Parque Jipiro',
            subtitle: 'Área verde · Av. 8 de Diciembre',
            placeId: 'map-07',
            showDivider: true,
          ),
          _placeItem(
            context: context,
            icon: Icons.storefront_outlined,
            title: 'Negocios del barrio',
            subtitle: 'Comercio · Sector norte',
            placeId: 'map-08',
            showDivider: true,
          ),
          _placeItem(
            context: context,
            icon: Icons.route_outlined,
            title: 'Recorrido cultural',
            subtitle: 'Servicio · Ruta sugerida',
            placeId: 'map-09',
            showDivider: true,
          ),
          _placeItem(
            context: context,
            icon: Icons.account_balance_outlined,
            title: 'Atención municipal',
            subtitle: 'Municipio · Jipiro',
            placeId: 'map-10',
            showDivider: true,
          ),
          _placeItem(
            context: context,
            icon: Icons.computer_outlined,
            title: 'Infocentro comunitario',
            subtitle: 'Servicio · Calle principal',
            placeId: 'map-11',
            showDivider: false,
          ),
        ],
      ),
    );
  }

  Widget _placeItem({
    required BuildContext context,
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
}
