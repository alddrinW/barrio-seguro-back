import 'package:material_ui/material_ui.dart';

import '../../models/mi_emergencia_models.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/reportes/report_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// MOR-REP 36 · Emergencia registrada. "Atrás" vuelve a Inicio.
class EmergencyRegisteredScreen extends StatelessWidget {
  final MyEmergency emergency;

  const EmergencyRegisteredScreen({super.key, required this.emergency});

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
            title: 'Emergencia registrada',
            subtitle:
                'Se guardó el registro. Aún no se confirma que la ayuda esté '
                'en camino.',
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
                        emergency.code,
                        style: AppTextStyles.strong.copyWith(fontSize: 16),
                      ),
                    ),
                    const BsStatusChip(label: 'Registrada', tone: BsTone.info),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  'Emergencia en Jipiro · '
                  '${formatReportDateTime(emergency.createdAt)}',
                  style: AppTextStyles.helper,
                ),
                const Divider(height: 17, color: AppColors.border),
                Text(
                  'Lugar: ${emergency.place} · Solo para autoridades',
                  style: AppTextStyles.secondary.copyWith(
                    color: AppColors.text,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          const BsAlert(
            tone: BsTone.info,
            title: 'Sigue el registro en tus alertas',
            message: 'Lo encuentras en «Alertas recibidas».',
          ),
          const SizedBox(height: 16),
          const Emergency911Card(),
        ],
      ),
      actions: [
        BsButton(
          label: 'Ver emergencia',
          onPressed: () =>
              AppNavigator.toEmergencyDetail(context, emergency.code),
        ),
        BsButton.text(
          label: 'Volver al inicio',
          onPressed: () => AppNavigator.toHome(context),
        ),
      ],
    );
  }
}
