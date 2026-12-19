import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/alerta_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/reportes/report_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// MOR-REP 37 · Alertas recibidas.
class AlertsScreen extends StatefulWidget {
  const AlertsScreen({super.key});

  @override
  State<AlertsScreen> createState() => _AlertsScreenState();
}

class _AlertsScreenState extends State<AlertsScreen> {
  /// `null` si no se pudieron cargar.
  List<ResidentAlert>? _alerts;
  bool _loading = true;
  bool _started = false;
  bool _onlyUnread = false;

  /// Alerta que se está marcando como leída.
  String? _busyId;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    List<ResidentAlert>? alerts;
    try {
      alerts = await AppScope.of(context).reportes.alerts();
    } on NetworkException {
      alerts = null;
    }
    if (!mounted) return;
    setState(() {
      _alerts = alerts;
      _loading = false;
    });
  }

  Future<void> _open(ResidentAlert alert) async {
    var current = alert;
    if (!alert.isRead) {
      setState(() => _busyId = alert.id);
      try {
        current = await AppScope.of(context).reportes.markAlertRead(alert.id);
      } on NetworkException {
        if (!mounted) return;
        setState(() => _busyId = null);
        ScaffoldMessenger.of(context)
          ..hideCurrentSnackBar()
          ..showSnackBar(
            const SnackBar(
              content: Text(
                'No pudimos marcarla como leída. Revisa tu conexión.',
              ),
            ),
          );
        return;
      }
      if (!mounted) return;
      setState(() {
        _busyId = null;
        _alerts = [for (final a in _alerts!) a.id == current.id ? current : a];
      });
    }
    switch (alert.kind) {
      case AlertKind.emergencia when !alert.isRead:
        AppNavigator.toAlertRead(context, current);
      case AlertKind.emergencia:
        // MOR-REP 38 llega con las emergencias.
        UiFeedback.showInDevelopment(context, 'Detalle de emergencia');
      case AlertKind.seguimiento:
        AppNavigator.toReportTracking(context, alert.refCode!);
      case AlertKind.barrio:
        showBsFormSheet<void>(
          context,
          title: alert.title,
          subtitle: _meta(alert),
          builder: (_) => Text(alert.message, style: AppTextStyles.body),
        );
    }
  }

  static String _meta(ResidentAlert a) =>
      '${formatReportShortTime(a.at)} · ${a.visibility}';

  @override
  Widget build(BuildContext context) {
    final alerts = _alerts;
    final unread = alerts?.where((a) => !a.isRead).length ?? 0;
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Alertas'),
      bottomNavigation: const AppBottomNav(active: AppNavItem.alerts),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          BsPageHeading(
            title: 'Alertas recibidas',
            subtitle: alerts == null
                ? null
                : '$unread sin leer de ${alerts.length} alertas',
          ),
          const SizedBox(height: 16),
          if (_loading)
            const BsStateView.loading(
              title: 'Cargando tus alertas',
              message: 'Esto puede tardar unos segundos.',
            )
          else if (alerts == null)
            BsStateView.error(
              title: 'No pudimos cargar tus alertas',
              message: 'Revisa tu conexión e inténtalo de nuevo.',
              onPrimary: _load,
            )
          else
            ..._list(alerts, unread),
        ],
      ),
      actions: [
        BsButton.outline(
          label: 'Configurar alertas',
          onPressed: () => AppNavigator.toAlertPreferences(context),
        ),
        const Text(
          'No compartas nombres ni direcciones de otras personas.',
          style: AppTextStyles.helper,
        ),
      ],
    );
  }

  List<Widget> _list(List<ResidentAlert> alerts, int unread) {
    final visible = _onlyUnread
        ? alerts.where((a) => !a.isRead).toList()
        : alerts;
    return [
      BsSegmented<bool>(
        options: const [false, true],
        selected: _onlyUnread,
        optionLabel: (v) =>
            v ? 'Sin leer · $unread' : 'Todas · ${alerts.length}',
        onChanged: (v) => setState(() => _onlyUnread = v),
      ),
      const SizedBox(height: 16),
      if (visible.isEmpty)
        BsStateView.empty(
          title: _onlyUnread
              ? 'No tienes alertas sin leer'
              : 'No tienes alertas',
          message: _onlyUnread
              ? 'Puedes ver las anteriores en «Todas».'
              : 'Cuando haya novedades, las verás aquí.',
        ),
      for (final (i, alert) in visible.indexed) ...[
        if (i > 0) const SizedBox(height: 16),
        _AlertCard(
          alert: alert,
          meta: _meta(alert),
          busy: _busyId == alert.id,
          onTap: _busyId == null ? () => _open(alert) : null,
        ),
      ],
    ];
  }
}

class _AlertCard extends StatelessWidget {
  final ResidentAlert alert;
  final String meta;
  final bool busy;
  final VoidCallback? onTap;

  const _AlertCard({
    required this.alert,
    required this.meta,
    required this.busy,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            '${alert.isRead ? 'Leída' : 'Sin leer'} · ${alert.kind.label}'
                .toUpperCase(),
            style: AppTextStyles.eyebrow.copyWith(
              color: alert.isRead
                  ? AppColors.textMuted
                  : alert.kind == AlertKind.emergencia
                  ? AppColors.danger
                  : null,
            ),
          ),
          const SizedBox(height: 6),
          Text(
            alert.refCode == null
                ? alert.title
                : '${alert.refCode} · ${alert.title}',
            style: AppTextStyles.strong.copyWith(fontSize: 16),
          ),
          const SizedBox(height: 6),
          Text(
            alert.message,
            style: AppTextStyles.secondary.copyWith(color: AppColors.text),
          ),
          const SizedBox(height: 6),
          Text(meta, style: AppTextStyles.helper),
          const SizedBox(height: 8),
          BsButton.outline(
            label: switch (alert.kind) {
              AlertKind.emergencia =>
                alert.isRead ? 'Ver emergencia' : 'Marcar como leída',
              AlertKind.seguimiento => 'Ver historial',
              AlertKind.barrio => 'Ver aviso',
            },
            loading: busy,
            onPressed: onTap,
          ),
        ],
      ),
    );
  }
}
