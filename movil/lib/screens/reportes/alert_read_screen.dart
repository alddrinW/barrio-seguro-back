import 'package:material_ui/material_ui.dart';

import '../../models/alerta_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/reportes/report_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// MOR-REP 39 · Alerta marcada como leída.
class AlertReadScreen extends StatelessWidget {
  final ResidentAlert alert;

  const AlertReadScreen({super.key, required this.alert});

  @override
  Widget build(BuildContext context) {
    final reader = AppScope.of(context).session.profile?.fullName;
    return BsFormScaffold(
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const SizedBox(height: 24),
          const Center(child: BsStatusIcon(kind: BsStatusKind.success)),
          const SizedBox(height: 16),
          const BsPageHeading(
            title: 'Alerta marcada como leída',
            subtitle: 'El estado de la emergencia no cambió.',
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
                        alert.id,
                        style: AppTextStyles.strong.copyWith(fontSize: 16),
                      ),
                    ),
                    const BsStatusChip(label: 'Leída', tone: BsTone.success),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  [
                    'Emergencia: ${alert.refCode}',
                    reader == null ? 'Leída' : 'Leída por $reader',
                    formatReportDateTime(alert.readAt!),
                    'Alerta privada',
                  ].join(' · '),
                  style: AppTextStyles.secondary.copyWith(
                    color: AppColors.text,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          const BsAlert(
            tone: BsTone.warning,
            title: 'Aún no hay ayuda confirmada',
            message: 'Marcar como leída no pide ayuda.',
          ),
          const SizedBox(height: 16),
          const BsAlert(
            tone: BsTone.info,
            title: '¿Dónde queda la alerta?',
            message: 'Puedes verla en «Todas», pero ya no en «Sin leer».',
          ),
        ],
      ),
      actions: [
        BsButton(
          label: 'Volver a alertas',
          onPressed: () => Navigator.of(context).pop(),
        ),
        BsButton.text(
          label: 'Ver emergencia',
          // MOR-REP 38 llega con las emergencias.
          onPressed: () =>
              UiFeedback.showInDevelopment(context, 'Detalle de emergencia'),
        ),
        BsButton(
          label: 'Llamar al 911',
          variant: BsButtonVariant.danger,
          onPressed: () => AppNavigator.toEcu911(context),
        ),
      ],
    );
  }
}
