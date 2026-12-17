import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// ACC 08 · Recuperar contraseña y ACC 18 · ¿No registraste correo? (hoja).
class RecoverPasswordScreen extends StatefulWidget {
  const RecoverPasswordScreen({super.key});

  @override
  State<RecoverPasswordScreen> createState() => _RecoverPasswordScreenState();
}

class _RecoverPasswordScreenState extends State<RecoverPasswordScreen> {
  final _email = TextEditingController();
  final _focus = FocusNode();
  String? _error;
  bool _loading = false;
  bool _networkError = false;

  @override
  void dispose() {
    _email.dispose();
    _focus.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_loading) return;
    final error = Validators.email(_email.text);
    setState(() => _error = error);
    if (error != null) {
      _focus.requestFocus();
      return;
    }
    FocusScope.of(context).unfocus();
    setState(() {
      _loading = true;
      _networkError = false;
    });
    try {
      await AppScope.of(context).auth.requestPasswordReset(_email.text.trim());
      if (!mounted) return;
      setState(() => _loading = false);
      AppNavigator.toCheckEmail(context, _email.text.trim());
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _networkError = true;
      });
    }
  }

  Future<void> _noEmail() async {
    final hasEmail = await showBsSheet(
      context,
      title: '¿No registraste correo?',
      message:
          'Tu cuenta sigue siendo válida y puedes entrar con tu cédula. Si olvidaste la '
          'contraseña, pide recuperación asistida a la directiva por su canal oficial. '
          'Nunca compartas tu contraseña ni fotos de documentos.',
      secondaryLabel: 'Sí tengo correo registrado',
    );
    if (hasEmail && mounted) _focus.requestFocus();
  }

  @override
  Widget build(BuildContext context) {
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Recuperar acceso'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_networkError) ...[
            const BsAlert(
              tone: BsTone.warning,
              title: 'No pudimos conectar',
              message: 'Revisa tu conexión a internet e inténtalo de nuevo.',
            ),
            const SizedBox(height: 16),
          ],
          const BsPageHeading(
            eyebrow: 'Recuperación de acceso',
            title: '¿Olvidaste tu contraseña?',
            subtitle:
                'Te enviaremos un enlace para crear una nueva contraseña.',
          ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('recover-email'),
            label: 'Correo electrónico',
            controller: _email,
            focusNode: _focus,
            error: _error,
            enabled: !_loading,
            helper: 'Usa el correo que registraste en tu cuenta.',
            keyboardType: TextInputType.emailAddress,
            autofillHints: const [AutofillHints.email],
            textInputAction: TextInputAction.done,
            onSubmitted: (_) => _submit(),
          ),
          const SizedBox(height: 12),
          BsButton.text(
            label: 'No registré correo',
            onPressed: _loading ? null : _noEmail,
          ),
        ],
      ),
      actions: [
        BsButton(label: 'Enviar enlace', loading: _loading, onPressed: _submit),
        BsButton.text(
          label: 'Volver a iniciar sesión',
          onPressed: _loading ? null : () => AppNavigator.toLoginFresh(context),
        ),
      ],
    );
  }
}
