import 'package:material_ui/material_ui.dart';

import '../../models/aviso_models.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/ui_kit/bs_feedback.dart';

BsTone? avisoStatusTone(AvisoStatus status) {
  switch (status) {
    case AvisoStatus.porValidar:
      return BsTone.warning;
    case AvisoStatus.enGestion:
    case AvisoStatus.derivado:
      return BsTone.info;
    case AvisoStatus.resuelto:
      return BsTone.success;
    case AvisoStatus.rechazado:
      return BsTone.error;
  }
}

String formatAvisoDate(DateTime d, {bool withTime = false}) {
  const months = [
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
  final date =
      '${d.day.toString().padLeft(2, '0')} ${months[d.month - 1]} ${d.year}';
  if (!withTime) return date;
  return '$date, ${d.hour.toString().padLeft(2, '0')}:${d.minute.toString().padLeft(2, '0')}';
}

/// Tarjeta de aviso en la lista. Toda la tarjeta abre el detalle (mejora UX:
/// sin un botón "Ver aviso" repetido en cada tarjeta).
class AvisoCard extends StatelessWidget {
  final Aviso aviso;
  final VoidCallback onTap;

  const AvisoCard({super.key, required this.aviso, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final meta =
        '${aviso.category} · ${formatAvisoDate(aviso.createdAt)} · '
        'Urgencia ${aviso.urgency.label.toLowerCase()}';
    return Semantics(
      button: true,
      label:
          'Ver aviso ${aviso.code}, ${aviso.title}. $meta. ${aviso.status.label}',
      excludeSemantics: true,
      child: Material(
        color: AppColors.white,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14),
          side: const BorderSide(color: AppColors.border),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(14),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 14, 8, 14),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${aviso.code} · ${aviso.title}',
                        style: AppTextStyles.strong.copyWith(fontSize: 15),
                      ),
                      const SizedBox(height: 4),
                      Text(meta, style: AppTextStyles.secondary),
                      const SizedBox(height: 8),
                      BsStatusChip(
                        label: aviso.status.label,
                        tone: avisoStatusTone(aviso.status),
                      ),
                    ],
                  ),
                ),
                const Icon(
                  Icons.chevron_right_rounded,
                  color: AppColors.textMuted,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
