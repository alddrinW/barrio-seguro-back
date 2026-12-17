import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/aviso_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// Modal "Revisar reporte" (1035:2451). Se abre con una sola intención
/// (aprobar o rechazar) para evitar tocar la opción contraria por error.
Future<Aviso?> showAvisoReviewSheet(
  BuildContext context,
  Aviso aviso, {
  required bool approve,
}) {
  return showBsFormSheet<Aviso>(
    context,
    title: approve ? 'Aprobar aviso' : 'Rechazar aviso',
    subtitle:
        '${aviso.code} · ${aviso.category} · ${aviso.sector} · '
        'Urgencia ${aviso.urgency.label.toLowerCase()} · ${aviso.status.label}',
    builder: (_) => _ReviewForm(aviso: aviso, approve: approve),
  );
}

/// Modal "Derivar reporte" (1035:2479).
Future<Aviso?> showAvisoDeriveSheet(BuildContext context, Aviso aviso) {
  return showBsFormSheet<Aviso>(
    context,
    title: 'Derivar aviso',
    subtitle: '${aviso.code} · ${aviso.title} · ${aviso.status.label}',
    builder: (_) => _DeriveForm(aviso: aviso),
  );
}

class _ReviewForm extends StatefulWidget {
  final Aviso aviso;
  final bool approve;

  const _ReviewForm({required this.aviso, required this.approve});

  @override
  State<_ReviewForm> createState() => _ReviewFormState();
}

class _ReviewFormState extends State<_ReviewForm> {
  final _reason = TextEditingController();
  final _message = TextEditingController();
  final _reasonFocus = FocusNode();
  String? _reasonError;
  bool _saving = false;
  bool _networkError = false;

  @override
  void dispose() {
    _reason.dispose();
    _message.dispose();
    _reasonFocus.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final error = Validators.requiredText(
      _reason.text,
      'Explica el motivo de la decisión.',
    );
    setState(() => _reasonError = error);
    if (error != null) return _reasonFocus.requestFocus();
    setState(() {
      _saving = true;
      _networkError = false;
    });
    try {
      final updated = await AppScope.of(context).avisos.review(
        widget.aviso.code,
        approve: widget.approve,
        reason: _reason.text.trim(),
        messageForResident: _message.text.trim().isEmpty
            ? null
            : _message.text.trim(),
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
    final approve = widget.approve;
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
        _LockedSummary(
          title: widget.aviso.title,
          message: widget.aviso.description,
        ),
        const SizedBox(height: 16),
        BsTextField(
          key: const Key('review-reason'),
          label: 'Motivo de la decisión',
          required: true,
          controller: _reason,
          focusNode: _reasonFocus,
          error: _reasonError,
          enabled: !_saving,
          hint: approve
              ? 'Explica por qué apruebas el aviso.'
              : 'Explica por qué rechazas el aviso.',
          minLines: 3,
          maxLines: 6,
        ),
        const SizedBox(height: 16),
        BsTextField(
          key: const Key('review-message'),
          label: 'Mensaje para el vecino (opcional)',
          controller: _message,
          enabled: !_saving,
          hint: 'Escribe un mensaje sin incluir notas internas.',
          minLines: 3,
          maxLines: 6,
        ),
        const SizedBox(height: 12),
        Text(
          approve
              ? 'Al aprobar, el aviso pasa a En gestión. La decisión queda en el historial.'
              : 'Al rechazar, el aviso se cierra sin derivar. La decisión queda en el historial.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 16),
        BsButton(
          label: approve ? 'Aprobar aviso' : 'Rechazar aviso',
          variant: approve ? BsButtonVariant.primary : BsButtonVariant.danger,
          loading: _saving,
          onPressed: _submit,
        ),
        const SizedBox(height: 8),
        BsButton.text(
          label: 'Cancelar',
          onPressed: _saving ? null : () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

class _DeriveForm extends StatefulWidget {
  final Aviso aviso;

  const _DeriveForm({required this.aviso});

  @override
  State<_DeriveForm> createState() => _DeriveFormState();
}

class _DeriveFormState extends State<_DeriveForm> {
  String? _institution;
  late AvisoUrgency _priority = widget.aviso.urgency;
  final _reason = TextEditingController();
  final _reasonFocus = FocusNode();
  String? _institutionError;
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
    setState(() {
      _institutionError = _institution == null
          ? 'Selecciona una institución para continuar.'
          : null;
      _reasonError = Validators.requiredText(
        _reason.text,
        'Explica el motivo de la derivación.',
      );
    });
    if (_institutionError != null) return;
    if (_reasonError != null) return _reasonFocus.requestFocus();
    setState(() {
      _saving = true;
      _networkError = false;
    });
    try {
      final updated = await AppScope.of(context).avisos.derive(
        widget.aviso.code,
        institution: _institution!,
        priority: _priority,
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
            message: 'Lo que escribiste se conserva. No se creó el expediente.',
          ),
          const SizedBox(height: 12),
        ],
        BsSelect<String>(
          label: 'Institución receptora',
          required: true,
          value: _institution,
          options: derivationInstitutions,
          optionLabel: (i) => i,
          error: _institutionError,
          onChanged: _saving ? null : (v) => setState(() => _institution = v),
        ),
        const SizedBox(height: 16),
        BsSelect<AvisoUrgency>(
          label: 'Prioridad',
          required: true,
          value: _priority,
          options: AvisoUrgency.values,
          optionLabel: (u) => u.label,
          onChanged: _saving
              ? null
              : (v) => setState(() => _priority = v ?? _priority),
        ),
        const SizedBox(height: 16),
        BsTextField(
          key: const Key('derive-reason'),
          label: 'Motivo de la derivación',
          required: true,
          controller: _reason,
          focusNode: _reasonFocus,
          error: _reasonError,
          enabled: !_saving,
          hint: 'Ejemplo: se requiere inspección técnica.',
          minLines: 3,
          maxLines: 6,
        ),
        const SizedBox(height: 16),
        const _LockedSummary(
          title: 'Información que se envía',
          message:
              'Código, categoría, sector, descripción y motivo. No se comparte identidad, '
              'contacto, domicilio ni notas internas.',
        ),
        const SizedBox(height: 12),
        const Text(
          'Se crea un expediente pendiente de respuesta. Se registra quién lo envió, cuándo, '
          'a quién y por qué.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Confirmar y derivar',
          icon: Icons.call_split_rounded,
          loading: _saving,
          onPressed: _submit,
        ),
        const SizedBox(height: 8),
        BsButton.text(
          label: 'Cancelar',
          onPressed: _saving ? null : () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

/// Bloque azul con candado: información protegida o que se comparte.
class _LockedSummary extends StatelessWidget {
  final String title;
  final String message;

  const _LockedSummary({required this.title, required this.message});

  @override
  Widget build(BuildContext context) {
    return MergeSemantics(
      child: Container(
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: AppColors.primarySoft,
          borderRadius: BorderRadius.circular(10),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const ExcludeSemantics(
              child: Icon(
                Icons.lock_outline_rounded,
                color: AppColors.primary,
                size: 20,
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: AppTextStyles.strong.copyWith(
                      color: AppColors.primary,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    message,
                    style: AppTextStyles.secondary.copyWith(
                      color: AppColors.text,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
