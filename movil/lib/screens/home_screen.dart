import 'package:material_ui/material_ui.dart';

import '../navigation/app_routes.dart';
import '../theme/app_colors.dart';
import '../widgets/app_bottom_nav.dart';
import '../widgets/app_header.dart';
import '../widgets/common_cards.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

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
                    _buildGreeting(),
                    const SizedBox(height: 20),
                    _buildEmergencyCard(),
                    const SizedBox(height: 24),
                    const SectionTitle('Acceso rápido'),
                    const SizedBox(height: 12),
                    _buildQuickGrid(context),
                    const SizedBox(height: 16),
                    _buildQuickListCard(),
                    const SizedBox(height: 24),
                    const SectionTitle('Últimas actualizaciones'),
                    const SizedBox(height: 12),
                    _buildUpdatesCard(),
                    const SizedBox(height: 24),
                    const SectionTitle('Tu barrio'),
                    const SizedBox(height: 12),
                    _buildBarrioCard(),
                    const SizedBox(height: 24),
                    _buildPrivacyInfo(),
                  ],
                ),
              ),
            ),
            AppBottomNav(
              active: AppNavItem.home,
              onMapTap: () => AppNavigator.toMap(context),
            ),
          ],
        ),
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
          const OutlinedActionButton(label: 'Llamar al 911'),
        ],
      ),
    );
  }

  Widget _buildQuickGrid(BuildContext context) {
    return Column(
      children: [
        Row(
          children: [
            const Expanded(
              child: _QuickActionCard(
                icon: Icons.add,
                iconBg: AppColors.primary,
                iconColor: AppColors.white,
                title: 'Crear alerta',
                subtitle: 'Reporta un incidente',
              ),
            ),
            const SizedBox(width: 13),
            Expanded(
              child: _QuickActionCard(
                icon: Icons.map_outlined,
                iconBg: AppColors.primarySoft,
                iconColor: AppColors.primary,
                title: 'Abrir mapa',
                subtitle: 'Lugares y rutas',
                onTap: () => AppNavigator.toMap(context),
              ),
            ),
          ],
        ),
        const SizedBox(height: 21),
        const Row(
          children: [
            Expanded(
              child: _QuickActionCard(
                icon: Icons.star_border_rounded,
                iconBg: AppColors.primarySoft,
                iconColor: AppColors.primary,
                title: 'Mis zonas',
                subtitle: 'Guardadas',
              ),
            ),
            SizedBox(width: 13),
            Expanded(
              child: _QuickActionCard(
                icon: Icons.notifications_none_rounded,
                iconBg: AppColors.primarySoft,
                iconColor: AppColors.primary,
                title: 'Avisos',
                subtitle: 'Actualizaciones',
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildQuickListCard() {
    return SurfaceCard(
      child: Column(
        children: const [
          IconListTile(
            icon: Icons.warning_amber_rounded,
            title: 'Avisos abiertos',
            subtitle: 'Tienes 1 aviso por revisar',
            showDivider: true,
          ),
          IconListTile(
            icon: Icons.description_outlined,
            title: 'Reporte evento',
            subtitle: 'Incidente o novedad',
            showDivider: true,
          ),
          IconListTile(
            icon: Icons.shield_outlined,
            title: 'Solicitar vigilancia',
            subtitle: 'Sin respuesta',
            showDivider: true,
          ),
          IconListTile(
            icon: Icons.contact_phone_outlined,
            title: 'Contactos',
            subtitle: 'Directorio de emergencia',
            showDivider: false,
          ),
        ],
      ),
    );
  }

  Widget _buildUpdatesCard() {
    return SurfaceCard(
      child: const Column(
        children: [
          _UpdateItem(
            title: 'Placa ABC-123',
            subtitle: 'En proceso · hace 5 min',
            trailing: StatusPill(
              label: 'Revisar',
              background: AppColors.primarySoft,
              foreground: AppColors.primary,
            ),
            showDivider: true,
          ),
          _UpdateItem(
            title: 'Taller de uso responsable',
            subtitle: 'Comunidad · 18 mar',
            trailing: StatusPill(
              label: 'Evento',
              background: AppColors.background,
              foreground: AppColors.textSecondary,
            ),
            showDivider: false,
          ),
        ],
      ),
    );
  }

  Widget _buildBarrioCard() {
    return SurfaceCard(
      child: const Column(
        children: [
          IconListTile(
            icon: Icons.apartment_outlined,
            title: 'Comité de barrio',
            subtitle: 'Ayer · 20:30',
            showDivider: true,
          ),
          IconListTile(
            icon: Icons.call_outlined,
            title: 'Contactos oficiales',
            subtitle: 'UPC, ECU 911, Municipio',
            showDivider: true,
          ),
          IconListTile(
            icon: Icons.assignment_outlined,
            title: 'Mis denuncias',
            subtitle: 'Ver estado y seguimiento',
            showDivider: false,
          ),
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
                    style: TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      color: AppColors.text,
                      height: 1.45,
                    ),
                  ),
                  TextSpan(
                    text: 'No se publican direcciones exactas. El mapa muestra zonas aproximadas para proteger la privacidad.',
                    style: TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 11,
                      fontWeight: FontWeight.w400,
                      color: AppColors.textSecondary,
                      height: 1.45,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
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

  const _QuickActionCard({
    required this.icon,
    required this.iconBg,
    required this.iconColor,
    required this.title,
    required this.subtitle,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final card = Container(
      height: 125,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(color: iconBg, shape: BoxShape.circle),
            child: Icon(icon, size: 20, color: iconColor),
          ),
          const Spacer(),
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
    );
    if (onTap == null) return card;
    return GestureDetector(onTap: onTap, behavior: HitTestBehavior.opaque, child: card);
  }
}

class _UpdateItem extends StatelessWidget {
  final String title;
  final String subtitle;
  final Widget trailing;
  final bool showDivider;

  const _UpdateItem({
    required this.title,
    required this.subtitle,
    required this.trailing,
    required this.showDivider,
  });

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
              const SizedBox(width: 12),
              trailing,
              const SizedBox(width: 8),
              const Padding(
                padding: EdgeInsets.only(top: 2),
                child: Icon(Icons.chevron_right, size: 20, color: AppColors.textSecondary),
              ),
            ],
          ),
        ),
        if (showDivider)
          const Divider(
            height: 1,
            thickness: 1,
            indent: 16,
            endIndent: 16,
            color: AppColors.divider,
          ),
      ],
    );
  }
}
