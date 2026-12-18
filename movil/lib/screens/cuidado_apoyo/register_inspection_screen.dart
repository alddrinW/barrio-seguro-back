import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../data/repositories/cuidado_apoyo_repository.dart';
import '../../models/cuidado_apoyo_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import 'cuidado_apoyo_widgets.dart';

/// ADM-CUID 22 · Registrar inspección con modales
/// "Confirmar inspección privada" y "Comprobante de inspección".
class RegisterInspectionScreen extends StatefulWidget {
  final String watchCode;

  const RegisterInspectionScreen({super.key, required this.watchCode});

  @override
  State<RegisterInspectionScreen> createState() =>
      _RegisterInspectionScreenState();
}

class _RegisterInspectionScreenState extends State<RegisterInspectionScreen> {
  final _watchCodeCtrl = TextEditingController();
  final _inspectorCtrl = TextEditingController();
  final _visitedAt = TextEditingController(text: '27 nov 2026 · 10:30');
  final _reviewedArea = TextEditingController(text: 'Perímetro exterior');
  final _findings = TextEditingController();
  final _nextReview = TextEditingController(text: '27 nov 2026 · Turno noche');

  final _visitedFocus = FocusNode();
  final _areaFocus = FocusNode();
  final _findingsFocus = FocusNode();

