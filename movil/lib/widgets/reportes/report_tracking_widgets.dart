import 'package:material_ui/material_ui.dart';

import '../../models/map_models.dart';
import '../../models/reporte_models.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../common/common_cards.dart';
import '../ui_kit/bs_feedback.dart';
import 'report_widgets.dart';

/// Estado del aviso con el color de Figma. [short] se usa en las listas.
class ReportStatusChip extends StatelessWidget {
  final IncidentStatus status;
  final bool short;

  const ReportStatusChip({super.key, required this.status, this.short = false});

  @override
  Widget build(BuildContext context) {
    final label = status.residentLabel;
    return BsStatusChip(
      label: short && label == 'Enviado para atención' ? 'Enviado' : label,
      tone: switch (label) {
        'Recibido' || 'Enviado para atención' => BsTone.info,
        'En revisión' => BsTone.warning,
        'Atendido' => BsTone.success,
        _ => null,
      },
    );
  }
}

enum ReportStepState { done, current, pending }

/// "Historial del aviso": pasos cumplidos, paso actual y pasos pendientes.
/// Un aviso cerrado o marcado como falsa alarma ya no muestra pendientes.
class ReportHistoryCard extends StatelessWidget {
  static const List<IncidentStatus> _flow = [
    IncidentStatus.recibido,
    IncidentStatus.enRevision,
    IncidentStatus.derivado,
    IncidentStatus.atendido,
    IncidentStatus.cerrado,
  ];

  final List<ReportEvent> events;

  const ReportHistoryCard({super.key, required this.events});

  @override
  Widget build(BuildContext context) {
    final current = events.last.status;
    final finished =
        current == IncidentStatus.cerrado ||
        current == IncidentStatus.falsaAlarma;
    final reached = _flow.indexWhere(
      (s) => s.residentLabel == current.residentLabel,
    );
    return SurfaceCard(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (final event in events)
            ReportStep(
              label: event.status.residentLabel,
              detail: [
                if (event.at != null) formatReportShortTime(event.at!),
                ?event.note,
              ].join(' · '),
              state: finished || event != events.last
                  ? ReportStepState.done
                  : ReportStepState.current,
            ),
          if (!finished)
            for (final status in _flow.skip(reached + 1))
              ReportStep(
                label: status.residentLabel,
                detail: 'Pendiente',
                state: ReportStepState.pending,
              ),
        ],
      ),
    );
  }
}

/// Paso de un historial (avisos y emergencias).
class ReportStep extends StatelessWidget {
  final String label;
  final String detail;
  final ReportStepState state;

  const ReportStep({
    super.key,
    required this.label,
    required this.detail,
    required this.state,
  });

  @override
  Widget build(BuildContext context) {
    final pending = state == ReportStepState.pending;
    return MergeSemantics(
      child: Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 24,
              height: 24,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: switch (state) {
                  ReportStepState.done => AppColors.success,
                  ReportStepState.current => AppColors.primary,
                  ReportStepState.pending => AppColors.background,
                },
                border: pending ? Border.all(color: AppColors.border) : null,
              ),
              child: switch (state) {
                ReportStepState.done => const Icon(
                  Icons.check_rounded,
                  size: 16,
                  color: AppColors.white,
                  semanticLabel: 'Completado',
                ),
                ReportStepState.current => const Icon(
                  Icons.circle,
                  size: 10,
                  color: AppColors.white,
                  semanticLabel: 'Paso actual',
                ),
                ReportStepState.pending => null,
              },
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    label,
                    style: AppTextStyles.strong.copyWith(
                      color: pending ? AppColors.textSecondary : null,
                    ),
                  ),
                  if (detail.isNotEmpty) ...[
                    const SizedBox(height: 2),
                    Text(detail, style: AppTextStyles.secondary),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Explica qué significa el estado actual del aviso.
class ReportStatusNote extends StatelessWidget {
  final IncidentStatus status;

  const ReportStatusNote({super.key, required this.status});

  @override
  Widget build(BuildContext context) {
    final (tone, title, message) = switch (status.residentLabel) {
      'Recibido' => (
        BsTone.info,
        '¿Qué sigue?',
        'El siguiente paso es revisar el aviso. Recibir un aviso no significa '
            'que se haya enviado ayuda.',
      ),
      'En revisión' => (
        BsTone.info,
        '¿Qué significa?',
        'Todavía no se ha confirmado lo ocurrido. La revisión no confirma que '
            'se haya enviado ayuda.',
      ),
      'Enviado para atención' => (
        BsTone.warning,
        'Aún no hay respuesta',
        'No se ha confirmado quién lo atenderá ni el número de referencia.',
      ),
      'Atendido' => (
        BsTone.success,
        'Aviso atendido',
        'Se registró la atención. El aviso se cerrará cuando termine el '
            'seguimiento.',
      ),
      'Falsa alarma' => (
        BsTone.info,
        'Falsa alarma',
        'Se revisó el aviso y se comprobó que no había un problema.',
      ),
      _ => (
        BsTone.info,
        'Aviso cerrado',
        'El seguimiento de este aviso terminó.',
      ),
    };
    return BsAlert(tone: tone, title: title, message: message);
  }
}
