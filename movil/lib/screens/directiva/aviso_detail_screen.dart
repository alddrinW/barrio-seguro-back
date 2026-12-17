import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/aviso_models.dart';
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
import 'aviso_action_sheets.dart';
import 'aviso_widgets.dart';

/// ADM-SEG 03 · Detalle y estado del aviso.
///
/// Mejora UX: las acciones dependen del estado. "Por validar" ofrece
/// Aprobar / Rechazar / Derivar; "Actualizar estado" aparece solo después
/// de aprobar. Devuelve `true` al salir si hubo cambios.
class AvisoDetailScreen extends StatefulWidget {
  final String code;

  const AvisoDetailScreen({super.key, required this.code});

  @override
  State<AvisoDetailScreen> createState() => _AvisoDetailScreenState();
}

class _AvisoDetailScreenState extends State<AvisoDetailScreen> {
  Aviso? _aviso;
  bool _loading = true;
  bool _loadError = false;
  bool _changed = false;

  // Actualizar estado
  AvisoStatus _nextStatus = AvisoStatus.enGestion;
  final _note = TextEditingController();
  final _noteFocus = FocusNode();
  String? _noteError;
  bool _savingStatus = false;
  bool _statusNetworkError = false;

  // Bitácora interna
  final _comment = TextEditingController();
  String? _commentError;
  bool _savingComment = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_aviso == null && _loading && !_loadError) _load();
  }

  @override
  void dispose() {
    _note.dispose();
    _noteFocus.dispose();
    _comment.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _loadError = false;
    });
    try {
      final aviso = await AppScope.of(context).avisos.detail(widget.code);
      if (!mounted) return;
      setState(() {
        _aviso = aviso;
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

  void _updated(Aviso aviso, String message) {
    setState(() {
      _aviso = aviso;
      _changed = true;
    });
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _review(bool approve) async {
    final aviso = await showAvisoReviewSheet(
      context,
      _aviso!,
      approve: approve,
    );
    if (aviso != null && mounted) {
      _updated(
        aviso,
        approve
            ? 'Aviso aprobado. Pasó a En gestión.'
            : 'Aviso rechazado y cerrado.',
      );
    }
  }

  Future<void> _derive() async {
    final aviso = await showAvisoDeriveSheet(context, _aviso!);
    if (aviso != null && mounted) {
      _updated(aviso, 'Aviso derivado. Se creó el expediente.');
    }
  }

  Future<void> _saveStatus() async {
    final error = Validators.requiredText(
      _note.text,
      'Escribe la nota que verá la comunidad.',
    );
    setState(() => _noteError = error);
    if (error != null) return _noteFocus.requestFocus();
    setState(() {
      _savingStatus = true;
      _statusNetworkError = false;
    });
    try {
      final aviso = await AppScope.of(context).avisos.updateStatus(
        widget.code,
        status: _nextStatus,
        note: _note.text.trim(),
      );
      if (!mounted) return;
      _note.clear();
      setState(() => _savingStatus = false);
      _updated(aviso, 'Estado actualizado: ${aviso.status.label}.');
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _savingStatus = false;
        _statusNetworkError = true;
      });
    }
  }

  Future<void> _saveComment() async {
    final error = Validators.requiredText(
      _comment.text,
      'Escribe el comentario.',
    );
    setState(() => _commentError = error);
    if (error != null) return;
    setState(() => _savingComment = true);
    try {
      final aviso = await AppScope.of(context).avisos
          .addInternalComment(widget.code, _comment.text.trim());
      if (!mounted) return;
      _comment.clear();
      setState(() => _savingComment = false);
      _updated(aviso, 'Comentario guardado en la bitácora.');
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _savingComment = false;
        _commentError = 'No pudimos conectar. Tu comentario se conserva; inténtalo de nuevo.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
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
                title: 'Detalle del aviso',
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
                          label: 'Directiva · Jipiro',
                          tone: BsTone.info,
                        ),
                      ),
                      const SizedBox(height: 10),
                      BsPageHeading(
                        title: 'Detalle del aviso',
                        subtitle: _aviso == null
                            ? widget.code
                            : '${_aviso!.code} · ${formatAvisoDate(_aviso!.createdAt, withTime: true)}',
                      ),
                      const SizedBox(height: 16),
                      if (_loading)
                        const BsStateView.loading(
                          title: 'Cargando el aviso',
                          message: 'Esto toma unos segundos.',
                        )
                      else if (_loadError)
                        BsStateView.error(
                          title: 'No pudimos cargar el aviso',
                          message: 'Revisa tu conexión. No se actualizó ningún registro.',
                          onPrimary: _load,
                          secondaryLabel: 'Volver a la lista',
                          onSecondary: () =>
                              Navigator.of(context).pop(_changed),
                        )
                      else
                        ..._content(_aviso!),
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

  List<Widget> _content(Aviso a) {
    return [
      _SummaryCard(aviso: a),
      const SizedBox(height: 16),
      if (a.status == AvisoStatus.porValidar)
        _DecisionCard(
          onApprove: () => _review(true),
          onReject: () => _review(false),
          onDerive: _derive,
        )
      else if (a.status.isOpenAfterReview)
        _updateStatusCard(a)
      else
        BsAlert(
          tone: BsTone.info,
          title: 'Aviso cerrado',
          message: a.status == AvisoStatus.rechazado
              ? 'Se rechazó sin derivar. Solo se puede consultar su historial.'
              : 'Se marcó como resuelto. Solo se puede consultar su historial.',
        ),
      const SizedBox(height: 16),
      _EventsCard(title: 'Historial del aviso', events: a.history),
      const SizedBox(height: 16),
      _internalLogCard(a),
    ];
  }

  Widget _updateStatusCard(Aviso a) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: const Text(
              'Actualizar estado',
              style: AppTextStyles.section,
            ),
          ),
          const SizedBox(height: 12),
          if (_statusNetworkError) ...[
            const BsAlert(
              tone: BsTone.warning,
              title: 'No pudimos conectar',
              message: 'Tu nota se conserva. No se cambió el estado.',
            ),
            const SizedBox(height: 12),
          ],
          BsSelect<AvisoStatus>(
            label: 'Nuevo estado',
            required: true,
            value: _nextStatus,
            options: updatableStatuses,
            optionLabel: (s) => s.label,
            onChanged: _savingStatus
                ? null
                : (v) => setState(() => _nextStatus = v ?? _nextStatus),
          ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('aviso-note'),
            label: 'Nota para la comunidad',
            required: true,
            controller: _note,
            focusNode: _noteFocus,
            error: _noteError,
            enabled: !_savingStatus,
            hint: 'Se coordinará la revisión con el área responsable.',
            helper: 'El morador solo ve el estado y esta nota.',
            minLines: 3,
            maxLines: 6,
          ),
          const SizedBox(height: 16),
          BsButton(
            label: 'Guardar actualización',
            loading: _savingStatus,
            onPressed: _saveStatus,
          ),
          if (a.status == AvisoStatus.enGestion) ...[
            const SizedBox(height: 8),
            BsButton.outline(
              label: 'Derivar',
              icon: Icons.call_split_rounded,
              onPressed: _derive,
            ),
          ],
        ],
      ),
    );
  }

  Widget _internalLogCard(Aviso a) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: const Text('Bitácora interna', style: AppTextStyles.section),
          ),
          const SizedBox(height: 6),
          const Text('Acceso autorizado', style: AppTextStyles.secondary),
          const SizedBox(height: 8),
          for (final e in a.internalLog)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 3),
              child: Text(
                '${e.when} · ${e.text}',
                style: AppTextStyles.secondary,
              ),
            ),
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('aviso-comment'),
            label: 'Comentario interno',
            controller: _comment,
            error: _commentError,
            enabled: !_savingComment,
            hint: 'Escribe una observación para la bitácora.',
            helper: 'No se publica. Se conserva la trazabilidad.',
            minLines: 3,
            maxLines: 6,
          ),
          const SizedBox(height: 12),
          BsButton.outline(
            label: 'Guardar comentario',
            loading: _savingComment,
            onPressed: _saveComment,
          ),
        ],
      ),
    );
  }
}

