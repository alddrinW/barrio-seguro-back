import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../data/fake/fake_auth_repository.dart';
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
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

enum _InviteStage { form, accepted, unavailable }

/// ACC 27 · Invitación comunitaria, ACC 28 · Solicitud enviada y
/// ACC 29 · Invitación no disponible.
class CommunityInvitationScreen extends StatefulWidget {
  const CommunityInvitationScreen({super.key});

  @override
  State<CommunityInvitationScreen> createState() =>
      _CommunityInvitationScreenState();
}

class _CommunityInvitationScreenState extends State<CommunityInvitationScreen> {
  final _code = TextEditingController();
  final _codeFocus = FocusNode();

  _InviteStage _stage = _InviteStage.form;
  bool _loading = false;
  bool _networkError = false;
  String? _codeError;
  String? _acceptedNeighborhood;
  InvitationUnavailableReason? _unavailableReason;

  @override
  void initState() {
    super.initState();
    _code.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    _code.dispose();
    _codeFocus.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_loading) return;
    final error = Validators.invitationCode(_code.text);
    setState(() => _codeError = error);
    if (error != null) {
      _codeFocus.requestFocus();
      return;
    }

    FocusScope.of(context).unfocus();
    setState(() {
      _loading = true;
      _networkError = false;
    });
    try {
      final result = await AppScope.of(
        context,
      ).auth.acceptCommunityInvitation(_code.text);
      if (!mounted) return;
      setState(() {
        _loading = false;
        _acceptedNeighborhood = result.neighborhood;
        _stage = _InviteStage.accepted;
      });
    } on UnavailableInvitationException catch (e) {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _unavailableReason = e.reason;
        _stage = _InviteStage.unavailable;
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _networkError = true;
      });
    }
  }

  void _backToForm() {
    setState(() {
      _stage = _InviteStage.form;
      _codeError = null;
      _networkError = false;
    });
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _codeFocus.requestFocus();
    });
  }

  @override
  Widget build(BuildContext context) {
    return switch (_stage) {
      _InviteStage.form => _buildForm(),
      _InviteStage.accepted => _buildAccepted(),
      _InviteStage.unavailable => _buildUnavailable(),
    };
  }

  Widget _buildForm() {
    final normalized = _code.text.trim().toUpperCase();
    final showsValidChip = normalized == DemoAccount.validCode;

    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Invitación'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_networkError) ...[
            const BsAlert(
              tone: BsTone.warning,
              title: 'No pudimos conectar',
              message:
                  'Revisa tu conexión a internet. Tu código se conserva; no se envió la solicitud.',
            ),
            const SizedBox(height: 16),
          ],
          const BsPageHeading(
            eyebrow: 'Comunidad · Invitación',
            title: 'Únete a tu barrio',
            subtitle:
                'Revisa el código y el barrio antes de aceptar la invitación.',
          ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('invitation-code'),
            label: 'Código comunitario',
            controller: _code,
            focusNode: _codeFocus,
            error: _codeError,
            enabled: !_loading,
            hint: DemoAccount.validCode,
            inputFormatters: [
              _UpperCaseFormatter(),
              LengthLimitingTextInputFormatter(8),
            ],
            textInputAction: TextInputAction.done,
            onSubmitted: (_) => _submit(),
          ),
          if (showsValidChip) ...[
            const SizedBox(height: 10),
            Row(
              children: const [
                BsStatusChip(label: 'Código válido', tone: BsTone.success),
                SizedBox(width: 8),
                Text('Barrio: Jipiro', style: AppTextStyles.helper),
              ],
            ),
          ],
          const SizedBox(height: 16),
          const BsAlert(
            tone: BsTone.info,
            title: 'Aceptar no es aprobación',
            message:
                'Al aceptar envías tu solicitud. La directiva confirmará tu pertenencia.',
          ),
        ],
      ),
      actions: [
        BsButton(
          label: _networkError ? 'Reintentar' : 'Aceptar y enviar solicitud',
          loading: _loading,
          onPressed: _submit,
        ),
        BsButton.text(
          label: 'Corregir código',
          onPressed: _loading
              ? null
              : () {
                  _code.clear();
                  setState(() {
                    _codeError = null;
                    _networkError = false;
                  });
                  _codeFocus.requestFocus();
                },
        ),
      ],
    );
  }

  Widget _buildAccepted() {
    final neighborhood = _acceptedNeighborhood ?? 'Jipiro';
    return BsFormScaffold(
      topBar: const AppHeader(),
      body: BsStatusBody(
        icon: const BsStatusIcon(kind: BsStatusKind.pending),
        eyebrow: 'Invitación aceptada',
        title: 'Solicitud enviada',
        message: 'La invitación se aceptó. Tu cuenta aún no está activa.',
        extra: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Center(
              child: BsStatusChip(
                label: 'Pendiente de revisión',
                tone: BsTone.warning,
              ),
            ),
            const SizedBox(height: 16),
            const BsNoteCard(
              title: 'El siguiente paso es comunitario',
              message:
                  'La directiva comprobará tu dirección y sector. Mientras esperas '
                  'no puedes publicar avisos.',
            ),
          ],
        ),
      ),
      actions: [
        BsButton(
          label: 'Consultar estado de solicitud',
          onPressed: () => AppNavigator.toMembershipStatus(
            context,
            MembershipStatusInfo(
              status: MembershipReviewStatus.pendiente,
              applicantLabel: 'Invitación comunitaria · $neighborhood',
              neighborhood: neighborhood,
              sentDate: '12 nov 2026',
            ),
          ),
        ),
        BsButton.text(
          label: 'Volver al acceso',
          onPressed: () => AppNavigator.toWelcome(context),
        ),
      ],
    );
  }

  Widget _buildUnavailable() {
    final reason = _unavailableReason ?? InvitationUnavailableReason.invalida;
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _backToForm();
      },
      child: BsFormScaffold(
        topBar: BsTopBar(title: 'Invitación', onBack: _backToForm),
        body: BsStatusBody(
          icon: const BsStatusIcon(kind: BsStatusKind.error),
          eyebrow: 'Invitación · No disponible',
          title: 'No pudimos usar el código',
          message:
              'Tu registro no se ha perdido. Revisa el motivo y elige cómo continuar.',
          extra: SurfaceCard(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                BsStatusChip(label: reason.chipLabel, tone: BsTone.error),
                const SizedBox(height: 10),
                Text(
                  reason.message,
                  style: AppTextStyles.secondary.copyWith(
                    color: AppColors.text,
                  ),
                ),
              ],
            ),
          ),
        ),
        actions: [
          BsButton(label: 'Ingresar otro código', onPressed: _backToForm),
          BsButton.text(
            label: 'Volver a mis datos',
            onPressed: () => Navigator.of(context).maybePop(),
          ),
        ],
      ),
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
