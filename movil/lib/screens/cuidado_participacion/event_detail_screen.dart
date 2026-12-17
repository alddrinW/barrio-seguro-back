import 'package:material_ui/material_ui.dart';

import '../../data/care_participation_data.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/cuidado_participacion/cp_widgets.dart';

class EventDetailScreen extends StatefulWidget {
  final String eventId;

  const EventDetailScreen({super.key, required this.eventId});

  @override
  State<EventDetailScreen> createState() => _EventDetailScreenState();
}

class _EventDetailScreenState extends State<EventDetailScreen> {
  bool _showConfirmedNotice = false;

  Future<void> _confirmCancel(String eventId) async {
    final confirmed = await showCpModalSheet<bool>(
      context: context,
      title: 'Cancelar asistencia',
      subtitle:
          'Se liberará tu cupo para otro vecino. ¿Deseas cancelar tu asistencia?',
      builder: (sheetContext) => Column(
        children: [
          CpPrimaryButton.danger(
            label: 'Confirmar cancelación',
            onPressed: () => Navigator.of(sheetContext).pop(true),
          ),
          const SizedBox(height: 10),
          OutlinedActionButton(
            label: 'Mantener asistencia',
            primary: false,
            onPressed: () => Navigator.of(sheetContext).pop(false),
          ),
        ],
      ),
    );

    if (confirmed != true || !mounted) return;
    CareParticipationStore.instance.cancelAttendance(eventId);
    setState(() => _showConfirmedNotice = false);
  }

  @override
  Widget build(BuildContext context) {
    final store = CareParticipationStore.instance;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const CpTopBar(title: 'Detalle del evento'),
            Expanded(
              child: AnimatedBuilder(
                animation: store,
                builder: (context, _) {
                  final event = store.findEventById(widget.eventId);
                  if (event == null) {
                    return Padding(
                      padding: const EdgeInsets.all(16),
                      child: SurfaceCard(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const SectionTitle('Evento no encontrado'),
                            const SizedBox(height: 12),
                            OutlinedActionButton(
                              label: 'Volver a Eventos comunitarios',
                              onPressed: () => AppNavigator.back(context),
                            ),
                          ],
                        ),
                      ),
                    );
                  }

                  final attending = store.isAttending(event.id);
                  final spots = event.availableSpots(attending: attending);

                  return SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (attending) ...[
                          CpNoticeBanner(
                            tone: CpBannerTone.success,
                            title: 'Asistencia confirmada',
                            message: _showConfirmedNotice
                                ? 'Tu cupo quedó registrado. Puedes cancelar tu asistencia desde este evento.'
                                : 'Ya tienes un cupo reservado para este evento comunitario.',
                            onDismiss: _showConfirmedNotice
                                ? () =>
                                    setState(() => _showConfirmedNotice = false)
                                : null,
                          ),
                          const SizedBox(height: 14),
                        ],
                        SurfaceCard(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  StatusPill(
                                    label: event.category,
                                    background: AppColors.primarySoft,
                                    foreground: AppColors.primary,
                                  ),
                                  const SizedBox(width: 8),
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
                              const SizedBox(height: 12),
                              Text(
                                event.title,
                                style: const TextStyle(
                                  fontFamily: AppFonts.heading,
                                  fontSize: 20,
                                  fontWeight: FontWeight.w700,
                                  color: AppColors.text,
                                  height: 1.25,
                                ),
                              ),
                              const SizedBox(height: 10),
                              Text(
                                event.description,
                                style: const TextStyle(
                                  fontFamily: AppFonts.body,
                                  fontSize: 13,
                                  color: AppColors.textSecondary,
                                  height: 1.45,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 14),
                        SurfaceCard(
                          child: Column(
                            children: [
                              InfoRow(
                                label: 'Fecha',
                                value: event.longDateLabel,
                                showDivider: true,
                              ),
                              InfoRow(
                                label: 'Horario',
                                value: event.timeRange,
                                showDivider: true,
                              ),
                              InfoRow(
                                label: 'Lugar',
                                value: event.place ?? 'Por confirmar',
                                showDivider: true,
                              ),
                              InfoRow(
                                label: 'Organizador',
                                value: event.organizer,
                                showDivider: true,
                              ),
                              InfoRow(
                                label: 'Cupos disponibles',
                                value: spots == null
                                    ? 'Por definir'
                                    : '$spots de ${event.capacity}',
                                showDivider: false,
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 18),
                        if (attending)
                          OutlinedActionButton(
                            label: 'Cancelar asistencia',
                            primary: false,
                            onPressed: () => _confirmCancel(event.id),
                          )
                        else if (event.registrationOpen)
                          CpPrimaryButton(
                            label: 'Confirmar asistencia',
                            icon: Icons.event_available_outlined,
                            onPressed: () {
                              store.confirmAttendance(event.id);
                              setState(() => _showConfirmedNotice = true);
                            },
                          )
                        else
                          const CpNoticeBanner(
                            tone: CpBannerTone.warning,
                            title: 'Inscripción pendiente',
                            message:
                                'La directiva confirmará pronto la hora y el lugar para habilitar la inscripción.',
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
