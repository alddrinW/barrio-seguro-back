import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import '../../widgets/ui_kit/password_requirements.dart';

/// ACC 14 · Cambiar contraseña, con el estado ACC 16 · Revisa tu contraseña.
class ChangePasswordScreen extends StatefulWidget {
  const ChangePasswordScreen({super.key});

  @override
  State<ChangePasswordScreen> createState() => _ChangePasswordScreenState();
}

class _ChangePasswordScreenState extends State<ChangePasswordScreen> {
  final _current = TextEditingController();
  final _next = TextEditingController();
  final _confirm = TextEditingController();
  final _focus = {
    for (final k in ['current', 'next', 'confirm']) k: FocusNode(),
  };

  Map<String, String?> _errors = {};
  bool _loading = false;
  bool _networkError = false;

  @override
  void initState() {
    super.initState();
    _next.addListener(() => setState(() {}));
    _current.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    _current.dispose();
    _next.dispose();
    _confirm.dispose();
    for (final f in _focus.values) {
      f.dispose();
    }
    super.dispose();
  }

  bool get _hasErrors => _errors.values.any((e) => e != null);

  Future<void> _submit() async {
    if (_loading) return;
    final errors = <String, String?>{
      'current': _current.text.isEmpty ? 'Ingresa tu contraseña actual.' : null,
      'next':
          Validators.password(_next.text) ??
          (_next.text.isNotEmpty && _next.text == _current.text
              ? 'La nueva contraseña debe ser distinta a la actual.'
              : null),
      'confirm': Validators.passwordConfirmation(_next.text, _confirm.text),
    };
    setState(() => _errors = errors);
    final invalid = errors.entries.where((e) => e.value != null);
    if (invalid.isNotEmpty) {
      _focus[invalid.first.key]!.requestFocus();
      return;
    }

    FocusScope.of(context).unfocus();
    final scope = AppScope.of(context);
    final messenger = ScaffoldMessenger.of(context);
    setState(() {
      _loading = true;
      _networkError = false;
    });
    try {
      await scope.auth.changePassword(current: _current.text, next: _next.text);
      if (!mounted) return;
      // El backend cierra todas las sesiones: se vuelve a iniciar sesión.
      scope.session.signOut();
      AppNavigator.toLoginFresh(context);
      messenger
        ..hideCurrentSnackBar()
        ..showSnackBar(
          const SnackBar(
            content: Text('Contraseña actualizada. Vuelve a iniciar sesión.'),
          ),
        );
    } on WrongCurrentPasswordException {
      _fail({'current': 'La contraseña actual no es correcta.'}, 'current');
    } on SamePasswordException {
      _fail({
        'next': 'La nueva contraseña debe ser distinta a la actual.',
      }, 'next');
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _networkError = true;
      });
    }
  }

  void _fail(Map<String, String?> errors, String focus) {
    if (!mounted) return;
    setState(() {
      _loading = false;
      _errors = errors;
    });
    _focus[focus]!.requestFocus();
  }

  @override
  Widget build(BuildContext context) {
    final enabled = !_loading;
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Cambiar contraseña'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_networkError) ...[
            const BsAlert(
              tone: BsTone.warning,
              title: 'No pudimos conectar',
              message: 'Revisa tu conexión. Tu contraseña no ha cambiado.',
            ),
            const SizedBox(height: 16),
          ] else if (_hasErrors) ...[
            const BsAlert(
              tone: BsTone.error,
              title: 'No se guardaron cambios',
              message: 'Revisa los campos marcados y vuelve a intentarlo.',
            ),
            const SizedBox(height: 16),
          ] else ...[
            const Text(
              'SEGURIDAD · SESIÓN INICIADA',
              style: AppTextStyles.eyebrow,
            ),
            const SizedBox(height: 10),
            const Text(
              'Confirma tu contraseña actual para proteger tu cuenta.',
              style: AppTextStyles.secondary,
            ),
            const SizedBox(height: 16),
          ],
          BsTextField(
            key: const Key('change-current'),
            label: 'Contraseña actual',
            required: true,
            obscure: true,
            controller: _current,
            focusNode: _focus['current'],
            error: _errors['current'],
            enabled: enabled,
            autofillHints: const [AutofillHints.password],
            textInputAction: TextInputAction.next,
          ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('change-next'),
            label: 'Nueva contraseña',
            required: true,
            obscure: true,
            controller: _next,
            focusNode: _focus['next'],
            error: _errors['next'],
            enabled: enabled,
            autofillHints: const [AutofillHints.newPassword],
            textInputAction: TextInputAction.next,
          ),
          const SizedBox(height: 8),
          PasswordRequirements(
            password: _next.text,
            extra: 'Distinta a la actual',
            extraMet: _next.text.isNotEmpty && _next.text != _current.text,
          ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('change-confirm'),
            label: 'Confirmar nueva contraseña',
            required: true,
            obscure: true,
            controller: _confirm,
            focusNode: _focus['confirm'],
            error: _errors['confirm'],
            enabled: enabled,
            textInputAction: TextInputAction.done,
            onSubmitted: (_) => _submit(),
          ),
          const SizedBox(height: 16),
          if (!_hasErrors)
            const BsAlert(
              tone: BsTone.info,
              title: 'Sesiones protegidas',
              message: 'Al guardar, se cerrarán tus otras sesiones y volverás a iniciar sesión.',
            ),
          const SizedBox(height: 8),
          BsButton.text(
            label: _hasErrors
                ? 'Recuperar mi acceso'
                : '¿Olvidaste tu contraseña actual?',
            onPressed: enabled
                ? () => AppNavigator.toRecoverPassword(context)
                : null,
          ),
        ],
      ),
      actions: [
        BsButton(
          label: _hasErrors
              ? 'Corregir y guardar'
              : (_networkError ? 'Reintentar' : 'Guardar contraseña'),
          loading: _loading,
          onPressed: _submit,
        ),
      ],
    );
  }
}
