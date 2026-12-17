import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/seguridad_gestion_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/seguridad_gestion/moradores_widgets.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

enum _LoadState { loading, error, ready }

/// ADM-SEG · Validar moradores (directiva).
class ValidarMoradoresScreen extends StatefulWidget {
  const ValidarMoradoresScreen({super.key});

  @override
  State<ValidarMoradoresScreen> createState() => _ValidarMoradoresScreenState();
}

class _ValidarMoradoresScreenState extends State<ValidarMoradoresScreen> {
  final _search = TextEditingController();
  final _searchFocus = FocusNode();

  ResidentFilter _applied = const ResidentFilter.defaults();
  ResidentRequestStatus? _draftStatus = ResidentRequestStatus.pendiente;
  VerificationState? _draftVerification = VerificationState.pendiente;
  String? _draftSector;
  bool? _draftHasFamily;

  int _page = 1;
  _LoadState _state = _LoadState.loading;
  ResidentRequestPage? _result;
  int _requestToken = 0;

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
    final token = ++_requestToken;
    final repo = AppScope.of(context).seguridadGestion;
    setState(() => _state = _LoadState.loading);
    try {
      final page = await repo.listResidentRequests(_applied, page: _page);
      if (!mounted || token != _requestToken) return;
      setState(() {
        _result = page;
        _page = page.page;
        _state = _LoadState.ready;
      });
    } on NetworkException {
      if (!mounted || token != _requestToken) return;
      setState(() => _state = _LoadState.error);
    }
  }

  void _applyDraftFilters() {
    _applied = ResidentFilter(
      query: _search.text,
      status: _draftStatus,
      verification: _draftVerification,
      sector: _draftSector,
      hasFamily: _draftHasFamily,
    );
    _page = 1;
    _load();
  }

  void _applySearch() {
    _applied = _applied.copyWith(query: _search.text);
    _page = 1;
    _load();
  }

  void _clear() {
    _search.clear();
    setState(() {
      _draftStatus = null;
      _draftVerification = null;
      _draftSector = null;
      _draftHasFamily = null;
    });
    _applied = const ResidentFilter.all();
    _page = 1;
    _load();
  }

  Future<void> _openReview(ResidentRequest request) async {
    final changed = await AppNavigator.toRevisarSolicitud(context, request.id);
    if (changed == true) _load();
  }

  @override
  Widget build(BuildContext context) {
    final pendingCount = _result?.pendingCount;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const BsTopBar(title: 'Validar moradores'),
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
                      title: 'Validar moradores',
                      subtitle: pendingCount == null
                          ? null
                          : '$pendingCount solicitudes pendientes',
                    ),
                    const SizedBox(height: 16),
                    const BsAlert(
                      tone: BsTone.info,
                      title: 'Acceso reservado',
                      message:
                          'Consulta solo tu barrio. Aprobar una solicitud no concede '
                          'permisos administrativos.',
                    ),
                    const SizedBox(height: 16),
                    BsTextField(
                      key: const Key('moradores-search'),
                      label: 'Buscar morador',
                      hint: 'Buscar por nombre o correo',
                      controller: _search,
                      focusNode: _searchFocus,
                      textInputAction: TextInputAction.search,
                      onSubmitted: (_) => _applySearch(),
                      action: BsFieldAction(
                        label: 'Buscar',
                        onPressed: _applySearch,
                      ),
                    ),
                    const SizedBox(height: 16),
                    ResidentFiltersCard(
                      status: _draftStatus,
                      verification: _draftVerification,
                      sector: _draftSector,
                      hasFamily: _draftHasFamily,
                      onStatusChanged: (v) => setState(() => _draftStatus = v),
                      onVerificationChanged: (v) =>
                          setState(() => _draftVerification = v),
                      onSectorChanged: (v) => setState(() => _draftSector = v),
                      onFamilyChanged: (v) =>
                          setState(() => _draftHasFamily = v),
                      onApply: _applyDraftFilters,
                      onClear: _clear,
                    ),
                    const SizedBox(height: 20),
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
            title: 'Cargando solicitudes',
            message:
                'Tus filtros se mantienen mientras se cargan los resultados.',
          ),
        ];
      case _LoadState.error:
        return [
          BsStateView.error(
            title: 'No pudimos cargar las solicitudes',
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
              title: 'No hay solicitudes con estos filtros',
              message:
                  'Cambia el estado o limpia los filtros para ampliar la búsqueda.',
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
          Semantics(
            header: true,
            child: const Text('Solicitudes', style: AppTextStyles.section),
          ),
          const SizedBox(height: 12),
          for (final req in page.items) ...[
            ResidentRequestCard(
              request: req,
              onReview: () => _openReview(req),
            ),
            const SizedBox(height: 12),
          ],
          MoradoresPaginationCard(
            from: from,
            to: to,
            total: page.total,
            page: page.page,
            pageCount: page.pageCount,
            onPrevious: page.page > 1
                ? () {
                    _page--;
                    _load();
                  }
                : null,
            onNext: page.page < page.pageCount
                ? () {
                    _page++;
                    _load();
                  }
                : null,
          ),
        ];
    }
  }
}
