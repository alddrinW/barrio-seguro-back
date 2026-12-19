import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/reporte_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/reportes/report_tracking_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// MOR-REP 15 y 28 a 31 · Seguimiento del aviso. Una sola pantalla: el
/// historial, el color y la explicación dependen del estado.
class ReportTrackingScreen extends StatefulWidget {
  final String code;

  const ReportTrackingScreen({super.key, required this.code});

  @override
  State<ReportTrackingScreen> createState() => _ReportTrackingScreenState();
}

class _ReportTrackingScreenState extends State<ReportTrackingScreen> {
  MyReport? _report;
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
    MyReport? report;
    try {
      report = await AppScope.of(context).reportes.detail(widget.code);
    } on NetworkException {
      report = null;
    }
    if (!mounted) return;
    setState(() {
      _report = report;
      _loading = false;
    });
  }

  Future<void> _correct(MyReport report) async {
    final corrected = await AppNavigator.toCorrectReport(context, report);
    if (corrected == null || !mounted) return;
    setState(() => _report = corrected);
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(const SnackBar(content: Text('Aviso corregido.')));
  }

  @override
  Widget build(BuildContext context) {
    final report = _report;
    return BsFormScaffold(
      topBar: BsTopBar(title: 'Aviso ${widget.code}'),
      bottomNavigation: AppBottomNav(
        active: AppNavItem.alerts,
        onAlertsTap: () => Navigator.of(context).pop(),
      ),
      body: _loading
          ? const BsStateView.loading(
              title: 'Cargando el aviso',
              message: 'Esto puede tardar unos segundos.',
            )
          : report == null
          ? BsStateView.error(
              title: 'No pudimos cargar el aviso',
              message: 'Revisa tu conexión e inténtalo de nuevo.',
              onPrimary: _load,
            )
          : _Body(report: report),
      actions: [
        if (report != null && report.canCorrect)
          BsButton(label: 'Corregir aviso', onPressed: () => _correct(report)),
        BsButton.outline(
          label: 'Volver a mis avisos',
          onPressed: () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

class _Body extends StatelessWidget {
  final MyReport report;

  const _Body({required this.report});

  @override
  Widget build(BuildContext context) {
    final d = report.data;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        BsPageHeading(title: d.title),
        const SizedBox(height: 12),
        Wrap(
          spacing: 12,
          runSpacing: 4,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            ReportStatusChip(status: report.status),
            Text(
              '${d.category!.residentLabel} · ${d.urgency!.residentLabel}',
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
                d.description,
                style: AppTextStyles.secondary.copyWith(color: AppColors.text),
              ),
              const Divider(height: 17, color: AppColors.border),
              Text(d.place, style: AppTextStyles.strong),
              const SizedBox(height: 8),
              Text(
                'Puede leerlo: ${d.audience.label}. Solo el personal '
                'autorizado ve el lugar exacto y los archivos. '
                '${d.hideName ? 'Tu nombre no es público.' : 'Los vecinos ven tu nombre.'}',
                style: AppTextStyles.helper,
              ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        Semantics(
          header: true,
          child: Text(
            'Historial del aviso',
            style: AppTextStyles.strong.copyWith(fontSize: 16),
          ),
        ),
        const SizedBox(height: 16),
        ReportHistoryCard(events: report.events),
        const SizedBox(height: 16),
        ReportStatusNote(status: report.status),
      ],
    );
  }
}
