import 'package:material_ui/material_ui.dart';

import '../../models/map_models.dart';
import '../../models/reporte_models.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/reportes/report_tracking_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// Detalle público de un incidente del mapa. No tiene frame en Figma: usa el
/// diseño de "Seguimiento del aviso" sin datos de quien lo envió, archivos ni
/// lugar exacto. Datos ficticios del reporte destacado (MOR-MAP).
class IncidentDetailScreen extends StatelessWidget {
  const IncidentDetailScreen({super.key});

  static const _events = [
    ReportEvent(status: IncidentStatus.recibido, note: 'Completado'),
    ReportEvent(
      status: IncidentStatus.enRevision,
      note: 'Se están revisando los datos.',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final status = _events.last.status;
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Detalle de incidente'),
      bottomNavigation: AppBottomNav(
        active: AppNavItem.map,
        onMapTap: () => Navigator.of(context).pop(),
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const BsPageHeading(title: 'Reporte de vialidad'),
          const SizedBox(height: 12),
          Wrap(
            spacing: 12,
            runSpacing: 4,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              ReportStatusChip(status: status),
              const Text(
                'Calles y tránsito · hace 2 h',
                style: AppTextStyles.helper,
              ),
            ],
          ),
          const SizedBox(height: 16),
          SurfaceCard(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  'Se reportó un incidente en la vía del sector.',
                  style: AppTextStyles.secondary.copyWith(
                    color: AppColors.text,
                  ),
                ),
                const Divider(height: 17, color: AppColors.border),
                const Text(
                  'Sector Jipiro (referencia)',
                  style: AppTextStyles.strong,
                ),
                const SizedBox(height: 8),
                const Text(
                  'El lugar exacto, los archivos y el nombre de quien envió el '
                  'aviso no son públicos.',
                  style: AppTextStyles.helper,
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          Semantics(
            header: true,
            child: Text(
              'Historial del incidente',
              style: AppTextStyles.strong.copyWith(fontSize: 16),
            ),
          ),
          const SizedBox(height: 16),
          const ReportHistoryCard(events: _events),
          const SizedBox(height: 16),
          ReportStatusNote(status: status),
        ],
      ),
      actions: [
        BsButton.outline(
          label: 'Volver al mapa',
          onPressed: () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}
