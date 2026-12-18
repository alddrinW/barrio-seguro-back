import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/cuidado_apoyo_models.dart';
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
import 'cuidado_apoyo_widgets.dart';

enum _LoadState { loading, error, ready }

const List<String?> _agentFilterOptions = [
  null,
  'Sin asignar',
  'POL-001',
  'POL-002',
];

/// ADM-CUID 20 · Solicitudes de vigilancia.
class WatchRequestsScreen extends StatefulWidget {
  const WatchRequestsScreen({super.key});

  @override
  State<WatchRequestsScreen> createState() => _WatchRequestsScreenState();
}

class _WatchRequestsScreenState extends State<WatchRequestsScreen> {
  final _search = TextEditingController();
  final _searchFocus = FocusNode();
  WatchFilter _filter = const WatchFilter();
  int _page = 1;
  _LoadState _state = _LoadState.loading;
  WatchCounts? _counts;
  WatchPage? _result;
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
    final repo = AppScope.of(context).cuidadoApoyo;
    setState(() => _state = _LoadState.loading);
    try {
      final counts = await repo.watchCounts();
      final page = await repo.listWatchRequests(_filter, page: _page);
      if (!mounted || request != _request) return;
      setState(() {
        _counts = counts;
        _result = page;
        _page = page.page;
        _state = _LoadState.ready;
      });
    } on NetworkException {
      if (!mounted || request != _request) return;
      setState(() => _state = _LoadState.error);
    }
  }

  void _apply(WatchFilter next) {
    _filter = next;
    _page = 1;
    _load();
  }

  void _clear() {
    _search.clear();
    _apply(const WatchFilter());
  }

  Future<void> _openDetail(String code) async {
    final changed = await AppNavigator.toWatchDetail(context, code);
    if (changed == true && mounted) _load();
  }

  @override
  Widget build(BuildContext context) {
    final counts = _counts;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const BsTopBar(title: 'Solicitudes de vigilancia'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Align(
                      alignment: Alignment.centerLeft,
                      child: BsStatusChip(
                        label: 'Coordinación · Acceso reservado',
                        tone: BsTone.info,
                      ),
                    ),
                    const SizedBox(height: 10),
                    const BsPageHeading(
                      title: 'Solicitudes de vigilancia',
                      subtitle: 'Solo solicitudes autorizadas',
                    ),
                    const SizedBox(height: 16),
                    if (counts != null) ...[
                      SurfaceCard(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '${counts.activas} activas · ${counts.porAsignar} por asignar',
                              style: AppTextStyles.section,
                            ),
                            const SizedBox(height: 4),
                            Text(
                              counts.finalizadas == 1
                                  ? '1 finalizada'
                                  : '${counts.finalizadas} finalizadas',
                              style: AppTextStyles.secondary,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                    ],
                    BsTextField(
                      key: const Key('watch-search'),
                      label: 'Buscar por código',
                      hint: 'Buscar solicitud',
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
                    const SizedBox(height: 12),
                    BsSelect<WatchStatus?>(
                      key: const Key('watch-status-filter'),
                      label: 'Estado',
                      value: _filter.status,
                      options: const [null, ...WatchStatus.values],
                      optionLabel: (s) => s?.label ?? 'Todos',
                      onChanged: (v) =>
                          _apply(_filter.copyWith(status: () => v)),
                    ),
                    const SizedBox(height: 12),
                    BsSelect<String?>(
                      key: const Key('watch-agent-filter'),
                      label: 'Agente',
                      value: _filter.agentFilter,
                      options: _agentFilterOptions,
                      optionLabel: (a) => a ?? 'Coordinación autorizada',
                      onChanged: (v) =>
                          _apply(_filter.copyWith(agentFilter: () => v)),
                    ),
                    const SizedBox(height: 16),
                    ..._body(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _body() {
    switch (_state) {
      case _LoadState.loading:
        return const [
          BsStateView.loading(
            title: 'Cargando solicitudes',
            message: 'Tus filtros se mantienen mientras consultamos las solicitudes.',
          ),
        ];
      case _LoadState.error:
        return [
          BsStateView.error(
            title: 'No pudimos cargar las solicitudes',
            message: 'Revisa tu conexión e inténtalo de nuevo. No se actualizó ningún registro.',
            onPrimary: _load,
            secondaryLabel: 'Volver',
            onSecondary: () => Navigator.of(context).maybePop(),
          ),
        ];
      case _LoadState.ready:
        final page = _result!;
        if (page.items.isEmpty) {
          return [
            BsStateView.empty(
              title: 'No hay solicitudes con estos filtros',
              message: 'Cambia el estado o limpia los filtros para ampliar la búsqueda.',
              primaryLabel: 'Limpiar filtros',
              onPrimary: _clear,
              secondaryLabel: 'Cambiar búsqueda',
              onSecondary: () => _searchFocus.requestFocus(),
            ),
          ];
        }
        final from = (page.page - 1) * 4 + 1;
        final to = from + page.items.length - 1;
        return [
          for (final w in page.items) ...[
            _WatchCard(watch: w, onTap: () => _openDetail(w.code)),
            const SizedBox(height: 12),
          ],
          Semantics(
            liveRegion: true,
            child: Text(
              'Mostrando $from–$to de ${page.total} solicitudes · Página ${page.page} de ${page.pageCount}',
              style: AppTextStyles.secondary,
            ),
          ),
          const SizedBox(height: 12),
          CuidadoPagination(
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
          const SizedBox(height: 16),
          const BsNoteCard(
            title: 'Acceso privado',
            message:
                'Solo el equipo autorizado por el titular puede ver detalles. '
                'El resto de la directiva solo ve totales, sin nombres, fechas ni direcciones.',
          ),
        ];
    }
  }
}

class _WatchCard extends StatelessWidget {
  final WatchRequest watch;
  final VoidCallback onTap;

  const _WatchCard({required this.watch, required this.onTap});

  String get _actionLabel {
    switch (watch.status) {
      case WatchStatus.pendiente:
      case WatchStatus.correccion:
        return 'Asignar';
      case WatchStatus.finalizada:
      case WatchStatus.rechazada:
        return 'Ver historial';
      case WatchStatus.activa:
        return 'Ver solicitud';
    }
  }

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  watch.code,
                  style: AppTextStyles.strong.copyWith(fontSize: 16),
                ),
              ),
              BsStatusChip(
                label: watch.status.label,
                tone: watchStatusTone(watch.status),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(watch.subtitleSummary, style: AppTextStyles.secondary),
          const SizedBox(height: 12),
          BsButton.outline(label: _actionLabel, onPressed: onTap),
        ],
      ),
    );
  }
}
