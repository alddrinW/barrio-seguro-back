import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/aviso_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import 'aviso_widgets.dart';

enum _LoadState { loading, error, ready }

/// ADM-SEG 02 · Gestión de avisos, con sus estados de carga, error y sin
/// resultados (1035:2852 / 2861 / 2875).
///
/// Mejora UX: buscador + chips de estado arriba y el resto de filtros en una
/// hoja ("Más filtros"), para que la lista se vea sin desplazarse.
class AvisosManagementScreen extends StatefulWidget {
  final AvisoStatus? initialStatus;

  const AvisosManagementScreen({super.key, this.initialStatus});

  @override
  State<AvisosManagementScreen> createState() => _AvisosManagementScreenState();
}

class _AvisosManagementScreenState extends State<AvisosManagementScreen> {
  final _search = TextEditingController();
  final _searchFocus = FocusNode();
  late AvisoFilter _filter = AvisoFilter(status: widget.initialStatus);
  int _page = 1;
  _LoadState _state = _LoadState.loading;
  AvisoPage? _result;
  AvisoCounts? _counts;
  int _request = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_result == null && _state == _LoadState.loading) _load();
  }

  @override
  void dispose() {
    _search.dispose();
    _searchFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final request = ++_request;
    final repo = AppScope.of(context).avisos;
    setState(() => _state = _LoadState.loading);
    try {
      final summary = await repo.summary();
      final page = await repo.list(_filter, page: _page);
      if (!mounted || request != _request) return;
      setState(() {
        _counts = summary.avisos;
        _result = page;
        _page = page.page;
        _state = _LoadState.ready;
      });
    } on NetworkException {
      if (!mounted || request != _request) return;
      setState(() => _state = _LoadState.error);
    }
  }

  void _apply(AvisoFilter filter) {
    _filter = filter;
    _page = 1;
    _load();
  }

  void _clear() {
    _search.clear();
    _apply(const AvisoFilter());
  }

  Future<void> _openFilters() async {
    final result = await showBsFormSheet<AvisoFilter>(
      context,
      title: 'Más filtros',
      builder: (_) => _FiltersSheet(initial: _filter),
    );
    if (result != null) _apply(result);
  }

  Future<void> _openDetail(Aviso aviso) async {
    final changed = await AppNavigator.toAvisoDetail(context, aviso.code);
    if (changed == true) _load();
  }

  @override
  Widget build(BuildContext context) {
    final counts = _counts;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const BsTopBar(title: 'Gestión de avisos'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Align(
                      alignment: Alignment.centerLeft,
                      child: BsStatusChip(
                        label: 'Directiva · Jipiro',
                        tone: BsTone.info,
                      ),
                    ),
                    const SizedBox(height: 10),
                    BsPageHeading(
                      title: 'Gestión de avisos',
                      subtitle: counts == null
                          ? null
                          : '${counts.total} avisos · ${counts.porValidar} por validar · '
                                '${counts.enGestion} en gestión · ${counts.atendidos} atendidos',
                    ),
                    const SizedBox(height: 16),
                    BsTextField(
                      key: const Key('avisos-search'),
                      label: 'Buscar aviso',
                      hint: 'Buscar por título o código',
                      controller: _search,
                      focusNode: _searchFocus,
                      textInputAction: TextInputAction.search,
                      onSubmitted: (q) => _apply(_filter.copyWith(query: q)),
                      action: BsFieldAction(
                        label: 'Buscar',
                        onPressed: () =>
                            _apply(_filter.copyWith(query: _search.text)),
                      ),
                    ),
                    const SizedBox(height: 8),
                    _QuickFilters(
                      filter: _filter,
                      counts: counts,
                      onStatus: (s) =>
                          _apply(_filter.copyWith(status: () => s)),
                      onMore: _openFilters,
                    ),
                    const SizedBox(height: 12),
                    ..._results(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _results() {
    switch (_state) {
      case _LoadState.loading:
        return const [
          BsStateView.loading(
            title: 'Cargando avisos',
            message:
                'Tus filtros se mantienen mientras se cargan los resultados.',
          ),
        ];
      case _LoadState.error:
        return [
          BsStateView.error(
            title: 'No pudimos cargar los avisos',
            message:
                'Revisa tu conexión. Los filtros y cambios sin enviar se conservan. '
                'No se actualizó ningún registro.',
            onPrimary: _load,
            secondaryLabel: 'Volver al resumen',
            onSecondary: () => Navigator.of(context).maybePop(),
          ),
        ];
      case _LoadState.ready:
        final page = _result!;
        if (page.items.isEmpty) {
          return [
            BsStateView.empty(
              title: 'No hay avisos con estos filtros',
              message: 'Cambia la urgencia o limpia los filtros para ampliar la búsqueda.',
              primaryLabel: 'Limpiar filtros',
              onPrimary: _clear,
              secondaryLabel: 'Cambiar búsqueda',
              onSecondary: () => _searchFocus.requestFocus(),
            ),
          ];
        }
        final from = (page.page - 1) * 5 + 1;
        final to = from + page.items.length - 1;
        return [
          Semantics(
            liveRegion: true,
            child: Text(
              'Mostrando $from–$to de ${page.total} avisos',
              style: AppTextStyles.secondary,
            ),
          ),
          const SizedBox(height: 8),
          for (final aviso in page.items) ...[
            AvisoCard(aviso: aviso, onTap: () => _openDetail(aviso)),
            const SizedBox(height: 10),
          ],
          _Pagination(
            page: page.page,
            pageCount: page.pageCount,
            onPrevious: () {
              _page--;
              _load();
            },
            onNext: () {
              _page++;
              _load();
            },
          ),
        ];
    }
  }
}

class _QuickFilters extends StatelessWidget {
  final AvisoFilter filter;
  final AvisoCounts? counts;
  final ValueChanged<AvisoStatus?> onStatus;
  final VoidCallback onMore;

  const _QuickFilters({
    required this.filter,
    required this.counts,
    required this.onStatus,
    required this.onMore,
  });

  @override
  Widget build(BuildContext context) {
    final extra = filter.extraCount;
    String label(AvisoStatus s) {
      if (s == AvisoStatus.porValidar && counts != null) {
        return '${s.label} (${counts!.porValidar})';
      }
      return s.label;
    }

    return Wrap(
      spacing: 8,
      children: [
        BsFilterChip(
          label: 'Todos',
          selected: filter.status == null,
          onTap: () => onStatus(null),
        ),
        for (final s in AvisoStatus.values)
          BsFilterChip(
            label: label(s),
            selected: filter.status == s,
            onTap: () => onStatus(filter.status == s ? null : s),
          ),
        BsFilterChip(
          label: extra == 0 ? 'Más filtros' : 'Más filtros ($extra)',
          selected: extra > 0,
          onTap: onMore,
        ),
      ],
    );
  }
}

class _FiltersSheet extends StatefulWidget {
  final AvisoFilter initial;

  const _FiltersSheet({required this.initial});

  @override
  State<_FiltersSheet> createState() => _FiltersSheetState();
}

class _FiltersSheetState extends State<_FiltersSheet> {
  late AvisoUrgency? _urgency = widget.initial.urgency;
  late String? _category = widget.initial.category;
  late String? _sector = widget.initial.sector;
  late String? _responsible = widget.initial.responsible;

  @override
  Widget build(BuildContext context) {
    // "Todas"/"Todos" se representa con null.
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        BsSelect<AvisoUrgency?>(
          label: 'Urgencia',
          value: _urgency,
          options: const [null, ...AvisoUrgency.values],
          optionLabel: (u) => u?.label ?? 'Todas',
          onChanged: (v) => setState(() => _urgency = v),
        ),
        const SizedBox(height: 16),
        BsSelect<String?>(
          label: 'Categoría',
          value: _category,
          options: const [null, ...avisoCategories],
          optionLabel: (c) => c ?? 'Todas',
          onChanged: (v) => setState(() => _category = v),
        ),
        const SizedBox(height: 16),
        BsSelect<String?>(
          label: 'Sector',
          value: _sector,
          options: const [null, ...avisoSectors],
          optionLabel: (s) => s ?? 'Todos',
          onChanged: (v) => setState(() => _sector = v),
        ),
        const SizedBox(height: 16),
        BsSelect<String?>(
          label: 'Responsable',
          value: _responsible,
          options: const [null, ...avisoResponsibles],
          optionLabel: (r) => r ?? 'Todos',
          onChanged: (v) => setState(() => _responsible = v),
        ),
        const SizedBox(height: 16),
        const BsInfoItem(label: 'Desde / hasta', value: '01–30 nov 2026'),
        const SizedBox(height: 16),
        BsButton(
          label: 'Aplicar filtros',
          onPressed: () => Navigator.of(context).pop(
            widget.initial.copyWith(
              urgency: () => _urgency,
              category: () => _category,
              sector: () => _sector,
              responsible: () => _responsible,
            ),
          ),
        ),
        const SizedBox(height: 8),
        BsButton.text(
          label: 'Limpiar filtros',
          onPressed: () => Navigator.of(context).pop(
            widget.initial.copyWith(
              urgency: () => null,
              category: () => null,
              sector: () => null,
              responsible: () => null,
            ),
          ),
        ),
      ],
    );
  }
}

class _Pagination extends StatelessWidget {
  final int page;
  final int pageCount;
  final VoidCallback onPrevious;
  final VoidCallback onNext;

  const _Pagination({
    required this.page,
    required this.pageCount,
    required this.onPrevious,
    required this.onNext,
  });

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'Página $page de $pageCount',
            textAlign: TextAlign.center,
            style: AppTextStyles.strong,
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Expanded(
                child: BsButton.outline(
                  label: 'Anterior',
                  onPressed: page > 1 ? onPrevious : null,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: BsButton.outline(
                  label: 'Siguiente',
                  onPressed: page < pageCount ? onNext : null,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
