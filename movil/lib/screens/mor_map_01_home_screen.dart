import 'package:material_ui/material_ui.dart';
import '../theme/app_colors.dart';
import 'mor_map_02_map_screen.dart';

class MorMap01HomeScreen extends StatelessWidget {
  const MorMap01HomeScreen({super.key});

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
                    _buildGreeting(),
                    const SizedBox(height: 20),
                    _buildEmergencyCard(),
                    const SizedBox(height: 24),
                    _sectionTitle('Acceso rápido'),
                    const SizedBox(height: 12),
                    _buildQuickGrid(context),
                    const SizedBox(height: 16),
                    _buildQuickListCard(),
                    const SizedBox(height: 24),
                    _sectionTitle('Últimas actualizaciones'),
                    const SizedBox(height: 12),
                    _buildUpdatesCard(),
                    const SizedBox(height: 24),
                    _sectionTitle('Tu barrio'),
                    const SizedBox(height: 12),
                    _buildBarrioCard(),
                    const SizedBox(height: 24),
                    _buildPrivacyInfo(),
                  ],
                ),
              ),
            ),
            _buildBottomNav(context),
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

  Widget _buildGreeting() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Hola, Ana.',
          style: TextStyle(
            fontFamily: AppFonts.heading,
            fontSize: 28,
            fontWeight: FontWeight.w700,
            color: AppColors.text,
            height: 1.15,
          ),
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
              decoration: BoxDecoration(
                color: AppColors.successSoft,
                borderRadius: BorderRadius.circular(12),
              ),
              child: const Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.circle, size: 8, color: AppColors.success),
                  SizedBox(width: 6),
                  Text(
                    'En línea',
                    style: TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 11,
                      fontWeight: FontWeight.w500,
                      color: AppColors.success,
                      height: 1.2,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 12),
            const Text(
              'Última sync: hace 2 min',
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
    );
  }

  Widget _buildEmergencyCard() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.dangerSoft,
        borderRadius: BorderRadius.circular(14),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 32,
                height: 32,
                decoration: const BoxDecoration(
                  color: Color(0xFFF9DADA),
                  shape: BoxShape.circle,
                ),
                child: const Icon(Icons.warning_amber_rounded, size: 18, color: AppColors.danger),
              ),
              const SizedBox(width: 12),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Llamar solo en emergencia',
                      style: TextStyle(
                        fontFamily: AppFonts.heading,
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: AppColors.text,
                        height: 1.25,
                      ),
                    ),
                    SizedBox(height: 6),
                    Text(
                      'Si estás en peligro inmediato, usa el botón de emergencia o llama al 911.',
                      style: TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 12,
                        fontWeight: FontWeight.w400,
                        color: AppColors.textSecondary,
                        height: 1.45,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            height: 48,
            child: ElevatedButton(
              onPressed: () {},
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.warning,
                foregroundColor: AppColors.warningText,
                elevation: 0,
                shadowColor: Colors.transparent,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                textStyle: const TextStyle(fontFamily: AppFonts.body, fontSize: 14, fontWeight: FontWeight.w600),
              ),
              child: const Text('Registrar emergencia'),
            ),
          ),
          const SizedBox(height: 12),
          SizedBox(
            width: double.infinity,
            height: 48,
            child: OutlinedButton(
              onPressed: () {},
              style: OutlinedButton.styleFrom(
                foregroundColor: AppColors.primary,
                side: const BorderSide(color: AppColors.primary, width: 1.5),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                textStyle: const TextStyle(fontFamily: AppFonts.body, fontSize: 14, fontWeight: FontWeight.w600),
              ),
              child: const Text('Llamar al 911'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _sectionTitle(String title) {
    return Text(
      title,
      style: const TextStyle(
        fontFamily: AppFonts.heading,
        fontSize: 16,
        fontWeight: FontWeight.w700,
        color: AppColors.text,
        height: 1.2,
      ),
    );
  }

  Widget _buildQuickGrid(BuildContext context) {
    return Column(
      children: [
        Row(
          children: [
            const Expanded(child: _QuickActionCard(icon: Icons.add, iconBg: AppColors.primary, iconColor: AppColors.white, title: 'Crear alerta', subtitle: 'Reporta un incidente')),
            const SizedBox(width: 13),
            Expanded(
              child: _QuickActionCard(
                icon: Icons.map_outlined,
                iconBg: AppColors.primarySoft,
                iconColor: AppColors.primary,
                title: 'Abrir mapa',
                subtitle: 'Lugares y rutas',
                onTap: () {
                  Navigator.of(context).push(MaterialPageRoute(builder: (_) => const MorMap02MapScreen()));
                },
              ),
            ),
          ],
        ),
        const SizedBox(height: 21),
        const Row(
          children: [
            Expanded(child: _QuickActionCard(icon: Icons.star_border_rounded, iconBg: AppColors.primarySoft, iconColor: AppColors.primary, title: 'Mis zonas', subtitle: 'Guardadas')),
            SizedBox(width: 13),
            Expanded(child: _QuickActionCard(icon: Icons.notifications_none_rounded, iconBg: AppColors.primarySoft, iconColor: AppColors.primary, title: 'Avisos', subtitle: 'Actualizaciones')),
          ],
        ),
      ],
    );
  }

  Widget _buildQuickListCard() {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: const Column(
        children: [
          _QuickListItem(icon: Icons.warning_amber_rounded, title: 'Avisos abiertos', subtitle: 'Tienes 1 aviso por revisar', showDivider: true),
          _QuickListItem(icon: Icons.description_outlined, title: 'Reporte evento', subtitle: 'Incidente o novedad', showDivider: true),
          _QuickListItem(icon: Icons.shield_outlined, title: 'Solicitar vigilancia', subtitle: 'Sin respuesta', showDivider: true),
          _QuickListItem(icon: Icons.contact_phone_outlined, title: 'Contactos', subtitle: 'Directorio de emergencia', showDivider: false),
        ],
      ),
    );
  }

  Widget _buildUpdatesCard() {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: const Column(
        children: [
          _UpdateItem(
            title: 'Placa ABC-123',
            subtitle: 'En proceso · hace 5 min',
            trailing: _StatusPill(label: 'Revisar', background: AppColors.primarySoft, foreground: AppColors.primary),
            showDivider: true,
          ),
          _UpdateItem(
            title: 'Taller de uso responsable',
            subtitle: 'Comunidad · 18 mar',
            trailing: _StatusPill(label: 'Evento', background: AppColors.background, foreground: AppColors.textSecondary),
            showDivider: false,
          ),
        ],
      ),
    );
  }

  Widget _buildBarrioCard() {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: const Column(
        children: [
          _SimpleListItem(icon: Icons.apartment_outlined, title: 'Comité de barrio', subtitle: 'Ayer · 20:30', showDivider: true),
          _SimpleListItem(icon: Icons.call_outlined, title: 'Contactos oficiales', subtitle: 'UPC, ECU 911, Municipio', showDivider: true),
          _SimpleListItem(icon: Icons.assignment_outlined, title: 'Mis denuncias', subtitle: 'Ver estado y seguimiento', showDivider: false),
        ],
      ),
    );
  }

  Widget _buildPrivacyInfo() {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: AppColors.primarySoft, borderRadius: BorderRadius.circular(10)),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 24,
            height: 24,
            decoration: const BoxDecoration(color: AppColors.warningText, shape: BoxShape.circle),
            child: const Icon(Icons.info_outline, size: 14, color: AppColors.white),
          ),
          const SizedBox(width: 12),
          const Expanded(
            child: Text.rich(
              TextSpan(
                children: [
                  TextSpan(
                    text: 'Tus datos se usan para fines comunitarios.\n',
                    style: TextStyle(fontFamily: AppFonts.body, fontSize: 11, fontWeight: FontWeight.w600, color: AppColors.text, height: 1.45),
                  ),
                  TextSpan(
                    text: 'No se publican direcciones exactas. El mapa muestra zonas aproximadas para proteger la privacidad.',
                    style: TextStyle(fontFamily: AppFonts.body, fontSize: 11, fontWeight: FontWeight.w400, color: AppColors.textSecondary, height: 1.45),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomNav(BuildContext context) {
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
              const Expanded(child: _BottomNavItem(icon: Icons.home_filled, label: 'Inicio', selected: true)),
              Expanded(
                child: _BottomNavItem(
                  icon: Icons.map_outlined,
                  label: 'Mapa',
                  selected: false,
                  onTap: () {
                    Navigator.of(context).push(MaterialPageRoute(builder: (_) => const MorMap02MapScreen()));
                  },
                ),
              ),
              const Expanded(child: _BottomNavItem(icon: Icons.notifications_none_rounded, label: 'Avisos', selected: false)),
              const Expanded(child: _BottomNavItem(icon: Icons.person_outline_rounded, label: 'Perfil', selected: false)),
            ],
          ),
        ),
      ),
    );
  }
}

