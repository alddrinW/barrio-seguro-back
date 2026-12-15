import 'package:material_ui/material_ui.dart';
import '../theme/app_colors.dart';

class MorMap05IncidentFiltersScreen extends StatefulWidget {
  const MorMap05IncidentFiltersScreen({super.key});

  @override
  State<MorMap05IncidentFiltersScreen> createState() => _MorMap05IncidentFiltersScreenState();
}

class _MorMap05IncidentFiltersScreenState extends State<MorMap05IncidentFiltersScreen> {
  final Set<int> _selectedTypes = {0, 1};
  int _selectedDate = 1; // 0 Hoy, 1 Últimos 7 días, 2 Últimos 30 días, 3 Personalizado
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
    'Últimos 7 días',
    'Últimos 30 días',
    'Personalizado',
  ];

  static const List<String> _statusOptions = [
    'Abierto',
    'En proceso',
    'Resuelto',
    'Verificado',
    'Cerrado',
  ];

  void _clear() {
    setState(() {
      _selectedTypes.clear();
      _selectedDate = 1;
      _selectedStatuses.clear();
    });
  }

  int get _resultCount => 8;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: Stack(
        children: [
          _buildMapBackground(),
          Positioned.fill(
            child: GestureDetector(
              onTap: () => Navigator.of(context).pop(),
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
          _buildHeader(),
          Expanded(
            child: SingleChildScrollView(
              physics: const NeverScrollableScrollPhysics(),
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Mapa de Jipiro',
                    style: TextStyle(
                      fontFamily: AppFonts.heading,
                      fontSize: 28,
                      fontWeight: FontWeight.w700,
                      color: AppColors.text,
                      height: 1.15,
                    ),
                  ),
                  const SizedBox(height: 16),
                  _buildTabs(),
                  const SizedBox(height: 12),
                  _buildSearchRow(),
                  const SizedBox(height: 12),
                  _buildBackgroundChips(),
                  const SizedBox(height: 12),
                  _buildMapBlock(),
                  const SizedBox(height: 12),
                  const Text(
                    '8 reportes',
                    style: TextStyle(
                      fontFamily: AppFonts.heading,
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: AppColors.text,
                      height: 1.2,
                    ),
                  ),
                ],
              ),
            ),
          ),
          _buildBottomNav(),
        ],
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
          Image.asset('assets/images/logo_barrio_seguro.png', width: 32, height: 32, fit: BoxFit.contain),
          const SizedBox(width: 12),
          const Column(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('BARRIO SEGURO', style: TextStyle(fontFamily: AppFonts.heading, fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.text, height: 1.2, letterSpacing: 0.2)),
              SizedBox(height: 2),
              Text('Jipiro, Loja', style: TextStyle(fontFamily: AppFonts.body, fontSize: 11, fontWeight: FontWeight.w400, color: AppColors.textSecondary, height: 1.2)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildTabs() {
    return Container(
      height: 48,
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(color: AppColors.primarySoft, borderRadius: BorderRadius.circular(12)),
      child: Row(
        children: const [
          Expanded(
            child: SizedBox(
              height: 40,
              child: Center(child: Text('Lugares públicos', style: TextStyle(fontFamily: AppFonts.body, fontSize: 12, fontWeight: FontWeight.w400, color: AppColors.textSecondary, height: 1.2))),
            ),
          ),
          Expanded(
            child: _ActiveTab(label: 'Reportes de incidentes'),
          ),
        ],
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
            decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(10), border: Border.all(color: AppColors.border)),
            child: const Row(children: [
              Icon(Icons.search, size: 20, color: AppColors.textSecondary),
              SizedBox(width: 10),
              Expanded(child: Text('Buscar por lugar o incidente', maxLines: 1, overflow: TextOverflow.ellipsis, style: TextStyle(fontFamily: AppFonts.body, fontSize: 12, fontWeight: FontWeight.w400, color: AppColors.textSecondary, height: 1.2))),
            ]),
          ),
        ),
        const SizedBox(width: 9),
        Container(
          height: 47,
          padding: const EdgeInsets.symmetric(horizontal: 14),
          decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(10), border: Border.all(color: AppColors.primary, width: 1.5)),
          child: const Row(mainAxisSize: MainAxisSize.min, children: [
            Icon(Icons.tune, size: 18, color: AppColors.primary),
            SizedBox(width: 8),
            Text('Filtros', style: TextStyle(fontFamily: AppFonts.body, fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.primary, height: 1.2)),
          ]),
        ),
      ],
    );
  }

  Widget _buildBackgroundChips() {
    const chips = ['Seguridad', 'Vialidad', 'Servicios'];
    return Wrap(
      spacing: 9,
      runSpacing: 9,
      children: chips.map((c) {
        return Container(
          height: 43,
          padding: const EdgeInsets.symmetric(horizontal: 16),
          decoration: BoxDecoration(
            color: AppColors.primarySoft,
            borderRadius: BorderRadius.circular(22),
            border: Border.all(color: AppColors.primary, width: 1.5),
          ),
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            Text(c, style: const TextStyle(fontFamily: AppFonts.body, fontSize: 12, fontWeight: FontWeight.w600, color: AppColors.primary, height: 1.2)),
          ]),
        );
      }).toList(),
    );
  }

  Widget _buildMapBlock() {
    return Container(
      height: 180,
      width: double.infinity,
      decoration: BoxDecoration(color: AppColors.mapSurface, borderRadius: BorderRadius.circular(14), border: Border.all(color: AppColors.border)),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(14),
        child: Stack(children: [
          Positioned.fill(child: CustomPaint(painter: _MapGridPainter())),
          Positioned(left: 110, top: 80, child: Container(width: 120, height: 80, decoration: BoxDecoration(color: AppColors.mapGreen, borderRadius: BorderRadius.circular(10)))),
          Positioned(right: 0, top: 0, bottom: 0, child: Container(width: 14, color: AppColors.mapBlue)),
          Positioned(left: 8, top: 8, child: Container(padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6), decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(6)), child: const Text('Mapa de Jipiro', style: TextStyle(fontFamily: AppFonts.body, fontSize: 11, fontWeight: FontWeight.w500, color: AppColors.textSecondary, height: 1.2)))),
          const Positioned(left: 161, top: 71, child: _IncidentMarker()),
        ]),
      ),
    );
  }

  Widget _buildBottomNav() {
    return Container(
      decoration: const BoxDecoration(color: AppColors.white, border: Border(top: BorderSide(color: AppColors.border, width: 1))),
      child: const SafeArea(top: false, child: SizedBox(height: 64, child: Row(children: [
        Expanded(child: _BottomNavItem(icon: Icons.home_outlined, label: 'Inicio', selected: false)),
        Expanded(child: _BottomNavItem(icon: Icons.map, label: 'Mapa', selected: true)),
        Expanded(child: _BottomNavItem(icon: Icons.notifications_none_rounded, label: 'Avisos', selected: false)),
        Expanded(child: _BottomNavItem(icon: Icons.person_outline_rounded, label: 'Perfil', selected: false)),
      ]))),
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
                  decoration: BoxDecoration(color: AppColors.border, borderRadius: BorderRadius.circular(2)),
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
                      const _SectionLabel('Tipo'),
                      const SizedBox(height: 12),
                      _buildChipWrap(_typeOptions, _selectedTypes, multi: true),
                      const SizedBox(height: 20),
                      const _SectionLabel('Fecha'),
                      const SizedBox(height: 12),
                      _buildDateWrap(),
                      const SizedBox(height: 20),
                      const _SectionLabel('Estado'),
                      const SizedBox(height: 12),
                      _buildChipWrap(_statusOptions, _selectedStatuses, multi: true),
                      const SizedBox(height: 20),
                      const _SectionLabel('Barrio/sector'),
                      const SizedBox(height: 12),
                      Container(
                        height: 48,
                        padding: const EdgeInsets.symmetric(horizontal: 14),
                        decoration: BoxDecoration(
                          color: AppColors.white,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: const Row(
                          children: [
                            Expanded(
                              child: Text(
                                'Jipiro',
                                style: TextStyle(
                                  fontFamily: AppFonts.body,
                                  fontSize: 13,
                                  fontWeight: FontWeight.w400,
                                  color: AppColors.text,
                                  height: 1.2,
                                ),
                              ),
                            ),
                            Icon(Icons.keyboard_arrow_down_rounded, size: 20, color: AppColors.textSecondary),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24),
                    ],
                  ),
                ),
              ),
              SizedBox(
                width: double.infinity,
                height: 48,
                child: ElevatedButton(
                  onPressed: () => Navigator.of(context).pop(),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    foregroundColor: AppColors.white,
                    elevation: 0,
                    shadowColor: Colors.transparent,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                    textStyle: const TextStyle(fontFamily: AppFonts.body, fontSize: 14, fontWeight: FontWeight.w600),
                  ),
                  child: Text('Ver $_resultCount resultados'),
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
                    textStyle: const TextStyle(fontFamily: AppFonts.body, fontSize: 13, fontWeight: FontWeight.w500),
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

  Widget _buildChipWrap(List<String> options, Set<int> selectedSet, {required bool multi}) {
    return Wrap(
      spacing: 9,
      runSpacing: 9,
      children: List.generate(options.length, (i) {
        final selected = selectedSet.contains(i);
        return GestureDetector(
          onTap: () {
            setState(() {
              if (multi) {
                if (selected) {
                  selectedSet.remove(i);
                } else {
                  selectedSet.add(i);
                }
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
                  options[i],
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

  Widget _buildDateWrap() {
    return Wrap(
      spacing: 9,
      runSpacing: 9,
      children: List.generate(_dateOptions.length, (i) {
        final selected = _selectedDate == i;
        return GestureDetector(
          onTap: () => setState(() => _selectedDate = i),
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
                  _dateOptions[i],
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
}

class _SectionLabel extends StatelessWidget {
  final String text;
  const _SectionLabel(this.text);

  @override
  Widget build(BuildContext context) {
    return Text(
      text,
      style: const TextStyle(
        fontFamily: AppFonts.heading,
        fontSize: 14,
        fontWeight: FontWeight.w700,
        color: AppColors.text,
        height: 1.2,
      ),
    );
  }
}

class _ActiveTab extends StatelessWidget {
  final String label;
  const _ActiveTab({required this.label});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 40,
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(9)),
      alignment: Alignment.center,
      child: Text(
        label,
        textAlign: TextAlign.center,
        style: const TextStyle(
          fontFamily: AppFonts.body,
          fontSize: 12,
          fontWeight: FontWeight.w600,
          color: AppColors.text,
          height: 1.2,
        ),
      ),
    );
  }
}

class _IncidentMarker extends StatelessWidget {
  const _IncidentMarker();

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
      child: const Text(
        '!',
        style: TextStyle(
          fontFamily: AppFonts.body,
          fontSize: 14,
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
    final paint = Paint()..color = AppColors.mapGrid..style = PaintingStyle.fill;
    const cellW = 58.0;
    const cellH = 56.0;
    const gap = 16.0;
    for (double y = 8; y < size.height; y += cellH + 14) {
      for (double x = 8; x < size.width; x += cellW + gap) {
        final r = RRect.fromRectAndRadius(Rect.fromLTWH(x, y, cellW, cellH), const Radius.circular(4));
        canvas.drawRRect(r, paint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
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
        Text(label, style: TextStyle(fontFamily: AppFonts.body, fontSize: 10, fontWeight: selected ? FontWeight.w600 : FontWeight.w400, color: color, height: 1.2)),
      ],
    );
  }
}
