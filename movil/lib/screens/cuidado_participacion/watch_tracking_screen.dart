import 'package:material_ui/material_ui.dart';

import '../../data/care_participation_data.dart';
import '../../models/care_participation_models.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/cuidado_participacion/cp_widgets.dart';

class WatchTrackingScreen extends StatefulWidget {
  final String? requestId;
  final bool justCreated;

  const WatchTrackingScreen({
    super.key,
    this.requestId,
    this.justCreated = false,
  });

  @override
  State<WatchTrackingScreen> createState() => _WatchTrackingScreenState();
}

class _WatchTrackingScreenState extends State<WatchTrackingScreen> {
  ({CpBannerTone tone, String title, String message})? _notice;

  @override
  void initState() {
    super.initState();
    if (widget.justCreated) {
      _notice = (
        tone: CpBannerTone.success,
        title: 'Solicitud enviada',
        message:
            'Quedó en revisión. La vigilancia iniciará cuando la directiva asigne un responsable.',
      );
    }
  }

  Future<void> _openManageAccess(WatchRequest request) async {
    final toRevoke = await showCpModalSheet<AuthorizedWatchPerson>(
      context: context,
      title: 'Gestionar acceso',
      subtitle:
          'Solo las personas elegidas pueden abrir este seguimiento. Puedes retirar el permiso.',
      builder: (sheetContext) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final person in request.people) ...[
            SurfaceCard(
              padding: const EdgeInsets.all(14),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          person.name,
                          style: const TextStyle(
                            fontFamily: AppFonts.heading,
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            color: AppColors.text,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          person.locked
                              ? '${person.role} · Siempre puede entrar'
                              : person.granted
                                  ? person.role
                                  : '${person.role} · Permiso retirado',
                          style: const TextStyle(
                            fontFamily: AppFonts.body,
                            fontSize: 11,
                            color: AppColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                  if (!person.locked && person.granted)
                    TextButton(
                      onPressed: () => Navigator.of(sheetContext).pop(person),
                      child: const Text(
                        'Retirar acceso',
                        style: TextStyle(
                          fontFamily: AppFonts.body,
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          color: AppColors.danger,
                        ),
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 10),
          ],
          const SizedBox(height: 6),
          OutlinedActionButton(
            label: 'Cerrar',
            primary: false,
            onPressed: () => Navigator.of(sheetContext).pop(),
          ),
        ],
      ),
    );

    if (toRevoke == null || !mounted) return;
    final confirmed = await showCpModalSheet<bool>(
      context: context,
      title: 'Retirar acceso',
      subtitle:
          '${toRevoke.name} dejará de ver el seguimiento de esta vigilancia.',
      builder: (sheetContext) => Column(
        children: [
          CpPrimaryButton.danger(
            label: 'Confirmar retiro de acceso',
            onPressed: () => Navigator.of(sheetContext).pop(true),
          ),
          const SizedBox(height: 10),
          OutlinedActionButton(
            label: 'Cancelar',
            primary: false,
            onPressed: () => Navigator.of(sheetContext).pop(false),
          ),
        ],
      ),
    );

    if (confirmed != true || !mounted) return;
    CareParticipationStore.instance.revokeWatchAccess(request.id, toRevoke.id);
    setState(() {
      _notice = (
        tone: CpBannerTone.info,
        title: 'Acceso actualizado',
        message: 'Se retiró el permiso de ${toRevoke.name}.',
      );
    });
  }

  void _openVisitDetail(WatchVisitItem visit) {
    showCpModalSheet<void>(
      context: context,
      title: 'Detalle de visita',
      subtitle: 'Las notas solo son visibles para las personas autorizadas.',
      builder: (sheetContext) => Column(
        children: [
          SurfaceCard(
            child: Column(
              children: [
                InfoRow(label: 'Fecha', value: visit.dateLabel, showDivider: true),
                InfoRow(label: 'Responsable', value: visit.author, showDivider: true),
                InfoRow(label: 'Resumen', value: visit.summary, showDivider: true),
                InfoRow(label: 'Nota privada', value: visit.notes, showDivider: false),
              ],
            ),
          ),
          const SizedBox(height: 16),
          OutlinedActionButton(
            label: 'Cerrar',
            primary: false,
            onPressed: () => Navigator.of(sheetContext).pop(),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final store = CareParticipationStore.instance;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const CpTopBar(title: 'Seguimiento de vigilancia'),
            Expanded(
              child: AnimatedBuilder(
                animation: store,
                builder: (context, _) {
                  final request = widget.requestId != null
                      ? store.findRequestById(widget.requestId!)
                      : (store.watchRequests.isNotEmpty
                          ? store.watchRequests.first
                          : null);

                  if (request == null) {
                    return Padding(
                      padding: const EdgeInsets.all(16),
                      child: SurfaceCard(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const SectionTitle('Sin seguimiento seleccionado'),
                            const SizedBox(height: 8),
                            const Text(
                              'No encontramos esta solicitud de vigilancia.',
                              style: TextStyle(
                                fontFamily: AppFonts.body,
                                fontSize: 12,
                                color: AppColors.textSecondary,
                              ),
                            ),
                            const SizedBox(height: 16),
                            OutlinedActionButton(
                              label: 'Volver a Mis ausencias',
                              onPressed: () => AppNavigator.back(context),
                            ),
                          ],
                        ),
                      ),
                    );
                  }

                  final range = CareParticipationStore.formatDateRange(
                    request.departure,
                    request.returnDate,
                  );

                  return SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Solo tú y las personas autorizadas pueden abrir este seguimiento.',
                          style: TextStyle(
                            fontFamily: AppFonts.body,
                            fontSize: 13,
                            color: AppColors.textSecondary,
                            height: 1.4,
                          ),
                        ),
                        const SizedBox(height: 14),
                        if (_notice != null) ...[
                          CpNoticeBanner(
                            tone: _notice!.tone,
                            title: _notice!.title,
                            message: _notice!.message,
                            onDismiss: () => setState(() => _notice = null),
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
                                  Text(
                                    request.id,
                                    style: const TextStyle(
                                      fontFamily: AppFonts.heading,
                                      fontSize: 16,
                                      fontWeight: FontWeight.w700,
                                      color: AppColors.text,
                                    ),
                                  ),
                                  const Spacer(),
                                  StatusPill(
                                    label: request.status.label,
                                    background: request.status.backgroundColor,
                                    foreground: request.status.foregroundColor,
                                  ),
                                ],
                              ),
                              const SizedBox(height: 8),
                              Text(
                                '${request.homeName} · $range',
                                style: const TextStyle(
                                  fontFamily: AppFonts.body,
                                  fontSize: 13,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.text,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                '${request.address} · ${request.sector}',
                                style: const TextStyle(
                                  fontFamily: AppFonts.body,
                                  fontSize: 12,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 14),
                        _TimelineCard(request: request),
                        const SizedBox(height: 14),
                        SurfaceCard(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const SectionTitle('Visitas y permisos'),
                              const SizedBox(height: 10),
                              if (request.visits.isEmpty)
                                const Text(
                                  'Aún no hay rondas o visitas registradas. Las notas solo son visibles con permiso.',
                                  style: TextStyle(
                                    fontFamily: AppFonts.body,
                                    fontSize: 12,
                                    color: AppColors.textSecondary,
                                    height: 1.4,
                                  ),
                                )
                              else
                                for (final visit in request.visits)
                                  GestureDetector(
                                    onTap: () => _openVisitDetail(visit),
                                    behavior: HitTestBehavior.opaque,
                                    child: Container(
                                      width: double.infinity,
                                      padding: const EdgeInsets.all(12),
                                      margin: const EdgeInsets.only(bottom: 10),
                                      decoration: BoxDecoration(
                                        color: AppColors.background,
                                        borderRadius: BorderRadius.circular(10),
                                        border: Border.all(
                                          color: AppColors.border,
                                        ),
                                      ),
                                      child: Row(
                                        children: [
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment:
                                                  CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  '${visit.dateLabel} · ${visit.author}',
                                                  style: const TextStyle(
                                                    fontFamily: AppFonts.heading,
                                                    fontSize: 13,
                                                    fontWeight: FontWeight.w700,
                                                    color: AppColors.text,
                                                  ),
                                                ),
                                                const SizedBox(height: 4),
                                                Text(
                                                  visit.summary,
                                                  style: const TextStyle(
                                                    fontFamily: AppFonts.body,
                                                    fontSize: 12,
                                                    color: AppColors
                                                        .textSecondary,
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ),
                                          const Icon(
                                            Icons.chevron_right,
                                            color: AppColors.textSecondary,
                                          ),
                                        ],
                                      ),
                                    ),
                                  ),
                              const SizedBox(height: 12),
                              OutlinedActionButton(
                                label: 'Gestionar acceso',
                                onPressed: () => _openManageAccess(request),
                              ),
                              const SizedBox(height: 10),
                              OutlinedActionButton(
                                label: 'Volver a Mis ausencias',
                                primary: false,
                                onPressed: () => AppNavigator.back(context),
                              ),
                            ],
                          ),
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

class _TimelineCard extends StatelessWidget {
  final WatchRequest request;

  const _TimelineCard({required this.request});

  @override
  Widget build(BuildContext context) {
    final finished = request.status == WatchRequestStatus.finalizada;
    final scheduled = request.status == WatchRequestStatus.programada || finished;
    final steps = [
      ('Solicitud recibida', request.receivedNote, true, false),
      ('En revisión', request.reviewNote, finished || scheduled, !scheduled && !finished),
      ('Vigilancia programada', request.scheduledNote, finished, request.status == WatchRequestStatus.programada),
      ('Período finalizado', request.finishedNote, false, finished),
    ];

    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionTitle(
            finished ? 'Historial finalizado' : 'Historial de la solicitud',
          ),
          const SizedBox(height: 12),
          for (var i = 0; i < steps.length; i++) ...[
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 22,
                  height: 22,
                  decoration: BoxDecoration(
                    color: steps[i].$3
                        ? AppColors.successSoft
                        : steps[i].$4
                            ? AppColors.primarySoft
                            : AppColors.background,
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: steps[i].$3
                          ? AppColors.success
                          : steps[i].$4
                              ? AppColors.primary
                              : AppColors.border,
                    ),
                  ),
                  alignment: Alignment.center,
                  child: steps[i].$3
                      ? const Icon(Icons.check, size: 13, color: AppColors.success)
                      : steps[i].$4
                          ? Container(
                              width: 8,
                              height: 8,
                              decoration: const BoxDecoration(
                                color: AppColors.primary,
                                shape: BoxShape.circle,
                              ),
                            )
                          : null,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        steps[i].$1,
                        style: const TextStyle(
                          fontFamily: AppFonts.heading,
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                          color: AppColors.text,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        steps[i].$2,
                        style: const TextStyle(
                          fontFamily: AppFonts.body,
                          fontSize: 12,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            if (i < steps.length - 1) const SizedBox(height: 12),
          ],
        ],
      ),
    );
  }
}