class _SummaryCard extends StatelessWidget {
  final Aviso aviso;

  const _SummaryCard({required this.aviso});

  @override
  Widget build(BuildContext context) {
    final a = aviso;
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          BsStatusChip(label: a.status.label, tone: avisoStatusTone(a.status)),
          const SizedBox(height: 10),
          Semantics(
            header: true,
            child: Text(a.title, style: AppTextStyles.section),
          ),
          const SizedBox(height: 6),
          Text('${a.category} · ${a.place}', style: AppTextStyles.secondary),
          const SizedBox(height: 12),
          const Text('Descripción del morador', style: AppTextStyles.strong),
          const SizedBox(height: 4),
          Text(a.description, style: AppTextStyles.body),
          const SizedBox(height: 8),
          Text(
            a.hasPhoto ? 'Con fotografía adjunta' : 'Sin fotografía adjunta',
            style: AppTextStyles.secondary,
          ),
          const SizedBox(height: 4),
          Text(a.authorLabel, style: AppTextStyles.secondary),
          const SizedBox(height: 4),
          Text(a.suggestion, style: AppTextStyles.secondary),
          BsInfoItem(label: 'Urgencia', value: a.urgency.label),
          BsInfoItem(label: 'Responsable', value: a.responsible),
          if (a.communityNote != null && a.communityNote!.isNotEmpty)
            BsInfoItem(
              label: 'Nota publicada para la comunidad',
              value: a.communityNote!,
            ),
        ],
      ),
    );
  }
}

class _DecisionCard extends StatelessWidget {
  final VoidCallback onApprove;
  final VoidCallback onReject;
  final VoidCallback onDerive;

  const _DecisionCard({
    required this.onApprove,
    required this.onReject,
    required this.onDerive,
  });

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: const Text('Revisar aviso', style: AppTextStyles.section),
          ),
          const SizedBox(height: 6),
          const Text(
            'Aprueba para gestionarlo o recházalo si no corresponde. También puedes derivarlo '
            'a una institución.',
            style: AppTextStyles.secondary,
          ),
          const SizedBox(height: 16),
          BsButton(label: 'Aprobar', onPressed: onApprove),
          const SizedBox(height: 8),
          BsButton.outline(label: 'Derivar', onPressed: onDerive),
          const SizedBox(height: 8),
          BsButton(
            label: 'Rechazar',
            variant: BsButtonVariant.danger,
            onPressed: onReject,
          ),
        ],
      ),
    );
  }
}

class _EventsCard extends StatelessWidget {
  final String title;
  final List<AvisoEvent> events;

  const _EventsCard({required this.title, required this.events});

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Semantics(
            header: true,
            child: Text(title, style: AppTextStyles.section),
          ),
          const SizedBox(height: 4),
          for (final e in events) BsInfoItem(label: e.when, value: e.text),
        ],
      ),
    );
  }
}
