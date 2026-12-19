import 'package:material_ui/material_ui.dart';

import '../../models/reporte_models.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../common/common_cards.dart';
import '../ui_kit/bs_button.dart';

const _months = [
  'ene.',
  'feb.',
  'mar.',
  'abr.',
  'may.',
  'jun.',
  'jul.',
  'ago.',
  'sep.',
  'oct.',
  'nov.',
  'dic.',
];

String _dayMonth(DateTime d) => '${d.day} ${_months[d.month - 1]}';

String _time(DateTime d) =>
    '${'${d.hour}'.padLeft(2, '0')}:${'${d.minute}'.padLeft(2, '0')}';

/// "27 nov. 2026"
String formatReportDate(DateTime d) => '${_dayMonth(d)} ${d.year}';

/// "27 nov. 2026 · 10:20"
String formatReportDateTime(DateTime d) =>
    '${formatReportDate(d)} · ${_time(d)}';

/// "27 nov. · 10:20"
String formatReportShortTime(DateTime d) => '${_dayMonth(d)} · ${_time(d)}';

/// Tarjeta "¿Hay peligro inmediato?" con el acceso al 911.
class Emergency911Card extends StatelessWidget {
  const Emergency911Card({super.key});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.dangerSoft,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: Text(
              '¿Hay peligro inmediato?',
              style: AppTextStyles.strong.copyWith(fontSize: 16),
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Llama al 911 en cuanto sea seguro. Registrar la emergencia no '
            'confirma que la ayuda esté en camino.',
            style: AppTextStyles.secondary.copyWith(color: AppColors.text),
          ),
          const SizedBox(height: 8),
          BsButton(
            label: 'Llamar al 911',
            variant: BsButtonVariant.danger,
            onPressed: () => AppNavigator.toEcu911(context),
          ),
        ],
      ),
    );
  }
}

/// Archivo de ejemplo agregado al aviso, con "Quitar".
class ReportFileTile extends StatelessWidget {
  final ReportFile file;
  final VoidCallback onRemove;

  const ReportFileTile({super.key, required this.file, required this.onRemove});

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.fromLTRB(16, 12, 8, 12),
      child: Row(
        children: [
          ExcludeSemantics(
            child: CircleAvatar(
              radius: 20,
              backgroundColor: AppColors.primarySoft,
              child: Text(
                file.kind.label[0],
                style: AppTextStyles.strong.copyWith(color: AppColors.primary),
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(file.name, style: AppTextStyles.strong),
                const SizedBox(height: 2),
                Text(
                  '${file.size} · Archivo de ejemplo',
                  style: AppTextStyles.helper,
                ),
              ],
            ),
          ),
          BsButton.text(
            label: 'Quitar',
            semanticLabel: 'Quitar ${file.name}',
            expand: false,
            onPressed: onRemove,
          ),
        ],
      ),
    );
  }
}

/// Opción única en tarjeta ("¿Quién puede leer el aviso?").
class ReportRadioTile extends StatelessWidget {
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const ReportRadioTile({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      inMutuallyExclusiveGroup: true,
      checked: selected,
      child: Material(
        color: selected ? AppColors.primarySoft : AppColors.white,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(10),
          side: BorderSide(
            color: selected ? AppColors.primary : AppColors.border,
            width: selected ? 1.5 : 1,
          ),
        ),
        child: InkWell(
          borderRadius: BorderRadius.circular(10),
          onTap: onTap,
          child: ConstrainedBox(
            constraints: const BoxConstraints(minHeight: 48),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
              child: Row(
                children: [
                  Icon(
                    selected ? Icons.circle : Icons.circle_outlined,
                    size: 22,
                    color: selected ? AppColors.primary : AppColors.textMuted,
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      label,
                      style: AppTextStyles.strong.copyWith(
                        fontWeight: selected
                            ? FontWeight.w600
                            : FontWeight.w400,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
