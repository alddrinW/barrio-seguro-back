import 'package:material_ui/material_ui.dart';
import '../theme/app_colors.dart';
import 'mor_map_03_reports_map_screen.dart';
import 'mor_map_04_filters_screen.dart';
import 'mor_map_06_place_detail_screen.dart';
import 'mor_map_07_place_detail_screen.dart';
import 'mor_map_08_place_detail_screen.dart';
import 'mor_map_09_place_detail_screen.dart';
import 'mor_map_10_place_detail_screen.dart';
import 'mor_map_11_place_detail_screen.dart';

class MorMap02MapScreen extends StatefulWidget {
  const MorMap02MapScreen({super.key});

  @override
  State<MorMap02MapScreen> createState() => _MorMap02MapScreenState();
}

class _MorMap02MapScreenState extends State<MorMap02MapScreen> {
  int _selectedTab = 0;
  final Set<int> _selectedChips = {0, 1};

  static const List<String> _chips = [
    'Puntos seguros',
    'Áreas verdes',
    'Comercios',
    'Servicios',
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            _buildHeader(),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildTitle(),
                    const SizedBox(height: 16),
                    _buildTabs(),
                    const SizedBox(height: 12),
                    _buildSearchRow(),
                    const SizedBox(height: 12),
                    _buildChips(),
                    const SizedBox(height: 12),
                    _buildMap(),
                    const SizedBox(height: 12),
                    _buildListHeader(),
                    const SizedBox(height: 12),
                    _buildPlacesList(),
                  ],
                ),
              ),
            ),
            _buildBottomNav(),
          ],
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Container(
      height: 56,
      padding: const EdgeInsets.symmetric(horizontal: 16),
      decoration: const BoxDecoration(
        color: AppColors.white,
        border: Border(bottom: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: Row(
        children: [
          Image.asset(
            'assets/images/logo_barrio_seguro.png',
            width: 32,
            height: 32,
            fit: BoxFit.contain,
          ),
          const SizedBox(width: 12),
          const Column(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'BARRIO SEGURO',
                style: TextStyle(
                  fontFamily: AppFonts.heading,
                  fontSize: 14,
                  fontWeight: FontWeight.w700,
                  color: AppColors.text,
                  height: 1.2,
                  letterSpacing: 0.2,
                ),
              ),
              SizedBox(height: 2),
              Text(
                'Jipiro, Loja',
                style: TextStyle(
                  fontFamily: AppFonts.body,
                  fontSize: 11,
                  fontWeight: FontWeight.w400,
                  color: AppColors.textSecondary,
                  height: 1.2,
                ),
              ),
            ],
          ),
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

  Widget _buildTabs() {
    return Container(
      height: 48,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: AppColors.primarySoft,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Expanded(child: _tabItem('Lugares públicos', 0)),
          Expanded(child: _tabItem('Reportes de incidentes', 1)),
        ],
      ),
    );
  }

  Widget _tabItem(String label, int index) {
    final selected = _selectedTab == index;
    return GestureDetector(
      onTap: () {
        if (index == 1) {
          Navigator.of(context).push(MaterialPageRoute(builder: (_) => const MorMap03ReportsMapScreen()));
          return;
        }
        setState(() => _selectedTab = index);
      },
      child: Container(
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
      ),
    );
  }

  Widget _buildSearchRow() {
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
            child: const Row(
              children: [
                Icon(Icons.search, size: 20, color: AppColors.textSecondary),
                SizedBox(width: 10),
                Expanded(
                  child: Text(
                    'Buscar por lugar o dirección',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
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
        GestureDetector(
          onTap: () {
            Navigator.of(context).push(MaterialPageRoute(builder: (_) => const MorMap04FiltersScreen()));
          },
          behavior: HitTestBehavior.opaque,
          child: Container(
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
          ),
        ),
      ],
    );
  }

  Widget _buildChips() {
    return Wrap(
      spacing: 9,
      runSpacing: 9,
      children: List.generate(_chips.length, (i) {
        final selected = _selectedChips.contains(i);
        return GestureDetector(
          onTap: () {
            setState(() {
              if (selected) {
                _selectedChips.remove(i);
              } else {
                _selectedChips.add(i);
              }
            });
          },
          child: Container(
            height: 43,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            decoration: BoxDecoration(
              color: selected ? AppColors.primarySoft : AppColors.white,
              borderRadius: BorderRadius.circular(22),
              border: Border.all(
                color: selected ? AppColors.primary : AppColors.border,
                width: selected ? 1.5 : 1,
              ),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  _chips[i],
                  style: TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 12,
                    fontWeight: selected ? FontWeight.w600 : FontWeight.w400,
                    color: selected ? AppColors.primary : AppColors.text,
                    height: 1.2,
                  ),
                ),
              ],
            ),
          ),
        );
      }),
    );
  }

  Widget _buildMap() {
    return Container(
      height: 240,
      width: double.infinity,
      decoration: BoxDecoration(
        color: AppColors.mapSurface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(14),
        child: Stack(
          children: [
            // map grid/background
            Positioned.fill(
              child: CustomPaint(painter: _MapGridPainter()),
            ),
            // soft green area
            Positioned(
              left: 110,
              top: 80,
              child: Container(
                width: 120,
                height: 80,
                decoration: BoxDecoration(
                  color: AppColors.mapGreen,
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
            ),
            // blue edge strip (right)
            Positioned(
              right: 0,
              top: 0,
              bottom: 0,
              child: Container(width: 14, color: AppColors.mapBlue),
            ),
            // label
            Positioned(
              left: 8,
              top: 8,
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                decoration: BoxDecoration(
                  color: AppColors.white,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: const Text(
                  'Mapa de Jipiro',
                  style: TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 11,
                    fontWeight: FontWeight.w500,
                    color: AppColors.textSecondary,
                    height: 1.2,
                  ),
                ),
              ),
            ),
            // markers
            const Positioned(left: 61, top: 41, child: _MapMarker(label: 'S')),
            const Positioned(left: 251, top: 41, child: _MapMarker(label: 'C')),
            const Positioned(left: 151, top: 111, child: _MapMarker(label: 'V')),
            const Positioned(left: 291, top: 141, child: _MapMarker(label: 'I')),
            const Positioned(left: 201, top: 191, child: _MapMarker(label: 'T')),
            const Positioned(left: 41, top: 201, child: _MapMarker(label: 'M')),
          ],
        ),
      ),
    );
  }

  Widget _buildListHeader() {
    return Row(
      children: const [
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
    return Container(
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        children: [
          GestureDetector(
            onTap: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const MorMap06PlaceDetailScreen()),
              );
            },
            behavior: HitTestBehavior.opaque,
            child: const _PlaceItem(
              icon: Icons.park_outlined,
              title: 'Punto de encuentro seguro',
              subtitle: 'Punto seguro · Jipiro',
              showDivider: true,
            ),
          ),
          GestureDetector(
            onTap: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const MorMap07PlaceDetailScreen()),
              );
            },
            behavior: HitTestBehavior.opaque,
            child: const _PlaceItem(
              icon: Icons.park,
              title: 'Parque Jipiro',
              subtitle: 'Área verde · Av. 8 de Diciembre',
              showDivider: true,
            ),
          ),
          GestureDetector(
            onTap: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const MorMap08PlaceDetailScreen()),
              );
            },
            behavior: HitTestBehavior.opaque,
            child: const _PlaceItem(
              icon: Icons.storefront_outlined,
              title: 'Negocios del barrio',
              subtitle: 'Comercio · Sector norte',
              showDivider: true,
            ),
          ),
          GestureDetector(
            onTap: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const MorMap09PlaceDetailScreen()),
              );
            },
            behavior: HitTestBehavior.opaque,
            child: const _PlaceItem(
              icon: Icons.route_outlined,
              title: 'Recorrido cultural',
              subtitle: 'Servicio · Ruta sugerida',
              showDivider: true,
            ),
          ),
          GestureDetector(
            onTap: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const MorMap10PlaceDetailScreen()),
              );
            },
            behavior: HitTestBehavior.opaque,
            child: const _PlaceItem(
              icon: Icons.account_balance_outlined,
              title: 'Atención municipal',
              subtitle: 'Municipio · Jipiro',
              showDivider: true,
            ),
          ),
          GestureDetector(
            onTap: () {
              Navigator.of(context).push(
                MaterialPageRoute(builder: (_) => const MorMap11PlaceDetailScreen()),
              );
            },
            behavior: HitTestBehavior.opaque,
            child: const _PlaceItem(
              icon: Icons.computer_outlined,
              title: 'Infocentro comunitario',
              subtitle: 'Servicio · Calle principal',
              showDivider: false,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomNav() {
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
            children: const [
              Expanded(child: _BottomNavItem(icon: Icons.home_outlined, label: 'Inicio', selected: false)),
              Expanded(child: _BottomNavItem(icon: Icons.map, label: 'Mapa', selected: true)),
              Expanded(child: _BottomNavItem(icon: Icons.notifications_none_rounded, label: 'Avisos', selected: false)),
              Expanded(child: _BottomNavItem(icon: Icons.person_outline_rounded, label: 'Perfil', selected: false)),
            ],
          ),
        ),
      ),
    );
  }
}

