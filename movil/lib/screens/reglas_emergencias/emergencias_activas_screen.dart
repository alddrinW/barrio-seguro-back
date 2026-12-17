import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/aviso_models.dart';
import '../../models/emergencia_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../navigation/app_routes.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/reglas_emergencias/emergencia_widgets.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// ADM-SEG 36 · Emergencias activas. Prioridad según urgencia y estado.
class EmergenciasActivasScreen extends StatefulWidget {
  const EmergenciasActivasScreen({super.key});

  @override
  State<EmergenciasActivasScreen> createState() =>
      _EmergenciasActivasScreenState();
}

enum _LoadState { loading, error, ready }

class _EmergenciasActivasScreenState extends State<EmergenciasActivasScreen> {
  EmergenciaFilter _filter = const EmergenciaFilter();
  _LoadState _state = _LoadState.loading;
  EmergenciaList? _result;
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    _load();
  }

  Future<void> _load() async {
    setState(() => _state = _LoadState.loading);
    final repo = AppScope.of(context).emergencias;
    final filter = _filter;
    try {
      final result = await repo.list(filter);
      if (!mounted || filter != _filter) return;
      setState(() {
        _result = result;
        _state = _LoadState.ready;
      });
    } on NetworkException {
      if (!mounted || filter != _filter) return;
      setState(() => _state = _LoadState.error);
    }
  }

  void _apply(EmergenciaFilter filter) {
    _filter = filter;
    _load();
  }

  void _clear() => _apply(const EmergenciaFilter());

  Future<void> _openDetail(Emergencia emergencia) async {
    final changed = await AppNavigator.toEmergenciaDetail(
      context,
      emergencia.code,
    );
    if (changed == true && mounted) _load();
  }

  @override
  Widget build(BuildContext context) {
    final counts = _result?.counts;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const BsTopBar(title: 'Emergencias activas'),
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
                    const BsPageHeading(
                      title: 'Emergencias activas',
                      subtitle:
                          'Prioridad según urgencia y estado de atención.',
                    ),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: EmergenciaCountTile(
                            value: counts?.activas ?? 0,
                            label: 'Activas',
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: EmergenciaCountTile(
                            value: counts?.sinAcuse ?? 0,
                            label: 'Sin acuse',
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: EmergenciaCountTile(
                            value: counts?.enAtencion ?? 0,
                            label: 'En atención',
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    _FiltersCard(filter: _filter, onChanged: _apply),
                    const SizedBox(height: 24),
                    Semantics(
                      header: true,
                      child: const Text(
                        'Emergencias',
                        style: AppTextStyles.section,
                      ),
                    ),
                    const SizedBox(height: 12),
                    ..._results(),
                    const SizedBox(height: 16),
                    const BsAlert(
                      tone: BsTone.info,
                      title: 'Información reservada',
                      message:
                          'La lista solo muestra el sector. El detalle es '
                          'para personal autorizado.',
                    ),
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
            title: 'Cargando emergencias',
            message: 'Tus filtros se mantienen mientras se cargan.',
          ),
        ];
      case _LoadState.error:
        return [
          BsStateView.error(
            title: 'No pudimos cargar las emergencias',
            message:
                'Revisa tu conexión e inténtalo de nuevo. Si hay peligro '
                'inmediato, llama al 911.',
            onPrimary: _load,
          ),
        ];
      case _LoadState.ready:
        final items = _result!.items;
        if (items.isEmpty) {
          return [
            BsStateView.empty(
              title: 'No hay emergencias con estos filtros',
              message: 'Cambia la urgencia, el estado o el sector.',
              primaryLabel: 'Limpiar filtros',
              onPrimary: _clear,
            ),
          ];
        }
        return [
          for (final (i, e) in items.indexed) ...[
            if (i > 0) const SizedBox(height: 12),
            EmergenciaCard(emergencia: e, onReview: () => _openDetail(e)),
          ],
        ];
    }
  }
}

class _FiltersCard extends StatelessWidget {
  final EmergenciaFilter filter;
  final ValueChanged<EmergenciaFilter> onChanged;

  const _FiltersCard({required this.filter, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    // "Todas"/"Todos" se representa con null.
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: const Text('Filtros', style: AppTextStyles.strong),
          ),
          const SizedBox(height: 8),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: BsSelect<EmergenciaUrgency?>(
                  label: 'Urgencia',
                  value: filter.urgency,
                  options: const [null, ...EmergenciaUrgency.values],
                  optionLabel: (u) => u?.label ?? 'Todas',
                  onChanged: (v) => onChanged(
                    EmergenciaFilter(
                      urgency: v,
                      status: filter.status,
                      sector: filter.sector,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: BsSelect<EmergenciaStatusFilter>(
                  label: 'Estado',
                  value: filter.status,
                  options: EmergenciaStatusFilter.values,
                  optionLabel: (s) => s.label,
                  onChanged: (v) => onChanged(
                    EmergenciaFilter(
                      urgency: filter.urgency,
                      status: v ?? EmergenciaStatusFilter.activas,
                      sector: filter.sector,
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          BsSelect<String?>(
            label: 'Sector',
            value: filter.sector,
            options: const [null, ...avisoSectors],
            optionLabel: (s) => s ?? 'Todos',
            onChanged: (v) => onChanged(
              EmergenciaFilter(
                urgency: filter.urgency,
                status: filter.status,
                sector: v,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
