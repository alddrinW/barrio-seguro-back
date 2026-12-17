import 'package:material_ui/material_ui.dart';

import '../../data/care_participation_data.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/cuidado_participacion/cp_widgets.dart';

class ParticipaCuidaHubScreen extends StatelessWidget {
  const ParticipaCuidaHubScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = CareParticipationStore.instance;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const CpTopBar(title: 'Participa y cuida tu barrio'),
            Expanded(
              child: AnimatedBuilder(
                animation: store,
                builder: (context, _) {
                  final activeWatchCount = store.watchRequests.length;
                  final confirmedEventsCount = store.attendingEventIds.length;
                  return SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Cuidado del hogar, contactos oficiales y eventos comunitarios de Jipiro.',
                          style: TextStyle(
                            fontFamily: AppFonts.body,
                            fontSize: 13,
                            color: AppColors.textSecondary,
                            height: 1.4,
                          ),
                        ),
                        const SizedBox(height: 16),
                        const SectionTitle('Cuidado del hogar (MOR-CUID)'),
                        const SizedBox(height: 10),
                        SurfaceCard(
                          child: Column(
                            children: [
                              GestureDetector(
                                onTap: () => AppNavigator.toMyAbsences(context),
                                behavior: HitTestBehavior.opaque,
                                child: IconListTile(
                                  icon: Icons.home_work_outlined,
                                  title: 'Mis ausencias',
                                  subtitle:
                                      '$activeWatchCount registros de vigilancia privada',
                                  showDivider: true,
                                ),
                              ),
                              GestureDetector(
                                onTap: () =>
                                    AppNavigator.toRegisterAbsence(context),
                                behavior: HitTestBehavior.opaque,
                                child: const IconListTile(
                                  icon: Icons.edit_calendar_outlined,
                                  title: 'Registrar ausencia',
                                  subtitle:
                                      'Pasos 1 y 2 · Datos y solicitud de vigilancia',
                                  showDivider: true,
                                ),
                              ),
                              GestureDetector(
                                onTap: () =>
                                    AppNavigator.toWatchTracking(context),
                                behavior: HitTestBehavior.opaque,
                                child: const IconListTile(
                                  icon: Icons.visibility_outlined,
                                  title: 'Seguimiento de vigilancia',
                                  subtitle:
                                      'Historial privado, visitas y permisos',
                                  showDivider: true,
                                ),
                              ),
                              GestureDetector(
                                onTap: () =>
                                    AppNavigator.toOfficialContacts(context),
                                behavior: HitTestBehavior.opaque,
                                child: const IconListTile(
                                  icon: Icons.phone_in_talk_outlined,
                                  title: 'Contactos oficiales y ECU 911',
                                  subtitle:
                                      'Policía, Municipio, Bomberos y línea 911',
                                  showDivider: true,
                                ),
                              ),
                              GestureDetector(
                                onTap: () =>
                                    AppNavigator.toPrivateHelp(context),
                                behavior: HitTestBehavior.opaque,
                                child: const IconListTile(
                                  icon: Icons.lock_outline_rounded,
                                  title: 'Ayuda reservada',
                                  subtitle: 'Solicitud confidencial y privada',
                                  showDivider: false,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 20),
                        const SectionTitle('Participación comunitaria (MOR-PART)'),
                        const SizedBox(height: 10),
                        SurfaceCard(
                          child: Column(
                            children: [
                              GestureDetector(
                                onTap: () =>
                                    AppNavigator.toCommunityEvents(context),
                                behavior: HitTestBehavior.opaque,
                                child: IconListTile(
                                  icon: Icons.event_available_outlined,
                                  title: 'Eventos comunitarios',
                                  subtitle:
                                      'Próximos eventos y mis eventos ($confirmedEventsCount confirmados)',
                                  showDivider: true,
                                ),
                              ),
                              GestureDetector(
                                onTap: () => AppNavigator.toCommunityEvents(
                                  context,
                                  onlyMine: true,
                                ),
                                behavior: HitTestBehavior.opaque,
                                child: const IconListTile(
                                  icon: Icons.bookmark_added_outlined,
                                  title: 'Mis eventos confirmados',
                                  subtitle:
                                      'Consulta o cancela tu asistencia registrada',
                                  showDivider: false,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 18),
                        const CpNoticeBanner(
                          tone: CpBannerTone.info,
                          title: 'Privacidad garantizada',
                          message:
                              'No se publican direcciones de viviendas ni listas privadas de asistentes en el mapa.',
                        ),
                      ],
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