class _QuickActionCard extends StatelessWidget {
  final IconData icon;
  final Color iconBg;
  final Color iconColor;
  final String title;
  final String subtitle;
  final VoidCallback? onTap;
  const _QuickActionCard({required this.icon, required this.iconBg, required this.iconColor, required this.title, required this.subtitle, this.onTap});

  @override
  Widget build(BuildContext context) {
    final card = Container(
      height: 125,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(color: AppColors.white, borderRadius: BorderRadius.circular(14), border: Border.all(color: AppColors.border)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(width: 40, height: 40, decoration: BoxDecoration(color: iconBg, shape: BoxShape.circle), child: Icon(icon, size: 20, color: iconColor)),
          const Spacer(),
          Text(title, style: const TextStyle(fontFamily: AppFonts.heading, fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.text, height: 1.2)),
          const SizedBox(height: 4),
          Text(subtitle, style: const TextStyle(fontFamily: AppFonts.body, fontSize: 11, fontWeight: FontWeight.w400, color: AppColors.textSecondary, height: 1.25)),
        ],
      ),
    );
    if (onTap == null) return card;
    return GestureDetector(onTap: onTap, behavior: HitTestBehavior.opaque, child: card);
  }
}

class _QuickListItem extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final bool showDivider;
  const _QuickListItem({required this.icon, required this.title, required this.subtitle, required this.showDivider});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          child: Row(
            children: [
              Container(width: 40, height: 40, decoration: const BoxDecoration(color: AppColors.primarySoft, shape: BoxShape.circle), child: Icon(icon, size: 20, color: AppColors.primary)),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: const TextStyle(fontFamily: AppFonts.heading, fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.text, height: 1.2)),
                    const SizedBox(height: 4),
                    Text(subtitle, style: const TextStyle(fontFamily: AppFonts.body, fontSize: 11, fontWeight: FontWeight.w400, color: AppColors.textSecondary, height: 1.25)),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right, size: 20, color: AppColors.textSecondary),
            ],
          ),
        ),
        if (showDivider) const Divider(height: 1, thickness: 1, indent: 16, endIndent: 16, color: AppColors.divider),
      ],
    );
  }
}

