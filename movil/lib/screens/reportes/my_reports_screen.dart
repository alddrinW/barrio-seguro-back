import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/map_models.dart';
import '../../models/reporte_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/reportes/report_tracking_widgets.dart';
import '../../widgets/reportes/report_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// MOR-REP 14 · Mis avisos: lista, búsqueda y filtros.
class MyReportsScreen extends StatefulWidget {
  const MyReportsScreen({super.key});

  @override
  State<MyReportsScreen> createState() => _MyReportsScreenState();
}

class _MyReportsScreenState extends State<MyReportsScreen> {
  final _search = TextEditingController();

  MyReportsFilter _filter = const MyReportsFilter();
  MyReports? _result;
  bool _loading = true;
  bool _started = false;

  /// Descarta respuestas de búsquedas anteriores.
  int _request = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    _load();
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  /// [quiet] actualiza la lista sin reemplazarla por el estado de carga.
  Future<void> _load({bool quiet = false}) async {
    final request = ++_request;
    if (!quiet) setState(() => _loading = true);
    MyReports? result;
    try {
      result = await AppScope.of(context).reportes.myReports(_filter);
    } on NetworkException {
      if (quiet) result = _result;
    }
    if (!mounted || request != _request) return;
    setState(() {
      _result = result;
      _loading = false;
    });
  }

  void _apply({
    String? query,
    MyReportsGroup? group,
    IncidentCategory? Function()? category,
  }) {
    _filter = MyReportsFilter(
      query: query ?? _filter.query,
      group: group ?? _filter.group,
      category: category == null ? _filter.category : category(),
    );
    _load();
  }

  void _clear() {
    _search.clear();
    _filter = const MyReportsFilter();
    _load();
  }

  Future<void> _openFilters() async {
    final result = await showBsFormSheet<({IncidentCategory? category})>(
      context,
      title: 'Filtros',
      builder: (_) => _FiltersSheet(initial: _filter.category),
    );
    if (result != null) _apply(category: () => result.category);
  }

  Future<void> _create() async {
    await AppNavigator.toNewReport(context);
    if (mounted) _load(quiet: true);
  }

  Future<void> _open(MyReport report) async {
    await AppNavigator.toReportTracking(context, report.code);
    if (mounted) _load(quiet: true);
  }

  @override
  Widget build(BuildContext context) {
    final result = _result;
    return BsFormScaffold(
      // La cabecera compartida tiene alto fijo: se limita el texto ampliado.
      topBar: MediaQuery.withClampedTextScaling(
        maxScaleFactor: 1.3,
        child: const AppHeader(),
      ),
      bottomNavigation: AppBottomNav(
        active: AppNavItem.alerts,
        onAlertsTap: () {},
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          BsPageHeading(
            title: 'Mis avisos',
            subtitle: result == null
                ? null
                : '${result.total} avisos · ${result.open} abiertos',
          ),
          const SizedBox(height: 16),
          BsButton(
            label: '+ Crear aviso',
            semanticLabel: 'Crear aviso',
            variant: BsButtonVariant.accent,
            onPressed: _create,
          ),
          const SizedBox(height: 16),
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(
                child: BsTextField(
                  label: 'Buscar aviso',
                  hint: 'Código o título',
                  controller: _search,
                  textInputAction: TextInputAction.search,
                  onSubmitted: (q) => _apply(query: q),
                  onChanged: (q) {
                    if (q.isEmpty && _filter.query.isNotEmpty) _apply(query: q);
                  },
                ),
              ),
              const SizedBox(width: 8),
              BsButton.outline(
                label: _filter.category == null ? 'Filtros' : 'Filtros (1)',
                expand: false,
                onPressed: _openFilters,
              ),
            ],
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            children: [
              for (final group in MyReportsGroup.values)
                BsFilterChip(
                  label: group.label,
                  selected: _filter.group == group,
                  onTap: () => _apply(group: group),
                ),
            ],
          ),
          const SizedBox(height: 12),
          _results(),
          const SizedBox(height: 16),
          const BsAlert(
            tone: BsTone.info,
            title: 'Tus datos son privados',
            message:
                'Los vecinos no ven tus datos, archivos ni el lugar exacto.',
          ),
        ],
      ),
    );
  }

  Widget _results() {
    if (_loading) {
      return const BsStateView.loading(
        title: 'Cargando tus avisos',
        message: 'Esto puede tardar unos segundos.',
      );
    }
    final result = _result;
    if (result == null) {
      return BsStateView.error(
        title: 'No pudimos cargar tus avisos',
        message: 'Revisa tu conexión e inténtalo de nuevo.',
        onPrimary: _load,
      );
    }
    if (result.total == 0) {
      return const BsStateView.empty(
        title: 'Aún no tienes avisos',
        message: 'Cuando envíes un aviso, podrás ver aquí cómo va.',
      );
    }
    if (result.items.isEmpty) {
      return BsStateView.empty(
        title: 'No encontramos avisos',
        message: 'Prueba con otro código o título, o limpia los filtros.',
        primaryLabel: 'Limpiar filtros',
        onPrimary: _clear,
      );
    }
    return SurfaceCard(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Column(
        children: [
          for (final (i, report) in result.items.indexed) ...[
            if (i > 0)
              const Divider(
                height: 1,
                indent: 16,
                endIndent: 16,
                color: AppColors.border,
              ),
            _ReportRow(report: report, onTap: () => _open(report)),
          ],
        ],
      ),
    );
  }
}

class _ReportRow extends StatelessWidget {
  final MyReport report;
  final VoidCallback onTap;

  const _ReportRow({required this.report, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final chip = ReportStatusChip(status: report.status, short: true);
    // Con texto ampliado el estado pasa debajo del título.
    final chipBelow = MediaQuery.textScalerOf(context).scale(1) > 1.3;
    return MergeSemantics(
      child: Semantics(
        button: true,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 12, 12),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${report.code} · ${report.data.title}',
                        style: AppTextStyles.strong,
                      ),
                      const SizedBox(height: 2),
                      Text(
                        formatReportDate(report.createdAt),
                        style: AppTextStyles.helper,
                      ),
                      if (chipBelow) chip,
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                if (!chipBelow) chip,
                const SizedBox(width: 4),
                const Icon(
                  Icons.chevron_right_rounded,
                  color: AppColors.textSecondary,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _FiltersSheet extends StatefulWidget {
  final IncidentCategory? initial;

  const _FiltersSheet({required this.initial});

  @override
  State<_FiltersSheet> createState() => _FiltersSheetState();
}

class _FiltersSheetState extends State<_FiltersSheet> {
  late IncidentCategory? _category = widget.initial;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // "Todas" se representa con null.
        BsSelect<IncidentCategory?>(
          label: 'Categoría',
          value: _category,
          options: const [null, ...reportCategories],
          optionLabel: (c) => c?.residentLabel ?? 'Todas',
          onChanged: (c) => setState(() => _category = c),
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Aplicar filtros',
          onPressed: () => Navigator.of(context).pop((category: _category)),
        ),
      ],
    );
  }
}
