import 'package:material_ui/material_ui.dart';

import '../../data/care_participation_data.dart';
import '../../models/care_participation_models.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/common/empty_state_card.dart';
import '../../widgets/cuidado_participacion/cp_widgets.dart';

class CommunityEventsScreen extends StatefulWidget {
  final bool initialOnlyMine;

  const CommunityEventsScreen({super.key, this.initialOnlyMine = false});

  @override
  State<CommunityEventsScreen> createState() => _CommunityEventsScreenState();
}

class _CommunityEventsScreenState extends State<CommunityEventsScreen> {
  late bool _onlyMine;

  @override
  void initState() {
    super.initState();
    _onlyMine = widget.initialOnlyMine;
  }

  @override
  Widget build(BuildContext context) {
    final store = CareParticipationStore.instance;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const CpTopBar(title: 'Eventos comunitarios'),
            Expanded(
              child: AnimatedBuilder(
                animation: store,
                builder: (context, _) {
                  final allEvents = CareParticipationStore.communityEvents;
                  final myEvents = allEvents
                      .where((e) => store.isAttending(e.id))
                      .toList();
                  final displayed = _onlyMine ? myEvents : allEvents;

                  return SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildScopeTabs(myEvents.length),
                        const SizedBox(height: 16),
                        SectionTitle(
                          _onlyMine ? 'Mis eventos' : 'Próximos eventos',
                        ),
                        const SizedBox(height: 10),
                        if (displayed.isEmpty)
                          EmptyStateCard(
                            title: 'Aún no tienes eventos confirmados',
                            message:
                                'Explora los próximos eventos comunitarios y confirma tu asistencia.',
                            actionLabel: 'Ver próximos eventos',
                            onAction: () => setState(() => _onlyMine = false),
                          )
                        else
                          for (var i = 0; i < displayed.length; i++) ...[
                            _CommunityEventCard(
                              event: displayed[i],
                              attending: store.isAttending(displayed[i].id),
                              onTap: () => AppNavigator.toEventDetail(
                                context,
                                displayed[i].id,
                              ),
                            ),
                            if (i < displayed.length - 1)
                              const SizedBox(height: 10),
                          ],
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

  Widget _buildScopeTabs(int myCount) {
    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        children: [
          Expanded(
            child: _TabPill(
              label: 'Próximos',
              selected: !_onlyMine,
              onTap: () => setState(() => _onlyMine = false),
            ),
          ),
          Expanded(
            child: _TabPill(
              label: myCount > 0 ? 'Mis eventos ($myCount)' : 'Mis eventos',
              selected: _onlyMine,
              onTap: () => setState(() => _onlyMine = true),
            ),
          ),
        ],
      ),
    );
  }
}

class _TabPill extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _TabPill({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(
          color: selected ? AppColors.primary : Colors.transparent,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Text(
          label,
          textAlign: TextAlign.center,
          style: TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 13,
            fontWeight: FontWeight.w600,
            color: selected ? AppColors.white : AppColors.textSecondary,
          ),
        ),
      ),
    );
  }
}

class _CommunityEventCard extends StatelessWidget {
  final CommunityEventItem event;
  final bool attending;
  final VoidCallback onTap;

  const _CommunityEventCard({
    required this.event,
    required this.attending,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: SurfaceCard(
        padding: const EdgeInsets.all(14),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 54,
              padding: const EdgeInsets.symmetric(vertical: 8),
              decoration: BoxDecoration(
                color: AppColors.primarySoft,
                borderRadius: BorderRadius.circular(10),
              ),
              child: Column(
                children: [
                  Text(
                    event.dayNumber,
                    style: const TextStyle(
                      fontFamily: AppFonts.heading,
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                      color: AppColors.primary,
                    ),
                  ),
                  Text(
                    event.monthShort,
                    style: const TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 10,
                      fontWeight: FontWeight.w600,
                      color: AppColors.primary,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          event.title,
                          style: const TextStyle(
                            fontFamily: AppFonts.heading,
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            color: AppColors.text,
                            height: 1.25,
                          ),
                        ),
                      ),
                      const SizedBox(width: 6),
                      const Icon(
                        Icons.chevron_right,
                        size: 20,
                        color: AppColors.textSecondary,
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    event.metaSummary,
                    style: const TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 12,
                      color: AppColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 6,
                    runSpacing: 6,
                    children: [
                      StatusPill(
                        label: event.category,
                        background: AppColors.background,
                        foreground: AppColors.textSecondary,
                      ),
                      StatusPill(
                        label: attending
                            ? 'Asistencia confirmada'
                            : event.registrationOpen
                                ? 'Inscripción abierta'
                                : 'Por confirmar',
                        background: attending
                            ? AppColors.successSoft
                            : event.registrationOpen
                                ? AppColors.primarySoft
                                : AppColors.warningSoft,
                        foreground: attending
                            ? AppColors.success
                            : event.registrationOpen
                                ? AppColors.primary
                                : AppColors.warningText,
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
