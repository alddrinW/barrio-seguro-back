import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/mi_emergencia_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../widgets/reportes/report_tracking_widgets.dart';
import '../../widgets/reportes/report_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import 'emergency_detail_screen.dart';

/// Emergencia no confirmada: el registro no llegó por falta de conexión. No
/// tiene frame en Figma; usa el diseño del detalle de emergencia.
class EmergencyUnconfirmedScreen extends StatefulWidget {
  final String place;

  const EmergencyUnconfirmedScreen({super.key, required this.place});

  @override
  State<EmergencyUnconfirmedScreen> createState() =>
      _EmergencyUnconfirmedScreenState();
}

class _EmergencyUnconfirmedScreenState
    extends State<EmergencyUnconfirmedScreen> {
  bool _sending = false;

  Future<void> _retry() async {
    setState(() => _sending = true);
    try {
      final emergency = await AppScope.of(context).reportes
          .registerEmergency(widget.place);
      if (mounted) AppNavigator.toEmergencyRegistered(context, emergency);
    } on NetworkException {
      if (!mounted) return;
      setState(() => _sending = false);
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(
          const SnackBar(content: Text('Sigues sin conexión. Llama al 911.')),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: !_sending,
      child: BsFormScaffold(
        topBar: const BsTopBar(title: 'Emergencia no confirmada'),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const BsAlert(
              tone: BsTone.error,
              title: 'Sin internet: no se registró',
              message: 'Nadie ha recibido esta emergencia.',
            ),
            const SizedBox(height: 16),
            const Emergency911Card(),
            const SizedBox(height: 20),
            EmergencyBody(
              title: 'Emergencia sin registrar',
              chips: const [
                BsStatusChip(label: 'No confirmada', tone: BsTone.error),
              ],
              description: MyEmergency.describe(widget.place),
              place: widget.place,
              steps: const [
                ReportStep(
                  label: 'Registro de la emergencia',
                  detail: 'No se pudo enviar.',
                  state: ReportStepState.current,
                ),
                ReportStep(
                  label: 'Ayuda confirmada',
                  detail: 'Pendiente',
                  state: ReportStepState.pending,
                ),
              ],
            ),
          ],
        ),
        actions: [
          BsButton(
            label: 'Volver a intentar',
            loading: _sending,
            onPressed: _retry,
          ),
          BsButton.text(
            label: 'Volver al inicio',
            onPressed: _sending ? null : () => AppNavigator.toHome(context),
          ),
        ],
      ),
    );
  }
}
