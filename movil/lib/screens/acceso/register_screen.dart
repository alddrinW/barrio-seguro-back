import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/account_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/ui_feedback.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import '../../widgets/ui_kit/password_requirements.dart';

/// ACC 04 · Crear cuenta (pasos 1 y 2) y ACC 05 · Validar pertenencia (paso 3).
/// Estados: ACC 15 revisa tus datos · ACC 06 código no válido.
class RegisterScreen extends StatefulWidget {
  const RegisterScreen({super.key});

  @override
  State<RegisterScreen> createState() => _RegisterScreenState();
}

class _RegisterScreenState extends State<RegisterScreen> {
  static const int _totalSteps = 3;

  final _draft = RegistrationDraft();
  int _step = 1;
  bool _showStepError = false;
  bool _loading = false;
  bool _codeInvalid = false;
  bool _networkError = false;

  // Paso 1
  final _firstName = TextEditingController();
  final _lastName = TextEditingController();
  final _nationalId = TextEditingController();
  final _phone = TextEditingController();
  // Paso 2
  final _address = TextEditingController();
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _confirm = TextEditingController();
  // Paso 3
  final _code = TextEditingController();

  final _focus = <String, FocusNode>{
    for (final k in [
      'firstName',
      'lastName',
      'nationalId',
      'phone',
      'address',
      'email',
      'password',
      'confirm',
      'code',
    ])
      k: FocusNode(),
  };

  Map<String, String?> _errors = {};

  @override
  void initState() {
    super.initState();
    _password.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    for (final c in [
      _firstName,
      _lastName,
      _nationalId,
      _phone,
      _address,
      _email,
      _password,
      _confirm,
      _code,
    ]) {
      c.dispose();
    }
    for (final f in _focus.values) {
      f.dispose();
    }
    super.dispose();
  }

  Map<String, String?> _validateStep(int step) {
    if (step == 1) {
      return {
        'firstName': Validators.requiredText(
          _firstName.text,
          'Ingresa tus nombres.',
        ),
        'lastName': Validators.requiredText(
          _lastName.text,
          'Ingresa tus apellidos.',
        ),
        'nationalId': Validators.nationalId(_nationalId.text),
        'phone': Validators.phone(_phone.text),
      };
    }
    if (step == 2) {
      return {
        'address': Validators.requiredText(
          _address.text,
          'Ingresa tu dirección.',
        ),
        'sector': _draft.sector == null
            ? 'Selecciona una opción para continuar.'
            : null,
        'email': Validators.email(_email.text, required: false),
        'password': Validators.password(_password.text),
        'confirm': Validators.passwordConfirmation(
          _password.text,
          _confirm.text,
        ),
        'consent': _draft.consent
            ? null
            : 'Necesitamos tu aceptación para validar tu pertenencia.',
      };
    }
    return {'code': Validators.communityCode(_code.text)};
  }

  bool _check(int step) {
    final errors = _validateStep(step);
    setState(() {
      _errors = errors;
      _showStepError = errors.values.any((e) => e != null);
    });
    final firstInvalid = errors.entries
        .where((e) => e.value != null)
        .map((e) => e.key);
    if (firstInvalid.isNotEmpty) {
      _focus[firstInvalid.first]?.requestFocus();
      return false;
    }
    return true;
  }

  void _next() {
    if (!_check(_step)) return;
    if (_step == 1) {
      _draft
        ..firstName = _firstName.text
        ..lastName = _lastName.text
        ..nationalId = _nationalId.text.trim()
        ..phone = _phone.text.trim();
    } else if (_step == 2) {
      _draft
        ..address = _address.text
        ..email = _email.text
        ..password = _password.text;
    }
    setState(() {
      _step++;
      _errors = {};
      _showStepError = false;
    });
  }

  void _back() {
    if (_loading) return;
    if (_step > 1) {
      setState(() {
        _step--;
        _errors = {};
        _showStepError = false;
      });
    } else {
      Navigator.of(context).maybePop();
    }
  }

  void _toFirstStep() => setState(() {
    _step = 1;
    _errors = {};
    _showStepError = false;
  });

