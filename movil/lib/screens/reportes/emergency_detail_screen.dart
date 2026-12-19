import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/mi_emergencia_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/reportes/report_tracking_widgets.dart';
import '../../widgets/reportes/report_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// MOR-REP 38 · Detalle de emergencia (morador).
class EmergencyDetailScreen extends StatefulWidget {
  final String code;

  const EmergencyDetailScreen({super.key, required this.code});

  @override
  State<EmergencyDetailScreen> createState() => _EmergencyDetailScreenState();
}

class _EmergencyDetailScreenState extends State<EmergencyDetailScreen> {
  MyEmergency? _emergency;
  bool _loading = true;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    MyEmergency? emergency;
    try {
      emergency = await AppScope.of(context).reportes.emergency(widget.code);
    } on NetworkException {
      emergency = null;
    }
    if (!mounted) return;
    setState(() {
      _emergency = emergency;
      _loading = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final e = _emergency;
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Detalle de emergencia'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_loading)
            const BsStateView.loading(
              title: 'Cargando la emergencia',
              message: 'Esto puede tardar unos segundos.',
            )
          else if (e == null)
            BsStateView.error(
              title: 'No pudimos cargar la emergencia',
              message: 'Revisa tu conexión e inténtalo de nuevo.',
              onPrimary: _load,
            )
          else
            EmergencyBody(
              title: '${e.code} · Emergencia registrada',
              chips: const [
                BsStatusChip(label: 'Privada', tone: BsTone.info),
                BsStatusChip(
                  label: 'Ayuda sin confirmar',
                  tone: BsTone.warning,
                ),
              ],
              description: e.description,
              place: e.place,
              steps: [
                ReportStep(
                  label: 'Emergencia registrada',
                  detail:
                      '${formatReportShortTime(e.createdAt)} · Se guardó el '
                      'registro.',
                  state: ReportStepState.current,
                ),
                const ReportStep(
                  label: 'Ayuda confirmada',
                  detail: 'Pendiente',
                  state: ReportStepState.pending,
                ),
              ],
            ),
          const SizedBox(height: 16),
          const Emergency911Card(),
        ],
      ),
      actions: [
        BsButton(
          label: 'Ver mis alertas',
          onPressed: () => AppNavigator.toAlerts(context),
        ),
        BsButton.text(
          label: 'Volver al inicio',
          onPressed: () => AppNavigator.toHome(context),
        ),
      ],
    );
  }
}

/// Datos e historial de una emergencia; lo comparten el detalle y
/// "Emergencia no confirmada".
class EmergencyBody extends StatelessWidget {
  final String title;
  final List<Widget> chips;
  final String description;
  final String place;
  final List<Widget> steps;

  const EmergencyBody({
    super.key,
    required this.title,
    required this.chips,
    required this.description,
    required this.place,
    required this.steps,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Semantics(
          header: true,
          child: Text(title, style: AppTextStyles.section),
        ),
        const SizedBox(height: 12),
        Wrap(spacing: 8, runSpacing: 8, children: chips),
        const SizedBox(height: 12),
        const Text(
          'Solo tú y el personal autorizado pueden ver estos datos.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 16),
        SurfaceCard(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              BsInfoItem(label: 'Descripción', value: description),
              const Divider(height: 1, color: AppColors.border),
              BsInfoItem(
                label: 'Lugar de la emergencia',
                value: '$place · Jipiro',
              ),
              const Divider(height: 1, color: AppColors.border),
              const SizedBox(height: 12),
              const Text(
                'Sin fotos ni archivos · Solo para autoridades',
                style: AppTextStyles.helper,
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Semantics(
          header: true,
          child: Text(
            'Historial',
            style: AppTextStyles.strong.copyWith(fontSize: 16),
          ),
        ),
        const SizedBox(height: 16),
        SurfaceCard(
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 4),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: steps,
          ),
        ),
      ],
    );
  }
}