  InspectionResult _result = InspectionResult.sinNovedades;
  String? _photoLabel;
  WatchRequest? _watch;
  bool _hasDraft = false;
  bool _loading = true;
  bool _loadError = false;
  bool _savingDraft = false;
  String? _visitedError;
  String? _areaError;
  String? _findingsError;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_loading && _watch == null && !_loadError) _load();
  }

  @override
  void dispose() {
    _watchCodeCtrl.dispose();
    _inspectorCtrl.dispose();
    _visitedAt.dispose();
    _reviewedArea.dispose();
    _findings.dispose();
    _nextReview.dispose();
    _visitedFocus.dispose();
    _areaFocus.dispose();
    _findingsFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _loadError = false;
    });
    try {
      final repo = AppScope.of(context).cuidadoApoyo;
      final watch = await repo.watchDetail(widget.watchCode);
      final draft = await repo.inspectionDraft(widget.watchCode);
      if (!mounted) return;
      _watch = watch;
      _watchCodeCtrl.text = watch.code;
      _inspectorCtrl.text = '$_inspectorCode · Sesión actual';
      if (draft != null) {
        _hasDraft = true;
        _visitedAt.text = draft.visitedAt;
        _result = draft.result;
        _reviewedArea.text = draft.reviewedArea;
        _findings.text = draft.findings;
        _photoLabel = draft.evidencePhotoLabel;
        _nextReview.text = draft.nextReview;
      }
      setState(() => _loading = false);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _loadError = true;
      });
    }
  }

  String get _inspectorCode => _watch?.assignedAgentCode ?? 'POL-001';

  WatchInspection _buildDraft() {
    return WatchInspection(
      code: '',
      watchCode: widget.watchCode,
      inspectorCode: _inspectorCode,
      visitedAt: _visitedAt.text.trim(),
      result: _result,
      reviewedArea: _reviewedArea.text.trim(),
      findings: _findings.text.trim(),
      evidencePhotoLabel: _photoLabel,
      nextReview: _nextReview.text.trim(),
    );
  }

  bool _validate() {
    final vErr = Validators.requiredText(
      _visitedAt.text,
      'Indica la fecha y hora de la visita.',
    );
    final aErr = Validators.requiredText(
      _reviewedArea.text,
      'Indica qué área revisaste.',
    );
    final fErr = Validators.requiredText(
      _findings.text,
      'Describe qué encontraste durante la inspección.',
    );
    setState(() {
      _visitedError = vErr;
      _areaError = aErr;
      _findingsError = fErr;
    });
    if (vErr != null) {
      _visitedFocus.requestFocus();
      return false;
    }
    if (aErr != null) {
      _areaFocus.requestFocus();
      return false;
    }
    if (fErr != null) {
      _findingsFocus.requestFocus();
      return false;
    }
    return true;
  }

  Future<void> _saveDraft() async {
    setState(() => _savingDraft = true);
    try {
      await AppScope.of(context).cuidadoApoyo
          .saveInspectionDraft(_buildDraft());
      if (!mounted) return;
      setState(() {
        _savingDraft = false;
        _hasDraft = true;
      });
      showCuidadoSnack(context, 'Borrador de inspección guardado.');
    } on NetworkException {
      if (!mounted) return;
      setState(() => _savingDraft = false);
      showCuidadoSnack(context, 'No pudimos guardar el borrador.');
    }
  }

  Future<void> _openConfirmModal() async {
    if (!_validate() || _watch == null) return;
    final saved = await showBsFormSheet<WatchInspection>(
      context,
      title: 'Confirmar inspección privada',
      builder: (_) => _ConfirmInspectionSheet(inspection: _buildDraft()),
    );
    if (saved != null && mounted) {
      await showBsFormSheet<void>(
        context,
        title: 'Comprobante de inspección',
        subtitle: '${saved.code} · ${saved.watchCode} · ${saved.visitedAt}',
        builder: (_) => _InspectionReceiptSheet(inspection: saved),
      );
      if (mounted) Navigator.of(context).pop(true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final watch = _watch;
    final subtitle = watch == null
        ? widget.watchCode
        : '${watch.code} · Vigilancia ${watch.status.label.toLowerCase()} · $_inspectorCode';

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const BsTopBar(title: 'Registrar inspección'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Align(
                      alignment: Alignment.centerLeft,
                      child: BsStatusChip(
                        label: 'Inspector asignado · Acceso reservado',
                        tone: BsTone.info,
                      ),
                    ),
                    const SizedBox(height: 10),
                    BsPageHeading(
                      title: 'Registrar inspección',
                      subtitle: subtitle,
                    ),
                    const SizedBox(height: 16),
                    if (_loading)
                      const BsStateView.loading(
                        title: 'Cargando visita',
                        message: 'Obteniendo los datos de la vigilancia.',
                      )
                    else if (_loadError)
                      BsStateView.error(
                        title: 'No pudimos cargar la visita',
                        message: 'Revisa tu conexión e inténtalo de nuevo.',
                        onPrimary: _load,
                      )
                    else
                      ..._formBody(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _formBody() {
    final watch = _watch!;
    final canRegister =
        watch.holderAuthActive && watch.status == WatchStatus.activa;

    return [
      if (_hasDraft) ...[
        const BsAlert(
          tone: BsTone.info,
          title: 'Borrador recuperado',
          message: 'Continuando con el borrador guardado anteriormente.',
        ),
        const SizedBox(height: 16),
      ],
      if (!canRegister) ...[
        const BsAlert(
          tone: BsTone.warning,
          title: 'Registro restringido',
          message: 'Solo puedes registrar visitas asignadas mientras tu permiso esté vigente.',
        ),
        const SizedBox(height: 16),
      ],
      CuidadoSectionCard(
        title: 'Datos de la visita',
        children: [
          BsTextField(
            label: 'Solicitud',
            required: true,
            locked: true,
            controller: _watchCodeCtrl,
          ),
          const SizedBox(height: 12),
          BsTextField(
            label: 'Inspector',
            locked: true,
            controller: _inspectorCtrl,
          ),
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('inspection-visited-at'),
            label: 'Fecha y hora',
            required: true,
            controller: _visitedAt,
            focusNode: _visitedFocus,
            error: _visitedError,
          ),
          const SizedBox(height: 12),
          BsSelect<InspectionResult>(
            key: const Key('inspection-result'),
            label: 'Resultado',
            required: true,
            value: _result,
            options: InspectionResult.values,
            optionLabel: (r) => r.label,
            onChanged: (v) => setState(() => _result = v ?? _result),
          ),
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('inspection-area'),
            label: 'Qué revisaste',
            required: true,
            controller: _reviewedArea,
            focusNode: _areaFocus,
            error: _areaError,
          ),
        ],
      ),
      const SizedBox(height: 16),
      CuidadoSectionCard(
        title: 'Qué encontraste *',
        children: [
          BsTextField(
            key: const Key('inspection-findings'),
            label: 'Observaciones de la visita',
            controller: _findings,
            focusNode: _findingsFocus,
            error: _findingsError,
            minLines: 3,
            maxLines: 5,
            hint: 'Puertas y ventanas sin señales visibles de alteración. Recorrido exterior completo.',
          ),
        ],
      ),
      const SizedBox(height: 16),
      CuidadoSectionCard(
        title: 'Evidencia (opcional)',
        children: [
          const Text(
            'Solo adjunta fotos con permiso.',
            style: AppTextStyles.secondary,
          ),
          const SizedBox(height: 10),
          if (_photoLabel == null)
            BsButton.outline(
              label: 'Adjuntar foto con permiso',
              onPressed: () => setState(
                () => _photoLabel = 'evidencia_perimetro_exterior.jpg',
              ),
            )
          else ...[
            BsAlert(
              tone: BsTone.info,
              title: 'Evidencia adjunta',
              message: _photoLabel,
            ),
            const SizedBox(height: 8),
            BsButton.text(
              label: 'Quitar foto',
              onPressed: () => setState(() => _photoLabel = null),
            ),
          ],
        ],
      ),
      const SizedBox(height: 16),
      SurfaceCard(
        padding: const EdgeInsets.all(16),
        child: BsTextField(
          key: const Key('inspection-next-review'),
          label: 'Siguiente revisión',
          controller: _nextReview,
          hint: '27 nov 2026 · Turno noche',
        ),
      ),
      const SizedBox(height: 16),
      const BsNoteCard(
        title: 'Visita privada',
        message:
            'Solo el solicitante y las personas autorizadas podrán ver la visita y sus fotos. '
            'Corrige un registro guardado añadiendo otra nota.',
      ),
      const SizedBox(height: 12),
      const Text(
        'Solo puedes registrar visitas asignadas mientras tu permiso esté vigente.',
        style: AppTextStyles.secondary,
      ),
      const SizedBox(height: 16),
      BsButton(label: 'Revisar y registrar', onPressed: _openConfirmModal),
      const SizedBox(height: 8),
      BsButton.outline(
        label: 'Guardar borrador',
        loading: _savingDraft,
        onPressed: _saveDraft,
      ),
      const SizedBox(height: 8),
      BsButton.outline(
        label: 'Cancelar',
        onPressed: () => Navigator.of(context).maybePop(),
      ),
    ];
  }
}

class _ConfirmInspectionSheet extends StatefulWidget {
  final WatchInspection inspection;

  const _ConfirmInspectionSheet({required this.inspection});

  @override
  State<_ConfirmInspectionSheet> createState() =>
      _ConfirmInspectionSheetState();
}

class _ConfirmInspectionSheetState extends State<_ConfirmInspectionSheet> {
  bool _confirmed = false;
  String? _confirmError;
  String? _submitError;
  bool _saving = false;

  Future<void> _submit() async {
    if (!_confirmed) {
      setState(() {
        _confirmError = 'Confirma que revisaste la visita y quién puede verla.';
      });
      return;
    }
    setState(() {
      _saving = true;
      _confirmError = null;
      _submitError = null;
    });
    try {
      final saved = await AppScope.of(context).cuidadoApoyo
          .registerInspection(widget.inspection);
      if (mounted) Navigator.of(context).pop(saved);
    } on ExpiredPermissionException catch (e) {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _submitError = e.message;
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _submitError =
            'No pudimos conectar. Conserva el borrador e inténtalo de nuevo.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final i = widget.inspection;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (_submitError != null) ...[
          BsAlert(
            tone: BsTone.error,
            title: 'No se pudo registrar',
            message: _submitError,
          ),
          const SizedBox(height: 12),
        ],
        CuidadoLockCard(
          title: '${i.watchCode} · ${i.inspectorCode}',
          message: '${i.visitedAt} · ${i.result.label} · ${i.reviewedArea}.',
        ),
        const SizedBox(height: 8),
        BsCheckbox(
          value: _confirmed,
          label: 'Revisé la visita y quién puede verla.',
          error: _confirmError,
          onChanged: _saving
              ? null
              : (v) => setState(() {
                  _confirmed = v;
                  _confirmError = null;
                }),
        ),
        const SizedBox(height: 8),
        const Text(
          'Si no se guarda, conserva el borrador y vuelve a intentarlo.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Registrar inspección',
          icon: Icons.check_rounded,
          loading: _saving,
          onPressed: _submit,
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Volver',
          onPressed: _saving ? null : () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

class _InspectionReceiptSheet extends StatelessWidget {
  final WatchInspection inspection;

  const _InspectionReceiptSheet({required this.inspection});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        BsAlert(
          tone: BsTone.success,
          title: 'Inspección registrada correctamente',
          message:
              '${inspection.code} · ${inspection.watchCode} · ${inspection.visitedAt}',
        ),
        const SizedBox(height: 12),
        SurfaceCard(
          child: Column(
            children: [
              InfoRow(
                label: 'Inspector',
                value: '${inspection.inspectorCode} · Sesión autorizada',
                showDivider: true,
              ),
              InfoRow(
                label: 'Resultado',
                value:
                    '${inspection.result.label} · ${inspection.reviewedArea}',
                showDivider: true,
              ),
              InfoRow(
                label: 'Observación',
                value: inspection.findings,
                showDivider: true,
              ),
              InfoRow(
                label: 'Siguiente revisión',
                value: inspection.nextReview.isEmpty
                    ? 'No programada'
                    : inspection.nextReview,
                showDivider: false,
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        CuidadoLockCard(
          title: 'Trazabilidad conservada',
          message:
              'Este registro no se edita. Cualquier aclaración se añade como entrada vinculada a ${inspection.code}.',
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Volver a mis asignaciones',
          onPressed: () => Navigator.of(context).pop(),
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Ver historial de vigilancia',
          onPressed: () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}
