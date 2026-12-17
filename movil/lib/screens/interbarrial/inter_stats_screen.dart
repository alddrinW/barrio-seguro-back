import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/interbarrial_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import 'interbarrial_widgets.dart';

const List<String> _months = ['Noviembre 2026', 'Octubre 2026'];

/// ADM-INT 46 · Estadísticas interbarriales. Solo totales; los grupos con
/// menos de [minGroupSize] registros no se muestran.
class InterStatsScreen extends StatefulWidget {
  const InterStatsScreen({super.key});

  @override
  State<InterStatsScreen> createState() => _InterStatsScreenState();
}

class _InterStatsScreenState extends State<InterStatsScreen> {
  String _month = _months.first;
  String? _linkId;
  List<LinkedNeighborhood> _active = const [];
  InterStats? _stats;
  bool _loading = true;
  bool _error = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_stats == null && _loading && !_error) _load();
  }

  Future<void> _load() async {
    final repo = AppScope.of(context).interbarrial;
    setState(() {
      _loading = true;
      _error = false;
    });
    try {
      final overview = await repo.overview();
      final stats = await repo.stats(month: _month, linkId: _linkId);
      if (!mounted) return;
      setState(() {
        _active = overview.links
            .where((l) => l.status == LinkStatus.vinculado)
            .toList();
        _stats = stats;
        _loading = false;
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const BsTopBar(title: 'Estadísticas'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const PresidencyTag(note: 'Totales sin datos personales'),
                    const SizedBox(height: 10),
                    const BsPageHeading(title: 'Estadísticas interbarriales'),
                    const SizedBox(height: 16),
                    BsSelect<String>(
                      label: 'Mes',
                      value: _month,
                      options: _months,
                      optionLabel: (m) => m,
                      onChanged: _loading
                          ? null
                          : (v) {
                              _month = v ?? _month;
                              _load();
                            },
                    ),
                    const SizedBox(height: 12),
                    BsSelect<String?>(
                      label: 'Barrios',
                      value: _linkId,
                      options: [null, ..._active.map((l) => l.id)],
                      optionLabel: (id) => id == null
                          ? 'Todos · ${_active.length}'
                          : _active.firstWhere((l) => l.id == id).name,
                      onChanged: _loading
                          ? null
                          : (v) {
                              _linkId = v;
                              _load();
                            },
                    ),
                    const SizedBox(height: 16),
                    if (_loading)
                      const BsStateView.loading(
                        title: 'Calculando totales',
                        message: 'Solo se cuentan alertas compartidas, sin datos personales.',
                      )
                    else if (_error)
                      BsStateView.error(
                        title: 'No pudimos cargar las estadísticas',
                        message: 'Revisa tu conexión e inténtalo de nuevo.',
                        onPrimary: _load,
                      )
                    else if (_stats!.shared == 0)
                      const BsStateView.empty(
                        title: 'Sin alertas compartidas',
                        message: 'No hay alertas compartidas en este periodo.',
                      )
                    else
                      ..._content(_stats!),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _content(InterStats s) {
    return [
      Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: _Tile(value: '${s.shared}', label: 'Alertas compartidas'),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: _Tile(
              value: '${s.resolved}',
              label: 'Alertas resueltas',
              note: '${s.resolvedPercent} % del total',
            ),
          ),
        ],
      ),
      const SizedBox(height: 16),
      _BarsCard(title: 'Alertas por categoría', bars: s.byCategory),
      const SizedBox(height: 16),
      _BarsCard(
        title: 'Alertas por barrio',
        bars: s.byNeighborhood,
        note: 'Una misma alerta puede contar en más de un barrio.',
      ),
      const SizedBox(height: 16),
      const BsAlert(
        tone: BsTone.info,
        title: 'Qué no se muestra',
        message:
            'Grupos con menos de $minGroupSize registros ni datos de ausencias o de cuidado.',
      ),
    ];
  }
}

class _Tile extends StatelessWidget {
  final String value;
  final String label;
  final String? note;

  const _Tile({required this.value, required this.label, this.note});

  @override
  Widget build(BuildContext context) {
    return MergeSemantics(
      child: SurfaceCard(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(value, style: AppTextStyles.title.copyWith(fontSize: 24)),
            const SizedBox(height: 4),
            Text(label, style: AppTextStyles.strong),
            if (note != null) Text(note!, style: AppTextStyles.helper),
          ],
        ),
      ),
    );
  }
}

class _BarsCard extends StatelessWidget {
  final String title;
  final List<StatBar> bars;
  final String? note;

  const _BarsCard({required this.title, required this.bars, this.note});

  @override
  Widget build(BuildContext context) {
    final max = bars
        .map((b) => b.count ?? 0)
        .fold<int>(0, (a, b) => a > b ? a : b);
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: Text(
              title,
              style: AppTextStyles.strong.copyWith(fontSize: 16),
            ),
          ),
          const SizedBox(height: 12),
          for (final b in bars) ...[
            Semantics(
              label: b.count == null
                  ? '${b.label}: menos de $minGroupSize, no se muestra'
                  : '${b.label}: ${b.count} alertas',
              excludeSemantics: true,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          b.label,
                          style: AppTextStyles.strong.copyWith(
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ),
                      Text(
                        b.count == null
                            ? 'Menos de $minGroupSize'
                            : '${b.count}',
                        style: AppTextStyles.secondary,
                      ),
                    ],
                  ),
                  const SizedBox(height: 6),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(4),
                    child: LinearProgressIndicator(
                      value: b.count == null || max == 0
                          ? 0
                          : b.count! / (max * 1.6),
                      minHeight: 8,
                      color: AppColors.primary,
                      backgroundColor: AppColors.border,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 12),
          ],
          if (note != null) Text(note!, style: AppTextStyles.helper),
        ],
      ),
    );
  }
}