  Future<void> _submit() async {
    if (_loading || !_check(3)) return;
    FocusScope.of(context).unfocus();
    final scope = AppScope.of(context);
    setState(() {
      _loading = true;
      _codeInvalid = false;
      _networkError = false;
    });
    try {
      final profile = await scope.auth.register(
        _draft,
        _code.text.trim().toUpperCase(),
      );
      if (!mounted) return;
      scope.session.signIn(profile);
      AppNavigator.toAccountCreated(context);
    } on InvalidCommunityCodeException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _codeInvalid = true;
        _errors = {'code': 'El código no existe o no corresponde a Jipiro.'};
      });
      _focus['code']!.requestFocus();
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _networkError = true;
      });
    }
  }

  Future<void> _paste() async {
    final data = await Clipboard.getData(Clipboard.kTextPlain);
    final text = data?.text?.trim();
    if (text == null || text.isEmpty) return;
    _code.text = text.toUpperCase();
  }

  static const _labels = {
    1: 'Tus datos',
    2: 'Hogar y acceso',
    3: 'Pertenencia',
  };

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: _step == 1 && !_loading,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _back();
      },
      child: BsFormScaffold(
        topBar: BsTopBar(title: 'Crear cuenta', onBack: _back),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            BsStepIndicator(current: _step, total: _totalSteps),
            const SizedBox(height: 16),
            if (_showStepError && _step < 3) ...[
              BsAlert(
                tone: BsTone.error,
                title: 'Revisa tus datos',
                message: _step == 1
                    ? 'No se envió el registro. Corrige los campos marcados; tus datos se conservan.'
                    : 'Corrige los campos marcados para continuar; tus datos se conservan.',
              ),
              const SizedBox(height: 16),
            ] else
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Text(
                  'PASO $_step DE $_totalSteps · ${_labels[_step]!.toUpperCase()}',
                  style: AppTextStyles.eyebrow,
                ),
              ),
            if (_step == 1) ..._stepOne(),
            if (_step == 2) ..._stepTwo(),
            if (_step == 3) ..._stepThree(),
          ],
        ),
        actions: _actions(),
      ),
    );
  }

  List<Widget> _stepOne() => [
    if (!_showStepError) ...[
      const BsPageHeading(
        title: 'Crea tu cuenta',
        subtitle: 'Regístrate como morador de Jipiro.',
      ),
      const SizedBox(height: 16),
    ],
    BsTextField(
      label: 'Nombres',
      required: true,
      controller: _firstName,
      focusNode: _focus['firstName'],
      error: _errors['firstName'],
      autofillHints: const [AutofillHints.givenName],
      textInputAction: TextInputAction.next,
    ),
    const SizedBox(height: 16),
    BsTextField(
      label: 'Apellidos',
      required: true,
      controller: _lastName,
      focusNode: _focus['lastName'],
      error: _errors['lastName'],
      autofillHints: const [AutofillHints.familyName],
      textInputAction: TextInputAction.next,
    ),
    const SizedBox(height: 16),
    BsTextField(
      key: const Key('register-national-id'),
      label: 'Cédula',
      required: true,
      controller: _nationalId,
      focusNode: _focus['nationalId'],
      error: _errors['nationalId'],
      helper: '10 dígitos. Será tu usuario de acceso.',
      keyboardType: TextInputType.number,
      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
      textInputAction: TextInputAction.next,
    ),
    const SizedBox(height: 16),
    BsTextField(
      key: const Key('register-phone'),
      label: 'Teléfono',
      required: true,
      controller: _phone,
      focusNode: _focus['phone'],
      error: _errors['phone'],
      helper: 'Solo se muestra en tu cuenta.',
      keyboardType: TextInputType.phone,
      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
      autofillHints: const [AutofillHints.telephoneNumber],
      textInputAction: TextInputAction.done,
    ),
  ];

  List<Widget> _stepTwo() => [
    BsTextField(
      label: 'Dirección',
      required: true,
      controller: _address,
      focusNode: _focus['address'],
      error: _errors['address'],
      hint: 'Calle y número de vivienda',
      helper: 'No se publica en avisos ni en tu perfil.',
      autofillHints: const [AutofillHints.streetAddressLine1],
      textInputAction: TextInputAction.next,
    ),
    const SizedBox(height: 16),
    BsSelect<String>(
      label: 'Sector',
      required: true,
      hint: 'Selecciona tu sector',
      value: _draft.sector,
      options: jipiroSectors,
      optionLabel: (s) => s,
      error: _errors['sector'],
      onChanged: (v) => setState(() => _draft.sector = v),
    ),
    const SizedBox(height: 16),
    BsTextField(
      label: 'Correo electrónico (opcional)',
      controller: _email,
      focusNode: _focus['email'],
      error: _errors['email'],
      helper: 'Si lo agregas, servirá para recuperar tu acceso.',
      keyboardType: TextInputType.emailAddress,
      autofillHints: const [AutofillHints.email],
      textInputAction: TextInputAction.next,
    ),
    const SizedBox(height: 16),
    BsTextField(
      key: const Key('register-password'),
      label: 'Contraseña',
      required: true,
      obscure: true,
      controller: _password,
      focusNode: _focus['password'],
      error: _errors['password'],
      autofillHints: const [AutofillHints.newPassword],
      textInputAction: TextInputAction.next,
    ),
    const SizedBox(height: 8),
    PasswordRequirements(password: _password.text),
    const SizedBox(height: 16),
    BsTextField(
      key: const Key('register-confirm'),
      label: 'Confirmar contraseña',
      required: true,
      obscure: true,
      controller: _confirm,
      focusNode: _focus['confirm'],
      error: _errors['confirm'],
      textInputAction: TextInputAction.done,
    ),
    const SizedBox(height: 16),
    BsCheckbox(
      value: _draft.consent,
      label:
          'Acepto el uso de mis datos para validar mi pertenencia al barrio.',
      error: _errors['consent'],
      onChanged: (v) => setState(() => _draft.consent = v),
    ),
  ];

  List<Widget> _stepThree() => [
    if (_networkError) ...[
      const BsAlert(
        tone: BsTone.warning,
        title: 'No pudimos conectar',
        message: 'Revisa tu conexión a internet. Tus datos se conservan; no se creó la cuenta.',
      ),
      const SizedBox(height: 16),
    ],
    const BsPageHeading(title: 'Valida tu pertenencia'),
    const SizedBox(height: 16),
    if (_codeInvalid)
      const BsAlert(
        tone: BsTone.error,
        title: 'Código no válido',
        message: 'Revisa el código o solicita uno vigente a la directiva. Tus datos se conservan.',
      )
    else
      Text(
        'Ingresa el código comunitario que te entregó la directiva.',
        style: AppTextStyles.secondary,
      ),
    const SizedBox(height: 16),
    BsTextField(
      key: const Key('register-code'),
      label: 'Código comunitario',
      controller: _code,
      focusNode: _focus['code'],
      error: _errors['code'],
      enabled: !_loading,
      hint: 'JIP-0000',
      helper: 'Barrio: Jipiro',
      textInputAction: TextInputAction.done,
      inputFormatters: [
        _UpperCaseFormatter(),
        LengthLimitingTextInputFormatter(8),
      ],
      action: BsFieldAction(label: 'Pegar', onPressed: _paste),
      onSubmitted: (_) => _submit(),
    ),
    const SizedBox(height: 12),
    BsButton.outline(
      label: 'Escanear código QR',
      icon: Icons.qr_code_scanner_rounded,
      onPressed: _loading
          ? null
          : () => UiFeedback.showInDevelopment(context, 'Escanear QR'),
    ),
    if (!_codeInvalid) ...[
      const SizedBox(height: 16),
      const BsNoteCard(
        tone: BsTone.info,
        title: 'Cómo se valida',
        message:
            '1. Revisamos tus datos y sector.\n'
            '2. Comprobamos la vigencia y los usos del código.\n'
            '3. La directiva confirma tu pertenencia.',
      ),
    ],
  ];

  List<Widget> _actions() {
    if (_step < 3) {
      return [
        BsButton(label: 'Continuar', onPressed: _next),
        if (_step == 1)
          BsButton.text(
            label: 'Ya tengo cuenta',
            onPressed: () =>
                Navigator.of(context).pushReplacementNamed(AppRoutes.login),
          ),
      ];
    }
    return [
      BsButton(
        label: _codeInvalid ? 'Corregir y validar' : 'Validar y crear cuenta',
        loading: _loading,
        onPressed: _submit,
      ),
      BsButton.text(
        label: 'Volver a mis datos',
        onPressed: _loading ? null : _toFirstStep,
      ),
    ];
  }
}

class _UpperCaseFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) => newValue.copyWith(text: newValue.text.toUpperCase());
}