class _UpdateItem extends StatelessWidget {
  final String title;
  final String subtitle;
  final Widget trailing;
  final bool showDivider;
  const _UpdateItem({required this.title, required this.subtitle, required this.trailing, required this.showDivider});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: const TextStyle(fontFamily: AppFonts.heading, fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.text, height: 1.2)),
                    const SizedBox(height: 4),
                    Text(subtitle, style: const TextStyle(fontFamily: AppFonts.body, fontSize: 11, fontWeight: FontWeight.w400, color: AppColors.textSecondary, height: 1.25)),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              trailing,
              const SizedBox(width: 8),
              const Padding(padding: EdgeInsets.only(top: 2), child: Icon(Icons.chevron_right, size: 20, color: AppColors.textSecondary)),
            ],
          ),
        ),
        if (showDivider) const Divider(height: 1, thickness: 1, indent: 16, endIndent: 16, color: AppColors.divider),
      ],
    );
  }
}

class _StatusPill extends StatelessWidget {
  final String label;
  final Color background;
  final Color foreground;
  const _StatusPill({required this.label, required this.background, required this.foreground});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(color: background, borderRadius: BorderRadius.circular(12)),
      child: Text(label, style: TextStyle(fontFamily: AppFonts.body, fontSize: 10, fontWeight: FontWeight.w600, color: foreground, height: 1.2)),
    );
  }
}

class _SimpleListItem extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final bool showDivider;
  const _SimpleListItem({required this.icon, required this.title, required this.subtitle, required this.showDivider});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
          child: Row(
            children: [
              Container(width: 40, height: 40, decoration: const BoxDecoration(color: AppColors.primarySoft, shape: BoxShape.circle), child: Icon(icon, size: 20, color: AppColors.primary)),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: const TextStyle(fontFamily: AppFonts.heading, fontSize: 14, fontWeight: FontWeight.w700, color: AppColors.text, height: 1.2)),
                    const SizedBox(height: 4),
                    Text(subtitle, style: const TextStyle(fontFamily: AppFonts.body, fontSize: 11, fontWeight: FontWeight.w400, color: AppColors.textSecondary, height: 1.25)),
                  ],
                ),
              ),
              const Icon(Icons.chevron_right, size: 20, color: AppColors.textSecondary),
            ],
          ),
        ),
        if (showDivider) const Divider(height: 1, thickness: 1, indent: 16, endIndent: 16, color: AppColors.divider),
      ],
    );
  }
}

class _BottomNavItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool selected;
  final VoidCallback? onTap;
  const _BottomNavItem({required this.icon, required this.label, required this.selected, this.onTap});

  @override
  Widget build(BuildContext context) {
    final color = selected ? AppColors.primary : AppColors.textSecondary;
    final content = Column(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Icon(icon, size: 22, color: color),
        const SizedBox(height: 4),
        Text(label, style: TextStyle(fontFamily: AppFonts.body, fontSize: 10, fontWeight: selected ? FontWeight.w600 : FontWeight.w400, color: color, height: 1.2)),
      ],
    );
    if (onTap == null) return content;
    return GestureDetector(onTap: onTap, behavior: HitTestBehavior.opaque, child: content);
  }
}
