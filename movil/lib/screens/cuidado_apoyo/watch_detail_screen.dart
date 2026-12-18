import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../data/repositories/cuidado_apoyo_repository.dart';
import '../../models/cuidado_apoyo_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import 'cuidado_apoyo_widgets.dart';

/// ADM-CUID 21 · Asignar y revisar vigilancia con modales
/// "Confirmar asignación" y "Revisar decisión".
class WatchDetailScreen extends StatefulWidget {
  final String code;

  const WatchDetailScreen({super.key, required this.code});

  @override
  State<WatchDetailScreen> createState() => _WatchDetailScreenState();
}

class _WatchDetailScreenState extends State<WatchDetailScreen> {
  final _from = TextEditingController();
  final _to = TextEditingController();
  final _visitNote = TextEditingController();
  final _fromFocus = FocusNode();
  final _noteFocus = FocusNode();

  String _agentCode = watchAgentOptions.first.code;
  WatchFrequency _frequency = WatchFrequency.porTurno;
  ContactPriority _priority = ContactPriority.normal;

  WatchRequest? _watch;
  bool _loading = true;
  bool _loadError = false;
  bool _changed = false;
  String? _fromError;
  String? _toError;
  String? _noteError;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_loading && _watch == null && !_loadError) _load();
  }

  @override
  void dispose() {
    _from.dispose();
    _to.dispose();
    _visitNote.dispose();
    _fromFocus.dispose();
    _noteFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _loadError = false;
    });
    try {
      final w = await AppScope.of(context).cuidadoApoyo
          .watchDetail(widget.code);
      if (!mounted) return;
      _applyLoaded(w);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _loadError = true;
      });
    }
  }

  void _applyLoaded(WatchRequest w) {
    _watch = w;
    _agentCode = w.assignedAgentCode ?? watchAgentOptions.first.code;
    _from.text = w.fromDateTime;
    _to.text = w.toDateTime;
    _frequency = w.frequency;
    _priority = w.priority;
    _visitNote.text = w.visitNote;
    setState(() => _loading = false);
  }

  bool _validateForm() {
    final fErr = Validators.requiredText(
      _from.text,
      'Indica la fecha y hora de inicio.',
    );
    final tErr = Validators.requiredText(
      _to.text,
      'Indica la fecha y hora de fin.',
    );
    final nErr = Validators.requiredText(
      _visitNote.text,
      'Agrega una nota de alcance para quien hará la visita.',
    );
    setState(() {
      _fromError = fErr;
      _toError = tErr;
      _noteError = nErr;
    });
    if (fErr != null) {
      _fromFocus.requestFocus();
      return false;
    }
    if (tErr != null) return false;
    if (nErr != null) {
      _noteFocus.requestFocus();
      return false;
    }
    return true;
  }

  Future<void> _openAssignConfirm() async {
    if (!_validateForm() || _watch == null) return;
    final updated = await showBsFormSheet<WatchRequest>(
      context,
      title: 'Confirmar asignación',
      builder: (_) => _ConfirmAssignSheet(
        watch: _watch!,
        agentCode: _agentCode,
        fromDateTime: _from.text.trim(),
        toDateTime: _to.text.trim(),
        frequency: _frequency,
        priority: _priority,
        visitNote: _visitNote.text.trim(),
      ),
    );
    if (updated != null && mounted) {
      _changed = true;
      _applyLoaded(updated);
      showCuidadoSnack(
        context,
        'Vigilancia ${updated.code} asignada a ${updated.assignedAgentCode}.',
      );
    }
  }

  Future<void> _openDecisionModal({required bool reject}) async {
    if (_watch == null) return;
    final updated = await showBsFormSheet<WatchRequest>(
      context,
      title: 'Revisar decisión',
      builder: (_) =>
          _ReviewDecisionSheet(watch: _watch!, initialReject: reject),
    );
    if (updated != null && mounted) {
      _changed = true;
      _applyLoaded(updated);
      showCuidadoSnack(
        context,
        updated.status == WatchStatus.rechazada
            ? 'Solicitud ${updated.code} rechazada.'
            : 'Corrección solicitada para ${updated.code}.',
      );
    }
  }

  Future<void> _openInspection() async {
    if (_watch == null) return;
    final saved = await AppNavigator.toWatchInspection(context, _watch!.code);
    if (saved == true && mounted) {
      _changed = true;
      _load();
    }
  }

  String _subtitle(WatchRequest w) {
    switch (w.status) {
      case WatchStatus.pendiente:
        return '${w.code} · Pendiente de asignación';
      case WatchStatus.activa:
        return '${w.code} · Activa · ${w.assignedAgentCode ?? ''}';
      case WatchStatus.correccion:
        return '${w.code} · Corrección solicitada';
      case WatchStatus.finalizada:
        return '${w.code} · Finalizada';
      case WatchStatus.rechazada:
        return '${w.code} · Rechazada';
    }
  }

  @override
  Widget build(BuildContext context) {
    final watch = _watch;
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) Navigator.of(context).pop(_changed);
      },
      child: Scaffold(
        backgroundColor: AppColors.background,
        body: SafeArea(
          child: Column(
            children: [
              BsTopBar(
                title: 'Asignar y revisar vigilancia',
                onBack: () => Navigator.of(context).pop(_changed),
              ),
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
                      BsPageHeading(
                        title: 'Asignar y revisar vigilancia',
                        subtitle: watch == null
                            ? widget.code
                            : _subtitle(watch),
                      ),
                      const SizedBox(height: 16),
                      if (_loading)
                        const BsStateView.loading(
                          title: 'Cargando solicitud',
                          message: 'Consultando el estado y la autorización.',
                        )
                      else if (_loadError)
                        BsStateView.error(
                          title: 'No pudimos cargar la solicitud',
                          message: 'Revisa tu conexión e inténtalo de nuevo.',
                          onPrimary: _load,
                        )
                      else
                        ..._body(watch!),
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

  List<Widget> _body(WatchRequest w) {
    final closed =
        w.status == WatchStatus.finalizada || w.status == WatchStatus.rechazada;

    return [
      if (!w.holderAuthActive) ...[
        const BsAlert(
          tone: BsTone.warning,
          title: 'Autorización no vigente',
          message: 'El permiso del titular ya no está vigente. No es posible guardar nuevas asignaciones.',
        ),
        const SizedBox(height: 16),
      ],
      CuidadoSectionCard(
        title: 'Asignación',
        children: [
          BsSelect<String>(
            key: const Key('watch-agent-select'),
            label: 'Persona asignada',
            required: true,
            value: _agentCode,
            options: [for (final a in watchAgentOptions) a.code],
            optionLabel: (code) =>
                watchAgentOptions.firstWhere((a) => a.code == code).label,
            onChanged: closed
                ? null
                : (v) => setState(() => _agentCode = v ?? _agentCode),
          ),
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('watch-from'),
            label: 'Desde',
            required: true,
            controller: _from,
            focusNode: _fromFocus,
            error: _fromError,
            enabled: !closed,
          ),
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('watch-to'),
            label: 'Hasta',
            required: true,
            controller: _to,
            error: _toError,
            enabled: !closed,
          ),
          const SizedBox(height: 12),
          BsSelect<WatchFrequency>(
            key: const Key('watch-frequency'),
            label: 'Frecuencia',
            required: true,
            value: _frequency,
            options: WatchFrequency.values,
            optionLabel: (f) => f.label,
            onChanged: closed
                ? null
                : (v) => setState(() => _frequency = v ?? _frequency),
          ),
          const SizedBox(height: 12),
          BsSelect<ContactPriority>(
            key: const Key('watch-priority'),
            label: 'Prioridad',
            required: true,
            value: _priority,
            options: ContactPriority.values,
            optionLabel: (p) => p.label,
            onChanged: closed
                ? null
                : (v) => setState(() => _priority = v ?? _priority),
          ),
        ],
      ),
      const SizedBox(height: 16),
      CuidadoSectionCard(
        title: 'Nota para quien hará la visita *',
        children: [
          BsTextField(
            key: const Key('watch-visit-note'),
            label: 'Indicaciones de alcance',
            controller: _visitNote,
            focusNode: _noteFocus,
            error: _noteError,
            enabled: !closed,
            minLines: 2,
            maxLines: 4,
            hint: 'Solo revisa desde afuera. No entres a la vivienda.',
          ),
        ],
      ),
      const SizedBox(height: 16),
      if (!closed) ...[
        BsButton(label: 'Revisar asignación', onPressed: _openAssignConfirm),
        if (w.status == WatchStatus.activa) ...[
          const SizedBox(height: 8),
          BsButton.outline(
            label: 'Registrar inspección',
            onPressed: _openInspection,
          ),
        ],
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Solicitar corrección',
          onPressed: () => _openDecisionModal(reject: false),
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Rechazar',
          onPressed: () => _openDecisionModal(reject: true),
        ),
        const SizedBox(height: 16),
      ],
      if (w.inspections.isNotEmpty) ...[
        CuidadoSectionCard(
          title: 'Inspecciones registradas',
          children: [
            for (var i = 0; i < w.inspections.length; i++) ...[
              if (i > 0) const Divider(height: 20, color: AppColors.divider),
              _InspectionItem(inspection: w.inspections[i]),
            ],
          ],
        ),
        const SizedBox(height: 16),
      ],
      CuidadoSectionCard(
        title: 'Historial de solicitud',
        children: [
          for (var i = 0; i < w.history.length; i++) ...[
            if (i > 0) const SizedBox(height: 10),
            Text(w.history[i].when, style: AppTextStyles.strong),
            const SizedBox(height: 2),
            Text(w.history[i].detail, style: AppTextStyles.secondary),
          ],
        ],
      ),
      const SizedBox(height: 16),
      const BsNoteCard(
        title: 'Autorización del titular',
        message:
            'El agente solo tendrá acceso durante el periodo autorizado. '
            'Se avisa al titular y a las personas autorizadas. Rechazar exige un motivo.',
      ),
      const SizedBox(height: 12),
      const BsNoteCard(
        title: 'Antes de asignar',
        message:
            'Si el permiso ya no está vigente, no se guarda. '
            'Solicita una nueva autorización al titular.',
      ),
      const SizedBox(height: 16),
      BsButton.outline(
        label: 'Volver a solicitudes',
        onPressed: () => Navigator.of(context).pop(_changed),
      ),
    ];
  }
}

