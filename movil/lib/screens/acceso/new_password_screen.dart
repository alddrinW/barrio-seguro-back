import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import '../../widgets/ui_kit/password_requirements.dart';

/// ACC 10 · Nueva contraseña. Si el enlace no sirve, pasa a ACC 17.
class NewPasswordScreen extends StatefulWidget {
  final String token;

  const NewPasswordScreen({super.key, required this.token});

  @override
  State<NewPasswordScreen> createState() => _NewPasswordScreenState();
}

class _NewPasswordScreenState extends State<NewPasswordScreen> {
  final _password = TextEditingController();
  final _confirm = TextEditingController();
  final _passwordFocus = FocusNode();
  final _confirmFocus = FocusNode();

  bool _checkingLink = true;
  bool _loading = false;
  bool _networkError = false;
  String? _passwordError;
  String? _confirmError;

  @override
  void initState() {
    super.initState();
    _password.addListener(() => setState(() {}));
    WidgetsBinding.instance.addPostFrameCallback((_) => _verifyLink());
  }

  @override
  void dispose() {
    _password.dispose();
    _confirm.dispose();
    _passwordFocus.dispose();
    _confirmFocus.dispose();
    super.dispose();
  }

  Future<void> _verifyLink() async {
    setState(() {
      _checkingLink = true;
      _networkError = false;
    });
    try {
      await AppScope.of(context).auth.verifyResetLink(widget.token);
      if (mounted) setState(() => _checkingLink = false);
    } on ExpiredLinkException {
      if (mounted) AppNavigator.toLinkExpired(context);
    } on NetworkException {
      if (mounted) {
        setState(() {
          _checkingLink = false;
          _networkError = true;
        });
      }
    }
  }

  Future<void> _submit() async {
    if (_loading) return;
    setState(() {
      _passwordError = Validators.password(_password.text);
      _confirmError = Validators.passwordConfirmation(
        _password.text,
        _confirm.text,
      );
    });
    if (_passwordError != null) return _passwordFocus.requestFocus();
    if (_confirmError != null) return _confirmFocus.requestFocus();

    FocusScope.of(context).unfocus();
    setState(() {
      _loading = true;
      _networkError = false;
    });
    try {
      await AppScope.of(context).auth
          .resetPassword(token: widget.token, newPassword: _password.text);
      if (mounted) AppNavigator.toPasswordUpdated(context);
    } on SamePasswordException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _passwordError = 'Usa una contraseña distinta a la anterior.';
      });
      _passwordFocus.requestFocus();
    } on ExpiredLinkException {
      if (mounted) AppNavigator.toLinkExpired(context);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _networkError = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_checkingLink) {
      return const BsFormScaffold(
        topBar: BsTopBar(title: 'Recuperar acceso'),
        body: BsStateView.loading(
          title: 'Comprobando el enlace',
          message: 'Esto toma unos segundos.',
        ),
      );
    }
    final enabled = !_loading;
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Recuperar acceso'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_networkError) ...[
            const BsAlert(
              tone: BsTone.warning,
              title: 'No pudimos conectar',
              message: 'Revisa tu conexión a internet. Tu contraseña no ha cambiado.',
            ),
            const SizedBox(height: 16),
          ],
          const BsPageHeading(
            eyebrow: 'Recuperación · Nueva clave',
            title: 'Nueva contraseña',
            subtitle: 'Elige una contraseña distinta a la anterior.',
          ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('new-password'),
            label: 'Nueva contraseña',
            obscure: true,
            controller: _password,
            focusNode: _passwordFocus,
            enabled: enabled,
            error: _passwordError,
            autofillHints: const [AutofillHints.newPassword],
            textInputAction: TextInputAction.next,
            onSubmitted: (_) => _confirmFocus.requestFocus(),
          ),
          const SizedBox(height: 8),
          PasswordRequirements(password: _password.text),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('new-password-confirm'),
            label: 'Confirmar nueva contraseña',
            obscure: true,
            controller: _confirm,
            focusNode: _confirmFocus,
            enabled: enabled,
            error: _confirmError,
            textInputAction: TextInputAction.done,
            onSubmitted: (_) => _submit(),
          ),
        ],
      ),
      actions: [
        BsButton(
          label: _networkError ? 'Reintentar' : 'Guardar nueva contraseña',
          loading: _loading,
          onPressed: _submit,
        ),
        BsButton.text(
          label: 'Cancelar y volver al acceso',
          onPressed: enabled ? () => AppNavigator.toLoginFresh(context) : null,
        ),
      ],
    );
  }
}
