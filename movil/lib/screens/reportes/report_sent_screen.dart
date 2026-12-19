import 'package:material_ui/material_ui.dart';

import '../../models/reporte_models.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/reportes/report_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// MOR-REP 13 · Aviso recibido. Reemplaza al formulario: "Atrás" no vuelve a él.
class ReportSentScreen extends StatelessWidget {
  final MyReport report;

  const ReportSentScreen({super.key, required this.report});

  @override
  Widget build(BuildContext context) {
    return BsFormScaffold(
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const SizedBox(height: 24),
          const Center(child: BsStatusIcon(kind: BsStatusKind.success)),
          const SizedBox(height: 16),
          const BsPageHeading(
            title: 'Aviso recibido',
            subtitle: 'En «Mis avisos» puedes ver cómo va tu aviso.',
            align: TextAlign.center,
          ),
          const SizedBox(height: 16),
          SurfaceCard(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        report.code,
                        style: AppTextStyles.strong.copyWith(fontSize: 16),
                      ),
                    ),
                    BsStatusChip(
                      label: report.status.residentLabel,
                      tone: BsTone.info,
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(report.data.title, style: AppTextStyles.body),
                const SizedBox(height: 6),
                Text(
                  formatReportDateTime(report.createdAt),
                  style: AppTextStyles.helper,
                ),
                const Divider(height: 17, color: AppColors.border),
                const Text(
                  'Guarda el código del aviso. Con él podrás buscarlo más '
                  'tarde.',
                  style: AppTextStyles.helper,
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          const BsAlert(
            tone: BsTone.warning,
            title: 'Aún no está en revisión',
            message:
                'Recibimos tu aviso. Eso no significa que ya se esté '
                'atendiendo.',
          ),
          const SizedBox(height: 16),
          const Text(
            'Solo el personal autorizado ve el lugar exacto y los archivos.',
            textAlign: TextAlign.center,
            style: AppTextStyles.helper,
          ),
        ],
      ),
      actions: [
        BsButton(
          label: 'Ver mis avisos',
          // MOR-REP 14 llega en la siguiente tarea.
          onPressed: () => UiFeedback.showInDevelopment(context, 'Mis avisos'),
        ),
        BsButton.text(
          label: 'Volver al inicio',
          onPressed: () => AppNavigator.toHome(context),
        ),
      ],
    );
  }
}
