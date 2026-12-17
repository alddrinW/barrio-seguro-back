import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/validation_rules_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/reglas_emergencias/emergencia_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// ADM-SEG 35 · Reglas de validación. Solo Presidencia guarda cambios.
class ValidationRulesScreen extends StatefulWidget {
  const ValidationRulesScreen({super.key});

  @override
  State<ValidationRulesScreen> createState() => _ValidationRulesScreenState();
}

class _ValidationRulesScreenState extends State<ValidationRulesScreen> {
  /// Reglas guardadas (referencia para saber si hay cambios).
  ValidationRules? _saved;

  /// Reglas que se están editando.
  ValidationRules? _draft;

  bool _loading = true;
  bool _loadError = false;
  bool _saving = false;
  bool _saveNetworkError = false;

  bool get _dirty =>
      _saved != null && _draft != null && !_draft!.sameValuesAs(_saved!);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_saved == null && _loading && !_loadError) _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _loadError = false;
    });
    try {
      final rules = await AppScope.of(context).emergencias.rules();
      if (!mounted) return;
      setState(() {
        _saved = rules;
        _draft = rules;
        _loading = false;
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _loadError = true;
      });
    }
  }

  void _edit(ValidationRules next) => setState(() {
    _draft = next;
    _saveNetworkError = false;
  });

  Future<void> _save() async {
    setState(() {
      _saving = true;
      _saveNetworkError = false;
    });
    try {
      final saved = await AppScope.of(context).emergencias.saveRules(_draft!);
      if (!mounted) return;
      setState(() {
        _saved = saved;
        _draft = saved;
        _saving = false;
      });
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(
          const SnackBar(
            content: Text(
              'Reglas guardadas. Se aplican a los nuevos reportes.',
            ),
          ),
        );
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _saveNetworkError = true;
      });
    }
  }

  /// Pregunta antes de perder cambios. Devuelve `true` si se descartaron.
  Future<bool> _confirmDiscard() async {
    final discard = await showBsSheet(
      context,
      title: '¿Descartar los cambios?',
      message: 'Las reglas vuelven a los valores guardados.',
      primaryLabel: 'Seguir editando',
      secondaryLabel: 'Descartar cambios',
    );
    if (discard && mounted) _edit(_saved!);
    return discard;
  }

  Future<void> _leave() async {
    if (!_dirty || await _confirmDiscard()) {
      if (mounted) Navigator.of(context).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: !_dirty,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _leave();
      },
      child: Scaffold(
        backgroundColor: AppColors.background,
        body: SafeArea(
          child: Column(
            children: [
              BsTopBar(title: 'Reglas de validación', onBack: _leave),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Align(
                        alignment: Alignment.centerLeft,
                        child: BsStatusChip(
                          label: 'Presidencia · Jipiro',
                          tone: BsTone.info,
                        ),
                      ),
                      const SizedBox(height: 10),
                      const BsPageHeading(
                        title: 'Reglas de validación',
                        subtitle:
                            'Solo Presidencia puede guardar cambios en las '
                            'reglas del barrio.',
                      ),
                      const SizedBox(height: 16),
                      if (_loading)
                        const BsStateView.loading(
                          title: 'Cargando las reglas',
                          message: 'Estamos trayendo la configuración vigente.',
                        )
                      else if (_loadError)
                        BsStateView.error(
                          title: 'No pudimos cargar las reglas',
                          message: 'Revisa tu conexión e inténtalo de nuevo.',
                          onPrimary: _load,
                        )
                      else ...[
                        _RulesForm(
                          rules: _draft!,
                          dirty: _dirty,
                          saving: _saving,
                          networkError: _saveNetworkError,
                          onChanged: _edit,
                          onSave: _save,
                          onDiscard: _confirmDiscard,
                        ),
                        const SizedBox(height: 16),
                        _HistoryCard(history: _saved!.history),
                        const SizedBox(height: 16),
                        const BsAlert(
                          tone: BsTone.info,
                          title: 'Sin cambios retroactivos',
                          message:
                              'Los cambios no afectan decisiones anteriores. '
                              'Las emergencias se gestionan por separado.',
                        ),
                      ],
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Tarjeta "Revisión de reportes" con las seis reglas y sus acciones.
class _RulesForm extends StatelessWidget {
  final ValidationRules rules;
  final bool dirty;
  final bool saving;
  final bool networkError;
  final ValueChanged<ValidationRules> onChanged;
  final VoidCallback onSave;
  final VoidCallback onDiscard;

  const _RulesForm({
    required this.rules,
    required this.dirty,
    required this.saving,
    required this.networkError,
    required this.onChanged,
    required this.onSave,
    required this.onDiscard,
  });

  @override
  Widget build(BuildContext context) {
    final enabled = !saving;
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: const Text(
              'Revisión de reportes',
              style: AppTextStyles.section,
            ),
          ),
          const SizedBox(height: 12),
          BsSelect<ReviewRequirement>(
            label: 'Revisión antes de gestionar',
            value: rules.review,
            options: ReviewRequirement.values,
            optionLabel: (v) => v.label,
            onChanged: enabled
                ? (v) => onChanged(rules.copyWith(review: v))
                : null,
          ),
          const SizedBox(height: 12),
          BsSelect<ReviewerRoles>(
            label: 'Roles revisores autorizados',
            value: rules.reviewers,
            options: ReviewerRoles.values,
            optionLabel: (v) => v.label,
            onChanged: enabled
                ? (v) => onChanged(rules.copyWith(reviewers: v))
                : null,
          ),
          const SizedBox(height: 12),
          BsSelect<DecisionReason>(
            label: 'Motivo al aprobar o rechazar',
            value: rules.reason,
            options: DecisionReason.values,
            optionLabel: (v) => v.label,
            onChanged: enabled
                ? (v) => onChanged(rules.copyWith(reason: v))
                : null,
          ),
          const SizedBox(height: 12),
          BsSelect<OverdueNotice>(
            label: 'Aviso de revisión atrasada',
            value: rules.overdue,
            options: OverdueNotice.values,
            optionLabel: (v) => v.label,
            onChanged: enabled
                ? (v) => onChanged(rules.copyWith(overdue: v))
                : null,
          ),
          const SizedBox(height: 12),
          BsSelect<HighUrgencyHandling>(
            label: 'Urgencia alta o crítica',
            value: rules.highUrgency,
            options: HighUrgencyHandling.values,
            optionLabel: (v) => v.label,
            onChanged: enabled
                ? (v) => onChanged(rules.copyWith(highUrgency: v))
                : null,
          ),
          const SizedBox(height: 12),
          BsSelect<InternalReasonVisibility>(
            label: 'Visibilidad del motivo interno',
            value: rules.internalReason,
            options: InternalReasonVisibility.values,
            optionLabel: (v) => v.label,
            onChanged: enabled
                ? (v) => onChanged(rules.copyWith(internalReason: v))
                : null,
          ),
          if (networkError) ...[
            const SizedBox(height: 12),
            const BsAlert(
              tone: BsTone.error,
              title: 'No pudimos guardar',
              message:
                  'Revisa tu conexión. Tus cambios se conservan; inténtalo '
                  'de nuevo.',
            ),
          ],
          const SizedBox(height: 16),
          BsButton(
            label: 'Guardar cambios',
            loading: saving,
            onPressed: dirty && !saving ? onSave : null,
          ),
          const SizedBox(height: 8),
          BsButton.text(
            label: 'Descartar cambios',
            onPressed: dirty && !saving ? onDiscard : null,
          ),
        ],
      ),
    );
  }
}

class _HistoryCard extends StatelessWidget {
  final List<RulesChange> history;

  const _HistoryCard({required this.history});

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Semantics(
            header: true,
            child: const Text(
              'Historial de configuración',
              style: AppTextStyles.section,
            ),
          ),
          const SizedBox(height: 4),
          for (final change in history)
            BsInfoItem(
              label: change.title,
              value: '${formatEmergenciaShort(change.at)} · ${change.author}',
            ),
        ],
      ),
    );
  }
}