class _InspectionItem extends StatelessWidget {
  final WatchInspection inspection;

  const _InspectionItem({required this.inspection});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          '${inspection.code} · ${inspection.result.label}',
          style: AppTextStyles.strong,
        ),
        const SizedBox(height: 2),
        Text(
          '${inspection.visitedAt} · ${inspection.inspectorCode} · ${inspection.reviewedArea}',
          style: AppTextStyles.helper,
        ),
        const SizedBox(height: 4),
        Text(inspection.findings, style: AppTextStyles.secondary),
      ],
    );
  }
}

class _ConfirmAssignSheet extends StatefulWidget {
  final WatchRequest watch;
  final String agentCode;
  final String fromDateTime;
  final String toDateTime;
  final WatchFrequency frequency;
  final ContactPriority priority;
  final String visitNote;

  const _ConfirmAssignSheet({
    required this.watch,
    required this.agentCode,
    required this.fromDateTime,
    required this.toDateTime,
    required this.frequency,
    required this.priority,
    required this.visitNote,
  });

  @override
  State<_ConfirmAssignSheet> createState() => _ConfirmAssignSheetState();
}

class _ConfirmAssignSheetState extends State<_ConfirmAssignSheet> {
  bool _confirmed = false;
  String? _confirmError;
  String? _submitError;
  bool _saving = false;

