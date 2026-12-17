import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/account_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// ACC 33 · Traspaso de presidencia y ACC 34 · Traspaso confirmado.
class PresidencyTransferScreen extends StatefulWidget {
  const PresidencyTransferScreen({super.key});

  @override
  State<PresidencyTransferScreen> createState() =>
      _PresidencyTransferScreenState();
}

class _PresidencyTransferScreenState extends State<PresidencyTransferScreen> {
  final _password = TextEditingController();
  final _passwordFocus = FocusNode();

  String _candidate = presidencyCandidates.first;
  bool _confirmed = false;
  bool _loading = false;
  bool _networkError = false;
  bool _wrongPassword = false;
  String? _passwordError;
  String? _confirmError;
  PresidencyTransferResult? _result;

  @override
  void dispose() {
    _password.dispose();
    _passwordFocus.dispose();
    super.dispose();
  }

  String _candidateName(String raw) => raw.split(' · ').first.trim();

  String _initialsOf(String name) {
    final parts = name.trim().split(RegExp(r'\s+'));
    if (parts.isEmpty || parts.first.isEmpty) return 'MR';
    final first = parts.first[0];
    final second = parts.length > 1 && parts[1].isNotEmpty ? parts[1][0] : '';
    return '$first$second'.toUpperCase();
  }

  Future<void> _submit() async {
    if (_loading) return;
    final passErr = Validators.requiredText(
      _password.text,
      'Ingresa tu contraseña para confirmar.',
    );
    final confErr = _confirmed
        ? null
        : 'Debes confirmar que revisaste a la persona destinataria.';
    setState(() {
      _passwordError = passErr;
      _confirmError = confErr;
      _wrongPassword = false;
    });
    if (passErr != null) {
      _passwordFocus.requestFocus();
      return;
    }
    if (confErr != null) return;

    FocusScope.of(context).unfocus();
    final scope = AppScope.of(context);
    final profile = scope.session.profile;
    final currentName = profile?.roleLabel == 'Presidencia'
        ? profile!.fullName
        : 'María Ruiz';
    final neighborhood = profile?.neighborhood ?? 'Jipiro';

    setState(() {
      _loading = true;
      _networkError = false;
    });
    try {
      final res = await scope.auth.transferPresidency(
        currentPresident: '$currentName · $neighborhood',
        newPresidentCandidate: _candidate,
        password: _password.text,
      );
      if (!mounted) return;
      if (profile != null) {
        scope.session.update(profile.copyWith(roleLabel: 'Morador'));
      }
      setState(() {
        _loading = false;
        _result = res;
      });
    } on WrongCurrentPasswordException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _wrongPassword = true;
        _passwordError = 'La contraseña no es correcta.';
      });
      _passwordFocus.requestFocus();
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
    final result = _result;
    if (result != null) {
      return _buildConfirmed(context, result);
    }

    final profile = AppScope.of(context).session.profile;
    final currentName = profile?.roleLabel == 'Presidencia'
        ? profile!.fullName
        : 'María Ruiz';
    final neighborhood = profile?.neighborhood ?? 'Jipiro';
    final candidateName = _candidateName(_candidate);

    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Traspasar presidencia'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_networkError) ...[
            const BsAlert(
              tone: BsTone.warning,
              title: 'No pudimos conectar',
              message:
                  'Revisa tu conexión a internet. No se realizó ningún traspaso.',
            ),
            const SizedBox(height: 16),
          ] else if (_wrongPassword) ...[
            const BsAlert(
              tone: BsTone.error,
              title: 'No se completó el traspaso',
              message:
                  'La contraseña ingresada no coincide. Verifica tu identidad e inténtalo de nuevo.',
            ),
            const SizedBox(height: 16),
          ],
          const Text(
            'DIRECTIVA · ACCIÓN SENSIBLE',
            style: AppTextStyles.eyebrow,
          ),
          const SizedBox(height: 10),
          const Text(
            'Solo la presidencia vigente de este barrio puede iniciar el traspaso.',
            style: AppTextStyles.secondary,
          ),
          const SizedBox(height: 16),
          SurfaceCard(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('Presidencia actual', style: AppTextStyles.helper),
                const SizedBox(height: 10),
                Row(
                  children: [
                    ExcludeSemantics(
                      child: CircleAvatar(
                        radius: 18,
                        backgroundColor: AppColors.primarySoft,
                        child: Text(
                          _initialsOf(currentName),
                          style: AppTextStyles.strong.copyWith(
                            color: AppColors.primary,
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        '$currentName · $neighborhood',
                        style: AppTextStyles.body,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          BsSelect<String>(
            key: const Key('presidency-candidate'),
            label: 'Nueva presidencia',
            required: true,
            value: _candidate,
            options: presidencyCandidates,
            optionLabel: (c) => c,
            helper: 'Solo personas activas, verificadas y del mismo barrio.',
            onChanged: _loading
                ? null
                : (v) {
                    if (v != null) setState(() => _candidate = v);
                  },
          ),
          const SizedBox(height: 16),
          BsAlert(
            tone: BsTone.warning,
            title: 'Resumen del cambio',
            message:
                '$candidateName recibirá los permisos de presidencia de $neighborhood. '
                'Tú pasarás a morador.',
          ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('presidency-password'),
            label: 'Tu contraseña',
            required: true,
            obscure: true,
            controller: _password,
            focusNode: _passwordFocus,
            error: _passwordError,
            enabled: !_loading,
            helper: 'Confirma tu identidad. No la compartas.',
            textInputAction: TextInputAction.done,
          ),
          const SizedBox(height: 14),
          BsCheckbox(
            value: _confirmed,
            label:
                'Revisé a la persona destinataria y entiendo que el cambio es inmediato.',
            error: _confirmError,
            onChanged: _loading
                ? null
                : (v) => setState(() => _confirmed = v),
          ),
        ],
      ),
      actions: [
        BsButton(
          label: 'Confirmar traspaso',
          variant: BsButtonVariant.danger,
          loading: _loading,
          onPressed: _submit,
        ),
        BsButton.text(
          label: 'Cancelar y conservar presidencia',
          onPressed: _loading ? null : () => Navigator.of(context).maybePop(),
        ),
      ],
    );
  }

  Widget _buildConfirmed(
    BuildContext context,
    PresidencyTransferResult result,
  ) {
    final signedIn = AppScope.of(context).session.isSignedIn;
    return BsFormScaffold(
      topBar: const AppHeader(),
      body: BsStatusBody(
        icon: const BsStatusIcon(kind: BsStatusKind.success),
        eyebrow: 'Directiva · Traspaso completado',
        title: 'Presidencia transferida',
        message:
            'El cambio se completó. Tus permisos se actualizarán al volver a entrar.',
        extra: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            BsNoteCard(
              tone: BsTone.success,
              title: 'Cambio confirmado · Barrio ${result.neighborhood}',
              message:
                  '${result.newPresident} es la nueva presidencia. '
                  '${result.previousPresident} ya no puede realizar acciones de presidencia.',
            ),
            const SizedBox(height: 14),
            Text(
              'El cambio queda registrado y se notifica a ambas personas.',
              textAlign: TextAlign.center,
              style: AppTextStyles.helper,
            ),
          ],
        ),
      ),
      actions: [
        BsButton(
          label: 'Continuar con acceso actualizado',
          onPressed: () => signedIn
              ? AppNavigator.toHomeAfterSignIn(context)
              : AppNavigator.toWelcome(context),
        ),
      ],
    );
  }
}