class _MapMarker extends StatelessWidget {
  final String label;
  const _MapMarker({required this.label});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 30,
      height: 30,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: AppColors.primary,
        shape: BoxShape.circle,
        border: Border.all(color: AppColors.white, width: 2),
      ),
      child: Text(
        label,
        style: const TextStyle(
          fontFamily: AppFonts.body,
          fontSize: 11,
          fontWeight: FontWeight.w700,
          color: AppColors.white,
          height: 1,
        ),
      ),
    );
  }
}

class _MapGridPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = AppColors.mapGrid
      ..style = PaintingStyle.fill;
    const cellW = 58.0;
    const cellH = 56.0;
    const gap = 16.0;
    for (double y = 8; y < size.height; y += cellH + 14) {
      for (double x = 8; x < size.width; x += cellW + gap) {
        final r = RRect.fromRectAndRadius(
          Rect.fromLTWH(x, y, cellW, cellH),
          const Radius.circular(4),
        );
        canvas.drawRRect(r, paint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _PlaceItem extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final bool showDivider;
  const _PlaceItem({required this.icon, required this.title, required this.subtitle, required this.showDivider});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: const BoxDecoration(color: AppColors.primarySoft, shape: BoxShape.circle),
                child: Icon(icon, size: 20, color: AppColors.primary),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: const TextStyle(
                        fontFamily: AppFonts.heading,
                        fontSize: 14,
                        fontWeight: FontWeight.w700,
                        color: AppColors.text,
                        height: 1.2,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      subtitle,
                      style: const TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 11,
                        fontWeight: FontWeight.w400,
                        color: AppColors.textSecondary,
                        height: 1.25,
                      ),
                    ),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right, size: 20, color: AppColors.textSecondary),
            ],
          ),
        ),
        if (showDivider)
          const Divider(height: 1, thickness: 1, indent: 16, endIndent: 16, color: AppColors.divider),
      ],
    );
  }
}

class _BottomNavItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool selected;
  const _BottomNavItem({required this.icon, required this.label, required this.selected});

  @override
  Widget build(BuildContext context) {
    final color = selected ? AppColors.primary : AppColors.textSecondary;
    return Column(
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
  }
}