  Future<void> _submit() async {
    if (!_confirmed) {
      setState(() {
        _confirmError = 'Confirma la persona, el periodo y el alcance.';
      });
      return;
    }
    setState(() {
      _saving = true;
      _confirmError = null;
      _submitError = null;
    });
    try {
      final updated = await AppScope.of(context).cuidadoApoyo.assignWatch(
        widget.watch.code,
        agentCode: widget.agentCode,
        fromDateTime: widget.fromDateTime,
        toDateTime: widget.toDateTime,
        frequency: widget.frequency,
        priority: widget.priority,
        visitNote: widget.visitNote,
      );
      if (mounted) Navigator.of(context).pop(updated);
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
        _submitError = 'No pudimos conectar. No se guardó la asignación.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (_submitError != null) ...[
          BsAlert(
            tone: BsTone.error,
            title: 'No se pudo asignar',
            message: _submitError,
          ),
          const SizedBox(height: 12),
        ],
        CuidadoLockCard(
          title: '${widget.watch.code} · ${widget.agentCode}',
          message:
              '${widget.fromDateTime} a ${widget.toDateTime} · ${widget.frequency.label}.',
        ),
        const SizedBox(height: 12),
        const Text(
          'Solo se guardará si el titular mantiene su autorización. '
          'El acceso vence al terminar el período.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 8),
        BsCheckbox(
          value: _confirmed,
          label: 'Confirmo la persona, el periodo y el alcance.',
          error: _confirmError,
          onChanged: _saving
              ? null
              : (v) => setState(() {
                  _confirmed = v;
                  _confirmError = null;
                }),
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Confirmar asignación',
          icon: Icons.check_rounded,
          loading: _saving,
          onPressed: _submit,
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Cancelar',
          onPressed: _saving ? null : () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

class _ReviewDecisionSheet extends StatefulWidget {
  final WatchRequest watch;
  final bool initialReject;

  const _ReviewDecisionSheet({
    required this.watch,
    required this.initialReject,
  });

  @override
  State<_ReviewDecisionSheet> createState() => _ReviewDecisionSheetState();
}

class _ReviewDecisionSheetState extends State<_ReviewDecisionSheet> {
  late bool _reject = widget.initialReject;
  final _reason = TextEditingController();
  final _reasonFocus = FocusNode();
  String? _reasonError;
  bool _saving = false;
  bool _networkError = false;

  @override
  void dispose() {
    _reason.dispose();
    _reasonFocus.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final err = Validators.requiredText(
      _reason.text,
      'Escribe el motivo de la decisión.',
    );
    setState(() => _reasonError = err);
    if (err != null) return _reasonFocus.requestFocus();

    setState(() {
      _saving = true;
      _networkError = false;
    });
    try {
      final updated = await AppScope.of(context).cuidadoApoyo
          .reviewWatchDecision(
            widget.watch.code,
            reject: _reject,
            reason: _reason.text.trim(),
          );
      if (mounted) Navigator.of(context).pop(updated);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _networkError = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (_networkError) ...[
          const BsAlert(
            tone: BsTone.warning,
            title: 'No pudimos conectar',
            message:
                'Lo que escribiste se conserva. No se registró la decisión.',
          ),
          const SizedBox(height: 12),
        ],
        BsSelect<bool>(
          key: const Key('decision-action'),
          label: 'Acción',
          required: true,
          value: _reject,
          options: const [false, true],
          optionLabel: (r) => r ? 'Rechazar solicitud' : 'Solicitar corrección',
          onChanged: _saving
              ? null
              : (v) => setState(() => _reject = v ?? _reject),
        ),
        const SizedBox(height: 12),
        BsTextField(
          key: const Key('decision-reason'),
          label: 'Motivo',
          required: true,
          controller: _reason,
          focusNode: _reasonFocus,
          error: _reasonError,
          enabled: !_saving,
          hint: 'Explica qué debe corregirse o por qué se rechaza.',
          minLines: 3,
          maxLines: 5,
        ),
        const SizedBox(height: 12),
        const Text(
          'La decisión se registra y se avisa solo al titular y a las personas autorizadas.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Confirmar decisión',
          loading: _saving,
          onPressed: _submit,
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Cancelar',
          onPressed: _saving ? null : () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}
