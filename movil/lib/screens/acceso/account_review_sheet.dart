import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../state/app_scope.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// Hoja inferior reutilizable para solicitar revisión de cuenta o pertenencia
/// a la directiva (ACC 20, ACC 30, ACC 35).
Future<bool> showAccountReviewSheet(
  BuildContext context, {
  required String title,
  required String subtitle,
  required String hint,
}) async {
  final sent = await showBsFormSheet<bool>(
    context,
    title: title,
    subtitle: subtitle,
    builder: (_) => _AccountReviewForm(hint: hint),
  );
  return sent ?? false;
}

class _AccountReviewForm extends StatefulWidget {
  final String hint;

  const _AccountReviewForm({required this.hint});

  @override
  State<_AccountReviewForm> createState() => _AccountReviewFormState();
}

class _AccountReviewFormState extends State<_AccountReviewForm> {
  final _note = TextEditingController();
  final _focus = FocusNode();
  String? _error;
  bool _sending = false;
  bool _networkError = false;

  @override
  void dispose() {
    _note.dispose();
    _focus.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_sending) return;
    final err = Validators.requiredText(
      _note.text,
      'Escribe el motivo de tu solicitud.',
    );
    setState(() => _error = err);
    if (err != null) {
      _focus.requestFocus();
      return;
    }
    FocusScope.of(context).unfocus();
    setState(() {
      _sending = true;
      _networkError = false;
    });
    try {
      await AppScope.of(context).auth.requestAccountReview(_note.text.trim());
      if (mounted) Navigator.of(context).pop(true);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _sending = false;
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
                'Revisa tu conexión a internet. Tu mensaje se conserva; no se envió todavía.',
          ),
          const SizedBox(height: 12),
        ],
        BsTextField(
          key: const Key('account-review-note'),
          label: 'Detalle para la directiva',
          required: true,
          controller: _note,
          focusNode: _focus,
          error: _error,
          enabled: !_sending,
          hint: widget.hint,
          minLines: 3,
          maxLines: 6,
        ),
        const SizedBox(height: 16),
        BsButton(
          label: _networkError ? 'Reintentar envío' : 'Enviar solicitud',
          loading: _sending,
          onPressed: _submit,
        ),
        const SizedBox(height: 8),
        BsButton.text(
          label: 'Cancelar',
          onPressed: _sending ? null : () => Navigator.of(context).pop(false),
        ),
      ],
    );
  }
}
