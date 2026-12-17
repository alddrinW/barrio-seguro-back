import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../data/fake/fake_auth_repository.dart';
import '../../data/repositories/auth_repository.dart';
import '../../models/account_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import '../../widgets/ui_kit/password_requirements.dart';

/// ACC 32 · Colaborador externo (Paso 1 de 2 y Paso 2 de 2).
class ExternalCollaboratorScreen extends StatefulWidget {
  const ExternalCollaboratorScreen({super.key});

  @override
  State<ExternalCollaboratorScreen> createState() =>
      _ExternalCollaboratorScreenState();
}

class _ExternalCollaboratorScreenState
    extends State<ExternalCollaboratorScreen> {
  final _draft = CollaboratorDraft();
  int _step = 1;
  bool _consent = false;
  bool _loading = false;
  bool _codeInvalid = false;
  bool _networkError = false;
  UserProfile? _createdProfile;

  final _fullName = TextEditingController();
  final _nationalId = TextEditingController();
  final _institution = TextEditingController();
  final _code = TextEditingController();
  final _password = TextEditingController();
  final _confirm = TextEditingController();

  final _focus = <String, FocusNode>{
    for (final k in [
      'fullName',
      'nationalId',
      'institution',
      'code',
      'password',
      'confirm',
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
      _fullName,
      _nationalId,
      _institution,
      _code,
      _password,
      _confirm,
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
        'fullName': Validators.requiredText(
          _fullName.text,
          'Ingresa tus nombres y apellidos.',
        ),
        'nationalId': Validators.nationalId(_nationalId.text),
        'institution': Validators.requiredText(
          _institution.text,
          'Ingresa tu institución.',
        ),
        'code': Validators.collaboratorCode(_code.text),
      };
    }
    return {
      'password': Validators.password(_password.text),
      'confirm': Validators.passwordConfirmation(
        _password.text,
        _confirm.text,
      ),
      'consent': _consent
          ? null
          : 'Confirma tu vínculo institucional para continuar.',
    };
  }

  bool _check(int step) {
    final errors = _validateStep(step);
    setState(() => _errors = errors);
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
    if (!_check(1)) return;
    _draft
      ..fullName = _fullName.text.trim()
      ..nationalId = _nationalId.text.trim()
      ..institution = _institution.text.trim()
      ..collaboratorCode = _code.text.trim().toUpperCase();
    setState(() {
      _step = 2;
      _errors = {};
      _codeInvalid = false;
      _networkError = false;
    });
  }

  void _back() {
    if (_loading) return;
    if (_step > 1) {
      setState(() {
        _step = 1;
        _errors = {};
        _networkError = false;
      });
    } else {
      Navigator.of(context).maybePop();
    }
  }

  Future<void> _submit() async {
    if (_loading || !_check(2)) return;
    FocusScope.of(context).unfocus();
    _draft.password = _password.text;
    final scope = AppScope.of(context);
    setState(() {
      _loading = true;
      _networkError = false;
      _codeInvalid = false;
    });
    try {
      final profile = await scope.auth.registerExternalCollaborator(_draft);
      if (!mounted) return;
      scope.session.signIn(profile);
      setState(() {
        _loading = false;
        _createdProfile = profile;
      });
    } on InvalidCommunityCodeException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _step = 1;
        _codeInvalid = true;
        _errors = {
          'code': 'El código de colaborador no existe o ya no está vigente.',
        };
      });
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _focus['code']?.requestFocus();
      });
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
    final created = _createdProfile;
    if (created != null) {
      return _buildCompleted(created);
    }

    return PopScope(
      canPop: _step == 1 && !_loading,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _back();
      },
      child: BsFormScaffold(
        topBar: BsTopBar(title: 'Colaborador externo', onBack: _back),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            BsStepIndicator(current: _step, total: 2),
            const SizedBox(height: 16),
            if (_step == 1) ..._stepOne() else ..._stepTwo(),
          ],
        ),
        actions: _step == 1
            ? [
                BsButton(label: 'Continuar', onPressed: _next),
                BsButton.text(
                  label: 'Volver al acceso',
                  onPressed: () => Navigator.of(context).maybePop(),
                ),
              ]
            : [
                BsButton(
                  label: _networkError
                      ? 'Reintentar'
                      : 'Registrar colaborador',
                  loading: _loading,
                  onPressed: _submit,
                ),
                BsButton.text(
                  label: 'Volver al paso anterior',
                  onPressed: _loading ? null : _back,
                ),
              ],
      ),
    );
  }

  List<Widget> _stepOne() => [
    const BsPageHeading(
      eyebrow: 'Acceso especial · Colaborador externo',
      title: 'Colabora con Jipiro',
    ),
    const SizedBox(height: 16),
    if (_codeInvalid) ...[
      const BsAlert(
        tone: BsTone.error,
        title: 'Código no válido',
        message:
            'Revisa el código de colaborador o solicita uno vigente a la directiva.',
      ),
      const SizedBox(height: 16),
    ] else ...[
      const BsAlert(
        tone: BsTone.warning,
        title: 'No es un registro de morador',
        message:
            'Rol previsto: colaborador externo. No acredita residencia en el barrio.',
      ),
      const SizedBox(height: 16),
    ],
    BsTextField(
      key: const Key('collab-name'),
      label: 'Nombres y apellidos',
      required: true,
      controller: _fullName,
      focusNode: _focus['fullName'],
      error: _errors['fullName'],
      hint: 'Luis Mora',
      textInputAction: TextInputAction.next,
      onSubmitted: (_) => _focus['nationalId']?.requestFocus(),
    ),
    const SizedBox(height: 16),
    BsTextField(
      key: const Key('collab-national-id'),
      label: 'Cédula',
      required: true,
      controller: _nationalId,
      focusNode: _focus['nationalId'],
      error: _errors['nationalId'],
      hint: DemoAccount.nationalId,
      helper: 'Sin correo, ingresarás con tu cédula.',
      keyboardType: TextInputType.number,
      inputFormatters: [
        FilteringTextInputFormatter.digitsOnly,
        LengthLimitingTextInputFormatter(10),
      ],
      textInputAction: TextInputAction.next,
      onSubmitted: (_) => _focus['institution']?.requestFocus(),
    ),
    const SizedBox(height: 16),
    BsTextField(
      key: const Key('collab-institution'),
      label: 'Institución',
      required: true,
      controller: _institution,
      focusNode: _focus['institution'],
      error: _errors['institution'],
      hint: 'Unidad de Policía Comunitaria',
      textInputAction: TextInputAction.next,
      onSubmitted: (_) => _focus['code']?.requestFocus(),
    ),
    const SizedBox(height: 16),
    BsTextField(
      key: const Key('collab-code'),
      label: 'Código de colaborador',
      required: true,
      controller: _code,
      focusNode: _focus['code'],
      error: _errors['code'],
      hint: DemoAccount.collaboratorCode,
      helper: 'Debe ser una invitación de colaborador.',
      inputFormatters: [_UpperCaseFormatter()],
      textInputAction: TextInputAction.done,
    ),
    const SizedBox(height: 16),
    BsSelect<String>(
      key: const Key('collab-scope'),
      label: 'Alcance solicitado',
      value: _draft.scope,
      options: collaboratorScopes,
      optionLabel: (s) => s,
      onChanged: (v) {
        if (v != null) setState(() => _draft.scope = v);
      },
    ),
  ];

  List<Widget> _stepTwo() => [
    if (_networkError) ...[
      const BsAlert(
        tone: BsTone.warning,
        title: 'No pudimos conectar',
        message:
            'Revisa tu conexión a internet. Tus datos de colaborador se conservan.',
      ),
      const SizedBox(height: 16),
    ],
    const BsPageHeading(
      eyebrow: 'Paso 2 de 2 · Seguridad y acceso',
      title: 'Crea tu contraseña',
      subtitle:
          'Ingresarás con tu cédula y el alcance asignado a tu institución.',
    ),
    const SizedBox(height: 16),
    BsTextField(
      key: const Key('collab-password'),
      label: 'Contraseña',
      required: true,
      obscure: true,
      controller: _password,
      focusNode: _focus['password'],
      error: _errors['password'],
      enabled: !_loading,
      textInputAction: TextInputAction.next,
      onSubmitted: (_) => _focus['confirm']?.requestFocus(),
    ),
    const SizedBox(height: 8),
    PasswordRequirements(password: _password.text),
    const SizedBox(height: 16),
    BsTextField(
      key: const Key('collab-confirm'),
      label: 'Confirmar contraseña',
      required: true,
      obscure: true,
      controller: _confirm,
      focusNode: _focus['confirm'],
      error: _errors['confirm'],
      enabled: !_loading,
      textInputAction: TextInputAction.done,
    ),
    const SizedBox(height: 16),
    BsCheckbox(
      value: _consent,
      label:
          'Confirmo mi vínculo institucional y acepto usar el acceso solo para el alcance asignado.',
      error: _errors['consent'],
      onChanged: _loading ? null : (v) => setState(() => _consent = v),
    ),
  ];

  Widget _buildCompleted(UserProfile profile) {
    return BsFormScaffold(
      body: BsStatusBody(
        icon: const BsStatusIcon(kind: BsStatusKind.success),
        eyebrow: 'Registro de colaborador',
        title: 'Acceso habilitado',
        message: 'Tu cuenta de colaborador externo está lista.',
        extra: Column(
          children: [
            BsNoteCard(
              tone: BsTone.success,
              title: '${profile.roleLabel} · ${profile.neighborhood}',
              message:
                  '${profile.fullName} · ${profile.address}\nAlcance: ${_draft.scope}',
            ),
          ],
        ),
      ),
      actions: [
        BsButton(
          label: 'Ir a mi perfil',
          onPressed: () => Navigator.of(context)
            ..pushNamedAndRemoveUntil(AppRoutes.home, (_) => false)
            ..pushNamed(AppRoutes.profile),
        ),
        BsButton.text(
          label: 'Ir al inicio',
          onPressed: () => AppNavigator.toHomeAfterSignIn(context),
        ),
      ],
    );
  }
}

class _UpperCaseFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) => newValue.copyWith(text: newValue.text.toUpperCase());
}
