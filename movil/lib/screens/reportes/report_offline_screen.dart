import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/reporte_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/reportes/report_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// MOR-REP 50 · Aviso no enviado (sin conexión). El aviso queda guardado como
/// borrador y "Enviar aviso" se activa cuando vuelve la conexión.
class ReportOfflineScreen extends StatefulWidget {
  final SavedDraft saved;

  const ReportOfflineScreen({super.key, required this.saved});

  @override
  State<ReportOfflineScreen> createState() => _ReportOfflineScreenState();
}

class _ReportOfflineScreenState extends State<ReportOfflineScreen> {
  bool _online = false;
  bool _checking = false;
  bool _sending = false;

  bool get _busy => _checking || _sending;

  Future<void> _check() async {
    setState(() => _checking = true);
    var online = true;
    try {
      await AppScope.of(context).reportes.checkConnection();
    } on NetworkException {
      online = false;
    }
    if (!mounted) return;
    setState(() {
      _checking = false;
      _online = online;
    });
    if (!online) _showMessage('Sigues sin conexión. Inténtalo de nuevo.');
  }

  Future<void> _send() async {
    final reportes = AppScope.of(context).reportes;
    setState(() => _sending = true);
    try {
      final report = await reportes.submit(widget.saved.data);
      reportes.discardDraft();
      if (mounted) AppNavigator.toReportSent(context, report);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _sending = false;
        _online = false;
      });
    }
  }

  Future<void> _delete() async {
    final delete = await showBsSheet(
      context,
      title: '¿Borrar el borrador?',
      message: 'El aviso no se enviará y no podrás recuperarlo.',
      primaryLabel: 'Conservar borrador',
      secondaryLabel: 'Borrar',
    );
    if (!delete || !mounted) return;
    AppScope.of(context).reportes.discardDraft();
    Navigator.of(context).pop();
  }

  void _showMessage(String text) => ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(text)));

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: !_sending,
      child: BsFormScaffold(
        topBar: const BsTopBar(title: 'Aviso no enviado'),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _online
                ? const BsAlert(
                    tone: BsTone.success,
                    title: 'Conexión recuperada',
                    message: 'Ya puedes enviar tu aviso.',
                  )
                : const BsAlert(
                    tone: BsTone.error,
                    title: 'Sin internet: aviso no enviado',
                    message: 'Tu aviso sigue siendo un borrador.',
                  ),
            const SizedBox(height: 16),
            Semantics(
              header: true,
              child: Text(
                '¿Qué hago ahora?',
                style: AppTextStyles.strong.copyWith(fontSize: 16),
              ),
            ),
            const SizedBox(height: 12),
            Text(
              'Conéctate a internet, comprueba la conexión y vuelve a intentar '
              'el envío.',
              style: AppTextStyles.secondary.copyWith(color: AppColors.text),
            ),
            const SizedBox(height: 16),
            _DraftCard(saved: widget.saved),
            const SizedBox(height: 16),
            const BsAlert(
              tone: BsTone.info,
              title: 'Recibirás un código al enviar',
              message:
                  'No envíes el mismo aviso dos veces. Si borras los datos de '
                  'la app, podrías perder el borrador.',
            ),
            const SizedBox(height: 16),
            const Emergency911Card(),
          ],
        ),
        actions: [
          BsButton(
            label: 'Comprobar conexión',
            loading: _checking,
            onPressed: _busy ? null : _check,
          ),
          BsButton(
            label: 'Enviar aviso',
            loading: _sending,
            onPressed: _online && !_busy ? _send : null,
          ),
          BsButton.text(
            label: 'Editar borrador',
            onPressed: _busy
                ? null
                : () => AppNavigator.toEditDraft(context, widget.saved.data),
          ),
          BsButton.text(
            label: 'Borrar borrador',
            onPressed: _busy ? null : _delete,
          ),
        ],
      ),
    );
  }
}

class _DraftCard extends StatelessWidget {
  final SavedDraft saved;

  const _DraftCard({required this.saved});

  @override
  Widget build(BuildContext context) {
    final d = saved.data;
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Text(
                  d.title,
                  style: AppTextStyles.strong.copyWith(fontSize: 16),
                ),
              ),
              const SizedBox(width: 8),
              const BsStatusChip(label: 'Borrador'),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            '${saved.code} · ${formatReportDateTime(saved.savedAt)}',
            style: AppTextStyles.helper,
          ),
          const SizedBox(height: 8),
          Text(
            '${d.category!.residentLabel} · ${d.urgency!.residentLabel}',
            style: AppTextStyles.strong,
          ),
          const SizedBox(height: 8),
          Text(
            d.description,
            style: AppTextStyles.secondary.copyWith(color: AppColors.text),
          ),
          const Divider(height: 17, color: AppColors.border),
          Text(
            [
              'Lugar: ${d.place}',
              'Lo lee: ${d.audience.label}',
              d.hideName ? 'Nombre oculto' : 'Nombre visible',
              for (final f in d.files) '${f.kind.label}: ${f.name}',
            ].join(' · '),
            style: AppTextStyles.helper,
          ),
        ],
      ),
    );
  }
}
