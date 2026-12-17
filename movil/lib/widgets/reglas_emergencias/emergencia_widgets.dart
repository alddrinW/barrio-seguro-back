import 'package:material_ui/material_ui.dart';

import '../../models/emergencia_models.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../common/common_cards.dart';
import '../ui_kit/bs_button.dart';
import '../ui_kit/bs_feedback.dart';

/// Crítica en rojo, alta en amarillo, media en azul (como en Figma).
BsTone emergenciaUrgencyTone(EmergenciaUrgency urgency) {
  switch (urgency) {
    case EmergenciaUrgency.critica:
      return BsTone.error;
    case EmergenciaUrgency.alta:
      return BsTone.warning;
    case EmergenciaUrgency.media:
      return BsTone.info;
  }
}

/// Sin acuse en amarillo, en atención en azul, cerrada en verde.
BsTone emergenciaStatusTone(EmergenciaStatus status) {
  switch (status) {
    case EmergenciaStatus.sinAcuse:
      return BsTone.warning;
    case EmergenciaStatus.enAtencion:
      return BsTone.info;
    case EmergenciaStatus.cerrada:
      return BsTone.success;
  }
}

const _months = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

String _two(int n) => n.toString().padLeft(2, '0');

/// "27 nov · 09:18" (actividad e historial).
String formatEmergenciaShort(DateTime d) =>
    '${d.day} ${_months[d.month - 1]} · ${_two(d.hour)}:${_two(d.minute)}';

/// "27 nov 2026, 09:18" (encabezado del detalle).
String formatEmergenciaLong(DateTime d) =>
    '${d.day} ${_months[d.month - 1]} ${d.year}, ${_two(d.hour)}:${_two(d.minute)}';

/// Chips de urgencia y estado de una emergencia.
class EmergenciaChips extends StatelessWidget {
  final Emergencia emergencia;

  const EmergenciaChips({super.key, required this.emergencia});

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        BsStatusChip(
          label: emergencia.urgency.label,
          tone: emergenciaUrgencyTone(emergencia.urgency),
        ),
        BsStatusChip(
          label: emergencia.status.label,
          tone: emergenciaStatusTone(emergencia.status),
        ),
      ],
    );
  }
}

/// Contador superior de Emergencias activas ("2 · Activas").
class EmergenciaCountTile extends StatelessWidget {
  final int value;
  final String label;

  const EmergenciaCountTile({
    super.key,
    required this.value,
    required this.label,
  });

  @override
  Widget build(BuildContext context) {
    return MergeSemantics(
      child: SurfaceCard(
        padding: const EdgeInsets.fromLTRB(12, 14, 8, 14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              '$value',
              style: AppTextStyles.section.copyWith(color: AppColors.primary),
            ),
            const SizedBox(height: 6),
            Text(
              label,
              style: AppTextStyles.helper,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
      ),
    );
  }
}

/// Tarjeta de la lista: código y tipo, sector, chips y "Revisar emergencia".
/// Solo muestra el sector: el detalle es para personal autorizado.
class EmergenciaCard extends StatelessWidget {
  final Emergencia emergencia;
  final VoidCallback onReview;

  const EmergenciaCard({
    super.key,
    required this.emergencia,
    required this.onReview,
  });

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: Text(
              '${emergencia.code} · ${emergencia.type}',
              style: AppTextStyles.strong.copyWith(fontSize: 15),
            ),
          ),
          const SizedBox(height: 4),
          Text('Sector ${emergencia.sector}', style: AppTextStyles.secondary),
          const SizedBox(height: 10),
          EmergenciaChips(emergencia: emergencia),
          const SizedBox(height: 12),
          BsButton.outline(
            label: 'Revisar emergencia',
            semanticLabel: 'Revisar emergencia ${emergencia.code}',
            onPressed: onReview,
          ),
        ],
      ),
    );
  }
}
