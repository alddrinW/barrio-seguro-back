import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/common/common_cards.dart';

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
                padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildGreeting(),
                    const SizedBox(height: 24),
                    _buildEmergencyCard(context),
                    const SizedBox(height: 28),
                    const SectionTitle('Acceso rápido'),
                    const SizedBox(height: 16),
                    _buildQuickGrid(context),
                    const SizedBox(height: 28),
                    _buildAvisosSection(context),
                    const SizedBox(height: 28),
                    _buildComunidadSection(context),
                    const SizedBox(height: 28),
                    _buildConfianzaSection(context),
                    const SizedBox(height: 28),
                    _buildSeguridadSection(context),
                  ],
                ),
              ),
            ),
            const AppBottomNav(active: AppNavItem.home),
          ],
        ),
      ),
    );
  }

  Widget _buildGreeting() {
    return const Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Hola, Ana.',
          style: TextStyle(
            fontFamily: AppFonts.heading,
            fontSize: 28,
            fontWeight: FontWeight.w700,
            color: AppColors.text,
            height: 1.15,
          ),
        ),
        SizedBox(height: 6),
        Text(
          'Tu barrio en un solo lugar',
          style: TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 14,
            fontWeight: FontWeight.w400,
            color: AppColors.textSecondary,
            height: 1.4,
          ),
        ),
      ],
    );
  }

  Widget _buildEmergencyCard(BuildContext context) {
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
                child: const Icon(
                  Icons.warning_amber_rounded,
                  size: 18,
                  color: AppColors.danger,
                ),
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
              onPressed: () =>
                  UiFeedback.showInDevelopment(context, 'Registrar emergencia'),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.warning,
                foregroundColor: AppColors.warningText,
                elevation: 0,
                shadowColor: Colors.transparent,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(10),
                ),
                textStyle: const TextStyle(
                  fontFamily: AppFonts.body,
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                ),
              ),
              child: const Text('Registrar emergencia'),
            ),
          ),
          const SizedBox(height: 12),
          OutlinedActionButton(
            label: 'Llamar al 911',
            onPressed: () => AppNavigator.toEcu911(context),
          ),
        ],
      ),
    );
  }

  Widget _buildQuickGrid(BuildContext context) {
    return Column(
      children: [
        Row(
          children: [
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
            const SizedBox(width: 12),
            Expanded(
              child: _QuickActionCard(
                icon: Icons.campaign_outlined,
                iconBg: AppColors.warningSoft,
                iconColor: AppColors.warning,
                title: 'Crear alerta',
                subtitle: 'Avisar al barrio',
                onTap: () => AppNavigator.toNewReport(context),
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: _QuickActionCard(
                icon: Icons.shield_outlined,
                iconBg: AppColors.successSoft,
                iconColor: AppColors.success,
                title: 'Mis zonas',
                subtitle: '3 zonas seguras',
                onTap: () => UiFeedback.showInDevelopment(context, 'Mis zonas'),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: ValueListenableBuilder(
                valueListenable: AppScope.of(context).reportes.counters,
                builder: (context, counters, _) => _QuickActionCard(
                  icon: Icons.notifications_none_rounded,
                  iconBg: AppColors.primarySoft,
                  iconColor: AppColors.primary,
                  title: 'Avisos',
                  subtitle: '${counters.unread} sin leer',
                  onTap: () => AppNavigator.toAlerts(context),
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }

  Widget _buildAvisosSection(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SectionTitle('Avisos y necesidades'),
        const SizedBox(height: 12),
        GestureDetector(
          onTap: () => AppNavigator.toMyReports(context),
          behavior: HitTestBehavior.opaque,
          child: ValueListenableBuilder(
            valueListenable: AppScope.of(context).reportes.counters,
            builder: (context, counters, _) => _NeedCard(
              icon: Icons.description_outlined,
              iconBg: AppColors.primarySoft,
              iconColor: AppColors.primary,
              title: 'Avisos abiertos',
              subtitle: '${counters.openReports} pendientes',
              trailing: const StatusPill(
                label: 'Urgente',
                background: AppColors.warningSoft,
                foreground: AppColors.warningText,
              ),
            ),
          ),
        ),
        const SizedBox(height: 10),
        GestureDetector(
          onTap: () => AppNavigator.toCommunityEvents(context),
          behavior: HitTestBehavior.opaque,
          child: const _NeedCard(
            icon: Icons.calendar_today_outlined,
            iconBg: AppColors.successSoft,
            iconColor: AppColors.success,
            title: 'Reporte de evento',
            subtitle: 'Esta semana',
            trailing: StatusPill(
              label: 'Nuevo',
              background: AppColors.primarySoft,
              foreground: AppColors.primary,
            ),
          ),
        ),
        const SizedBox(height: 10),
        GestureDetector(
          onTap: () => AppNavigator.toMyAbsences(context),
          behavior: HitTestBehavior.opaque,
          child: const _NeedCard(
            icon: Icons.videocam_outlined,
            iconBg: AppColors.primarySoft,
            iconColor: AppColors.primary,
            title: 'Solicitar vigilancia',
            subtitle: 'Cámaras y rondas',
          ),
        ),
        const SizedBox(height: 10),
        GestureDetector(
          onTap: () => AppNavigator.toOfficialContacts(context),
          behavior: HitTestBehavior.opaque,
          child: const _NeedCard(
            icon: Icons.phone_outlined,
            iconBg: AppColors.warningSoft,
            iconColor: AppColors.warning,
            title: 'Contactos',
            subtitle: 'Emergencia y ayuda',
          ),
        ),
      ],
    );
  }

  Widget _buildComunidadSection(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SectionTitle('Comunidad'),
        const SizedBox(height: 12),
        SurfaceCard(
          child: Column(
            children: [
              GestureDetector(
                onTap: () => AppNavigator.toParticipaCuida(context),
                behavior: HitTestBehavior.opaque,
                child: const _CommunityRow(
                  icon: Icons.volunteer_activism_outlined,
                  label: 'Participa y cuida tu barrio',
                ),
              ),
              const _DividerLine(),
              GestureDetector(
                onTap: () => AppNavigator.toCommunityEvents(context),
                behavior: HitTestBehavior.opaque,
                child: const _CommunityRow(
                  icon: Icons.event_available_outlined,
                  label: 'Eventos comunitarios',
                ),
              ),
              const _DividerLine(),
              const _CommunityRow(
                icon: Icons.directions_car_outlined,
                label: 'Placa ABC-123',
              ),
              const _DividerLine(),
              const _CommunityRow(icon: Icons.build_outlined, label: 'Taller'),
              const _DividerLine(),
              const _CommunityRow(
                icon: Icons.groups_outlined,
                label: 'Comité de barrio',
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildConfianzaSection(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SectionTitle('Confianza y respaldo'),
        const SizedBox(height: 12),
        SurfaceCard(
          child: Column(
            children: [
              GestureDetector(
                onTap: () => AppNavigator.toOfficialContacts(context),
                behavior: HitTestBehavior.opaque,
                child: const _CommunityRow(
                  icon: Icons.phone_outlined,
                  label: 'Contactos oficiales',
                ),
              ),
              const _DividerLine(),
              GestureDetector(
                onTap: () => AppNavigator.toPrivateHelp(context),
                behavior: HitTestBehavior.opaque,
                child: const _CommunityRow(
                  icon: Icons.lock_outline_rounded,
                  label: 'Ayuda reservada',
                ),
              ),
              const _DividerLine(),
              const _CommunityRow(
                icon: Icons.info_outline,
                label: 'Mis denuncias',
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildSeguridadSection(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SectionTitle('Seguridad y gestión'),
        const SizedBox(height: 12),
        SurfaceCard(
          child: Column(
            children: [
              GestureDetector(
                onTap: () => AppNavigator.toSecurityHub(context),
                behavior: HitTestBehavior.opaque,
                child: const _CommunityRow(
                  icon: Icons.admin_panel_settings_outlined,
                  label: 'Accesos, roles y reportes por validar',
                ),
              ),
            ],
          ),
        ),
      ],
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
          const SizedBox(height: 14),
          Text(
            title,
            style: const TextStyle(
              fontFamily: AppFonts.heading,
              fontSize: 15,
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
              fontSize: 12,
              fontWeight: FontWeight.w400,
              color: AppColors.textSecondary,
              height: 1.3,
            ),
          ),
        ],
      ),
    );
    if (onTap == null) return card;
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: card,
    );
  }
}

class _NeedCard extends StatelessWidget {
  final IconData icon;
  final Color iconBg;
  final Color iconColor;
  final String title;
  final String subtitle;
  final Widget? trailing;

  const _NeedCard({
    required this.icon,
    required this.iconBg,
    required this.iconColor,
    required this.title,
    required this.subtitle,
    this.trailing,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(color: iconBg, shape: BoxShape.circle),
            child: Icon(icon, size: 20, color: iconColor),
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
                    fontSize: 12,
                    fontWeight: FontWeight.w400,
                    color: AppColors.textSecondary,
                    height: 1.3,
                  ),
                ),
              ],
            ),
          ),
          if (trailing != null) ...[const SizedBox(width: 8), trailing!],
          const SizedBox(width: 8),
          const Icon(
            Icons.chevron_right,
            size: 20,
            color: AppColors.textSecondary,
          ),
        ],
      ),
    );
  }
}

class _CommunityRow extends StatelessWidget {
  final IconData icon;
  final String label;

  const _CommunityRow({required this.icon, required this.label});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      child: Row(
        children: [
          Icon(icon, size: 20, color: AppColors.textSecondary),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              label,
              style: const TextStyle(
                fontFamily: AppFonts.body,
                fontSize: 14,
                fontWeight: FontWeight.w500,
                color: AppColors.text,
                height: 1.25,
              ),
            ),
          ),
          const Icon(
            Icons.chevron_right,
            size: 20,
            color: AppColors.textSecondary,
          ),
        ],
      ),
    );
  }
}

class _DividerLine extends StatelessWidget {
  const _DividerLine();

  @override
  Widget build(BuildContext context) {
    return const Divider(
      height: 1,
      thickness: 1,
      indent: 16,
      endIndent: 16,
      color: AppColors.divider,
    );
  }
}
