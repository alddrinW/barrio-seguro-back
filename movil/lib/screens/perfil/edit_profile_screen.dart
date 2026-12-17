import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/account_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// ACC 13 · Editar perfil. Devuelve `true` al guardar.
class EditProfileScreen extends StatefulWidget {
  const EditProfileScreen({super.key});

  @override
  State<EditProfileScreen> createState() => _EditProfileScreenState();
}

class _EditProfileScreenState extends State<EditProfileScreen> {
  UserProfile? _original;
  bool _initialized = false;
  late final TextEditingController _firstName;
  late final TextEditingController _lastName;
  late final TextEditingController _phone;
  late final TextEditingController _email;
  late final TextEditingController _address;
  late final TextEditingController _nationalId;
  late final TextEditingController _neighborhoodRole;
  final _focus = {
    for (final k in ['firstName', 'lastName', 'phone', 'email', 'address'])
      k: FocusNode(),
  };
  String? _sector;

  Map<String, String?> _errors = {};
  bool _loading = false;
  bool _networkError = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_initialized) return;
    _initialized = true;
    final profile = AppScope.of(context).session.profile;
    _original = profile;
    _firstName = TextEditingController(text: profile?.firstName);
    _lastName = TextEditingController(text: profile?.lastName);
    _phone = TextEditingController(text: profile?.phone);
    _email = TextEditingController(text: profile?.email);
    _address = TextEditingController(text: profile?.address);
    _sector = profile?.sector;
    _nationalId = TextEditingController(text: profile?.nationalIdMasked);
    _neighborhoodRole = TextEditingController(
      text: profile == null
          ? ''
          : '${profile.neighborhood} · ${profile.roleLabel} '
                '${profile.verified ? 'validado' : 'pendiente'}',
    );
  }

  @override
  void dispose() {
    for (final c in [
      _firstName,
      _lastName,
      _phone,
      _email,
      _address,
      _nationalId,
      _neighborhoodRole,
    ]) {
      c.dispose();
    }
    for (final f in _focus.values) {
      f.dispose();
    }
    super.dispose();
  }

  Future<void> _save() async {
    final original = _original;
    if (_loading || original == null) return;
    final errors = {
      'firstName': Validators.requiredText(
        _firstName.text,
        'Ingresa tus nombres.',
      ),
      'lastName': Validators.requiredText(
        _lastName.text,
        'Ingresa tus apellidos.',
      ),
      'phone': Validators.phone(_phone.text),
      'email': Validators.email(_email.text, required: false),
      'address': Validators.requiredText(
        _address.text,
        'Ingresa tu dirección.',
      ),
    };
    setState(() => _errors = errors);
    final invalid = errors.entries.where((e) => e.value != null);
    if (invalid.isNotEmpty) {
      _focus[invalid.first.key]!.requestFocus();
      return;
    }

    FocusScope.of(context).unfocus();
    final scope = AppScope.of(context);
    setState(() {
      _loading = true;
      _networkError = false;
    });
    try {
      final email = _email.text.trim();
      final updated = await scope.auth.updateProfile(
        original.copyWith(
          firstName: _firstName.text.trim(),
          lastName: _lastName.text.trim(),
          phone: _phone.text.trim(),
          email: email.isEmpty ? null : email,
          clearEmail: email.isEmpty,
          address: _address.text.trim(),
          sector: _sector,
        ),
      );
      if (!mounted) return;
      scope.session.update(updated);
      Navigator.of(context).pop(true);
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
    final profile = _original;
    final hasErrors = _errors.values.any((e) => e != null);
    final enabled = !_loading;
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Editar perfil'),
      body: profile == null
          ? const BsStateView.empty(
              title: 'No hay una sesión iniciada',
              message: 'Inicia sesión para editar tu perfil.',
            )
          : Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (_networkError) ...[
                  const BsAlert(
                    tone: BsTone.warning,
                    title: 'No pudimos conectar',
                    message: 'Revisa tu conexión. Tus cambios se conservan; aún no se guardaron.',
                  ),
                  const SizedBox(height: 16),
                ] else if (hasErrors) ...[
                  const BsAlert(
                    tone: BsTone.error,
                    title: 'No se guardaron cambios',
                    message:
                        'Revisa los campos marcados y vuelve a intentarlo.',
                  ),
                  const SizedBox(height: 16),
                ],
                const Text(
                  'Actualiza tus datos. El barrio, el rol y la validación no cambian aquí.',
                  style: AppTextStyles.secondary,
                ),
                const SizedBox(height: 16),
                BsTextField(
                  label: 'Nombres',
                  required: true,
                  controller: _firstName,
                  focusNode: _focus['firstName'],
                  error: _errors['firstName'],
                  enabled: enabled,
                ),
                const SizedBox(height: 16),
                BsTextField(
                  label: 'Apellidos',
                  required: true,
                  controller: _lastName,
                  focusNode: _focus['lastName'],
                  error: _errors['lastName'],
                  enabled: enabled,
                ),
                const SizedBox(height: 16),
                BsTextField(
                  label: 'Cédula',
                  locked: true,
                  controller: _nationalId,
                  helper:
                      'No editable. Contacta a la directiva si hay un error.',
                ),
                const SizedBox(height: 16),
                BsTextField(
                  key: const Key('edit-phone'),
                  label: 'Teléfono',
                  required: true,
                  controller: _phone,
                  focusNode: _focus['phone'],
                  error: _errors['phone'],
                  enabled: enabled,
                  helper: '10 dígitos.',
                  keyboardType: TextInputType.phone,
                  inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                ),
                const SizedBox(height: 16),
                BsTextField(
                  label: 'Correo electrónico (opcional)',
                  controller: _email,
                  focusNode: _focus['email'],
                  error: _errors['email'],
                  enabled: enabled,
                  helper: 'Dejarlo vacío no impide ingresar con cédula.',
                  keyboardType: TextInputType.emailAddress,
                ),
                const SizedBox(height: 16),
                BsTextField(
                  label: 'Dirección',
                  required: true,
                  controller: _address,
                  focusNode: _focus['address'],
                  error: _errors['address'],
                  enabled: enabled,
                ),
                const SizedBox(height: 16),
                BsSelect<String>(
                  label: 'Sector',
                  required: true,
                  value: _sector,
                  options: jipiroSectors,
                  optionLabel: (s) => s,
                  onChanged: enabled
                      ? (v) => setState(() => _sector = v)
                      : null,
                ),
                const SizedBox(height: 16),
                const BsAlert(
                  tone: BsTone.warning,
                  title: 'Cambiar dirección o sector requiere revisar tu pertenencia.',
                ),
                const SizedBox(height: 16),
                BsTextField(
                  label: 'Barrio y rol',
                  locked: true,
                  controller: _neighborhoodRole,
                ),
              ],
            ),
      actions: [
        BsButton(
          label: _networkError ? 'Reintentar' : 'Guardar cambios',
          loading: _loading,
          onPressed: profile == null ? null : _save,
        ),
        BsButton.text(
          label: 'Cancelar',
          onPressed: enabled ? () => Navigator.of(context).maybePop() : null,
        ),
      ],
    );
  }
}
