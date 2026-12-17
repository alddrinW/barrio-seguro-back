import 'dart:async';

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/account_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

enum _LoginStatus { idle, loading, invalid, network, locked }

/// ACC 02 · Iniciar sesión, con sus estados:
/// ACC 03 error de acceso · ACC 21 verificando · ACC 22 sin conexión ·
/// ACC 25 demasiados intentos.
class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _identifier = TextEditingController();
  final _password = TextEditingController();
  final _identifierFocus = FocusNode();
  final _passwordFocus = FocusNode();

  LoginMethod _method = LoginMethod.nationalId;
  _LoginStatus _status = _LoginStatus.idle;
  String? _identifierError;
  String? _passwordError;
  Duration? _lockedFor;
  Timer? _unlockTimer;

  @override
  void dispose() {
    _unlockTimer?.cancel();
    _identifier.dispose();
    _password.dispose();
    _identifierFocus.dispose();
    _passwordFocus.dispose();
    super.dispose();
  }

  bool get _busy => _status == _LoginStatus.loading;
  bool get _locked => _status == _LoginStatus.locked;

  String get _idName =>
      _method == LoginMethod.email ? 'el correo' : 'la cédula';

  bool _validate() {
    final id = _identifier.text;
    setState(() {
      _identifierError = _method == LoginMethod.email
          ? Validators.email(id)
          : Validators.nationalId(id);
      _passwordError = _password.text.isEmpty ? 'Ingresa tu contraseña.' : null;
    });
    if (_identifierError != null) {
      _identifierFocus.requestFocus();
      return false;
    }
    if (_passwordError != null) {
      _passwordFocus.requestFocus();
      return false;
    }
    return true;
  }

  Future<void> _submit() async {
    if (_busy || _locked || !_validate()) return;
    FocusScope.of(context).unfocus();
    final scope = AppScope.of(context);
    setState(() => _status = _LoginStatus.loading);
    try {
      final profile = await scope.auth.login(
        method: _method,
        identifier: _identifier.text,
        password: _password.text,
      );
      if (!mounted) return;
      scope.session.signIn(profile);
      AppNavigator.toHomeAfterSignIn(context);
    } on InvalidCredentialsException {
      if (!mounted) return;
      setState(() {
        _status = _LoginStatus.invalid;
        _passwordError = 'Verifica tu contraseña.';
      });
      _password.clear();
      _passwordFocus.requestFocus();
    } on TooManyAttemptsException catch (e) {
      if (!mounted) return;
      setState(() {
        _status = _LoginStatus.locked;
        _lockedFor = e.retryAfter;
        _passwordError = null;
      });
      _password.clear();
      _unlockTimer?.cancel();
      _unlockTimer = Timer(e.retryAfter, () {
        if (mounted) setState(() => _status = _LoginStatus.idle);
      });
      final recover = await showBsSheet(
        context,
        title: 'Demasiados intentos',
        message:
            'Por seguridad, el acceso está limitado temporalmente. Inténtalo de nuevo en '
            '${_minutesText(e.retryAfter)}. No revelamos si la cuenta existe.',
        secondaryLabel: 'Recuperar contraseña',
      );
      if (recover && mounted) AppNavigator.toRecoverPassword(context);
    } on PendingAccountException catch (e) {
      if (!mounted) return;
      setState(() => _status = _LoginStatus.idle);
      AppNavigator.toMembershipStatus(context, e.info);
    } on InactiveAccountException {
      if (!mounted) return;
      setState(() => _status = _LoginStatus.idle);
      AppNavigator.toInactiveAccount(context);
    } on SuspendedAccountException catch (e) {
      if (!mounted) return;
      setState(() => _status = _LoginStatus.idle);
      AppNavigator.toSuspendedAccount(
        context,
        reason: e.reason,
        validUntil: e.validUntil,
      );
    } on NetworkException {
      if (!mounted) return;
      setState(() => _status = _LoginStatus.network);
    }
  }

  static String _minutesText(Duration d) {
    final minutes = (d.inSeconds / 60).ceil();
    return minutes == 1 ? '1 minuto' : '$minutes minutos';
  }

  void _changeMethod(LoginMethod method) {
    setState(() {
      _method = method;
      _identifier.clear();
      _identifierError = null;
      if (_status != _LoginStatus.locked) _status = _LoginStatus.idle;
    });
  }

  @override
  Widget build(BuildContext context) {
    final isEmail = _method == LoginMethod.email;
    final fieldsEnabled = !_busy && !_locked;

    return BsFormScaffold(
      topBar: const BsTopBar(),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_status == _LoginStatus.network) ...[
            const BsAlert(
              tone: BsTone.warning,
              title: 'No pudimos conectar',
              message: 'Revisa tu conexión a internet. Tus datos se conservan; no se guardó ningún cambio.',
            ),
            const SizedBox(height: 16),
          ],
          BsPageHeading(
            eyebrow: 'Acceso a tu cuenta',
            title: 'Iniciar sesión',
            subtitle: _busy
                ? 'Estamos comprobando tus datos. Espera un momento sin volver a enviar.'
                : (_status == _LoginStatus.invalid
                      ? null
                      : 'Ingresa con tu cédula o tu correo y tu contraseña.'),
          ),
          const SizedBox(height: 16),
          if (_status == _LoginStatus.invalid) ...[
            BsAlert(
              tone: BsTone.error,
              title: 'No pudimos iniciar sesión',
              message:
                  '${_idName[0].toUpperCase()}${_idName.substring(1)} o la contraseña no coinciden. '
                  'Revisa tus datos e inténtalo de nuevo.',
            ),
            const SizedBox(height: 16),
          ],
          if (_locked) ...[
            BsAlert(
              tone: BsTone.warning,
              title: 'Acceso bloqueado por unos minutos',
              message:
                  'Podrás intentarlo de nuevo en ${_minutesText(_lockedFor!)}. '
                  'Mientras tanto puedes recuperar tu contraseña.',
            ),
            const SizedBox(height: 16),
          ],
          BsSegmented<LoginMethod>(
            options: const [LoginMethod.email, LoginMethod.nationalId],
            selected: _method,
            optionLabel: (m) => m.label,
            onChanged: fieldsEnabled ? _changeMethod : null,
          ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('login-identifier'),
            label: isEmail ? 'Correo electrónico' : 'Cédula',
            controller: _identifier,
            focusNode: _identifierFocus,
            enabled: fieldsEnabled,
            error: _identifierError,
            helper: isEmail ? null : '10 dígitos, sin guiones.',
            keyboardType: isEmail
                ? TextInputType.emailAddress
                : TextInputType.number,
            inputFormatters: isEmail
                ? null
                : [
                    FilteringTextInputFormatter.digitsOnly,
                    LengthLimitingTextInputFormatter(10),
                  ],
            autofillHints: [
              isEmail ? AutofillHints.email : AutofillHints.username,
            ],
            textInputAction: TextInputAction.next,
            onSubmitted: (_) => _passwordFocus.requestFocus(),
          ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('login-password'),
            label: 'Contraseña',
            controller: _password,
            focusNode: _passwordFocus,
            enabled: fieldsEnabled,
            obscure: true,
            error: _passwordError,
            autofillHints: const [AutofillHints.password],
            textInputAction: TextInputAction.done,
            onSubmitted: (_) => _submit(),
          ),
          const SizedBox(height: 12),
          BsButton.text(
            label: '¿Olvidaste tu contraseña?',
            onPressed: _busy
                ? null
                : () => AppNavigator.toRecoverPassword(context),
          ),
          const SizedBox(height: 12),
          if (_status == _LoginStatus.invalid)
            const BsNoteCard(
              title: '¿Cuenta suspendida o bloqueada?',
              message:
                  'Una suspensión muestra su motivo y permite pedir revisión. Un bloqueo por '
                  'intentos es temporal: tras 5 intentos fallidos el acceso se pausa 15 minutos. '
                  'Restablecer la contraseña no elimina una sanción.',
            )
          else if (_status == _LoginStatus.idle)
            const BsAlert(
              tone: BsTone.info,
              title: 'Acceso según tus permisos',
              message: 'Ningún rol se concede desde el inicio de sesión.',
            ),
        ],
      ),
      actions: [
        BsButton(
          label:
              _status == _LoginStatus.invalid || _status == _LoginStatus.network
              ? 'Reintentar'
              : 'Iniciar sesión',
          loading: _busy,
          onPressed: _locked ? null : _submit,
        ),
        if (_busy)
          const Text(
            'Las acciones de envío quedan deshabilitadas mientras se valida.',
            textAlign: TextAlign.center,
            style: AppTextStyles.helper,
          )
        else if (_status == _LoginStatus.network)
          BsButton.text(
            label: 'Volver al acceso',
            onPressed: () => Navigator.of(context).maybePop(),
          )
        else if (_locked)
          BsButton.text(
            label: 'Recuperar contraseña',
            onPressed: () => AppNavigator.toRecoverPassword(context),
          )
        else
          BsButton.text(
            label: 'No tengo cuenta · Registrarme',
            onPressed: () => AppNavigator.toRegister(context),
          ),
      ],
    );
  }
}
