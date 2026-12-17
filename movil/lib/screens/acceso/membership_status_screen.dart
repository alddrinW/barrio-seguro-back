import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/account_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import 'account_review_sheet.dart';

/// ACC 19 · Solicitud pendiente y ACC 30 · Solicitud rechazada.
class MembershipStatusScreen extends StatefulWidget {
  final MembershipStatusInfo? initialInfo;

  const MembershipStatusScreen({super.key, this.initialInfo});

  @override
  State<MembershipStatusScreen> createState() => _MembershipStatusScreenState();
}

class _MembershipStatusScreenState extends State<MembershipStatusScreen> {
  MembershipStatusInfo? _info;
  bool _initialized = false;
  bool _loading = false;
  bool _refreshing = false;
  bool _networkError = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_initialized) return;
    _initialized = true;
    if (widget.initialInfo != null) {
      _info = widget.initialInfo;
    } else {
      _loadInitial();
    }
  }

  Future<void> _loadInitial() async {
    setState(() {
      _loading = true;
      _networkError = false;
    });
    try {
      final info = await AppScope.of(context).auth.checkMembershipStatus();
      if (!mounted) return;
      setState(() {
        _info = info;
        _loading = false;
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _networkError = true;
      });
    }
  }

  Future<void> _refresh() async {
    if (_refreshing) return;
    final messenger = ScaffoldMessenger.of(context);
    setState(() {
      _refreshing = true;
      _networkError = false;
    });
    try {
      final next = await AppScope.of(context).auth.checkMembershipStatus();
      if (!mounted) return;
      setState(() {
        _info = next;
        _refreshing = false;
      });
      if (next.status == MembershipReviewStatus.pendiente) {
        messenger
          ..hideCurrentSnackBar()
          ..showSnackBar(
            const SnackBar(content: Text('Tu solicitud sigue en revisión.')),
          );
      }
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _refreshing = false;
        _networkError = true;
      });
    }
  }

  Future<void> _requestReview() async {
    final messenger = ScaffoldMessenger.of(context);
    final sent = await showAccountReviewSheet(
      context,
      title: 'Pedir revisión',
      subtitle: 'Indica por qué consideras que tu solicitud debe revisarse.',
      hint: 'Ejemplo: adjunto referencia de dirección dentro de Jipiro.',
    );
    if (sent && mounted) {
      messenger
        ..hideCurrentSnackBar()
        ..showSnackBar(
          const SnackBar(
            content: Text('Solicitud de revisión enviada a la directiva.'),
          ),
        );
    }
  }

  void _signOut() {
    AppScope.of(context).session.signOut();
    AppNavigator.toWelcome(context);
  }

  @override
  Widget build(BuildContext context) {
    final info = _info;
    if (_loading) {
      return const BsFormScaffold(
        topBar: AppHeader(),
        body: BsStateView.loading(
          title: 'Consultando tu solicitud',
          message: 'Estamos verificando el estado en la directiva.',
        ),
      );
    }
    if (info == null) {
      return BsFormScaffold(
        topBar: const AppHeader(),
        body: BsStateView.error(
          title: 'No pudimos consultar tu estado',
          message: 'Revisa tu conexión a internet e inténtalo de nuevo.',
          onPrimary: _loadInitial,
        ),
        actions: [
          BsButton.text(
            label: 'Volver al acceso',
            onPressed: () => AppNavigator.toWelcome(context),
          ),
        ],
      );
    }

    return switch (info.status) {
      MembershipReviewStatus.pendiente => _buildPending(context, info),
      MembershipReviewStatus.rechazada => _buildRejected(context, info),
      MembershipReviewStatus.aprobada => _buildApproved(context, info),
    };
  }

  Widget _buildPending(BuildContext context, MembershipStatusInfo info) {
    return BsFormScaffold(
      topBar: const AppHeader(),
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
          BsStatusBody(
            icon: const BsStatusIcon(kind: BsStatusKind.pending),
            eyebrow: 'Registro · En revisión',
            title: 'Solicitud pendiente',
            message:
                'La directiva está revisando tu pertenencia a ${info.neighborhood}.',
            extra: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Wrap(
                  alignment: WrapAlignment.center,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: 8,
                  runSpacing: 6,
                  children: [
                    const BsStatusChip(
                      label: 'En revisión',
                      tone: BsTone.warning,
                    ),
                    Text(info.applicantLabel, style: AppTextStyles.secondary),
                  ],
                ),
                const SizedBox(height: 16),
                SurfaceCard(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _TimelineStep(
                        state: _StepState.done,
                        title: 'Datos enviados',
                        subtitle: info.sentDate,
                      ),
                      const SizedBox(height: 14),
                      _TimelineStep(
                        state: _StepState.done,
                        title: 'Código comunitario aceptado',
                        subtitle: info.sentDate,
                      ),
                      const SizedBox(height: 14),
                      const _TimelineStep(
                        state: _StepState.current,
                        title: 'Revisión de la directiva',
                        subtitle: 'Puede tardar unos días',
                      ),
                      const SizedBox(height: 14),
                      const _TimelineStep(
                        state: _StepState.upcoming,
                        title: 'Acceso de morador activo',
                        subtitle: 'Te avisaremos al aprobarse',
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                Text(
                  'Mientras esté pendiente no puedes publicar avisos ni ver información comunitaria.',
                  textAlign: TextAlign.center,
                  style: AppTextStyles.helper,
                ),
              ],
            ),
          ),
        ],
      ),
      actions: [
        BsButton.outline(
          label: 'Actualizar estado',
          loading: _refreshing,
          onPressed: _refresh,
        ),
        BsButton.text(
          label: 'Cerrar sesión',
          onPressed: _refreshing ? null : _signOut,
        ),
      ],
    );
  }

  Widget _buildRejected(BuildContext context, MembershipStatusInfo info) {
    return BsFormScaffold(
      topBar: const AppHeader(),
      body: BsStatusBody(
        icon: const BsStatusIcon(kind: BsStatusKind.error),
        eyebrow: 'Registro · Solicitud rechazada',
        title: 'No se aprobó tu solicitud',
        message: 'La directiva revisó tu pertenencia a ${info.neighborhood}.',
        extra: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SurfaceCard(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const BsStatusChip(
                        label: 'Rechazada',
                        tone: BsTone.error,
                      ),
                      const SizedBox(width: 8),
                      Text(info.sentDate, style: AppTextStyles.helper),
                    ],
                  ),
                  const SizedBox(height: 12),
                  const Text('Motivo', style: AppTextStyles.helper),
                  const SizedBox(height: 4),
                  Text(
                    info.rejectionReason ??
                        'No se pudo confirmar tu pertenencia al barrio.',
                    style: AppTextStyles.body,
                  ),
                  const Divider(height: 24, color: AppColors.divider),
                  const Text('Solicitante', style: AppTextStyles.helper),
                  const SizedBox(height: 4),
                  Text(info.applicantLabel, style: AppTextStyles.body),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const BsNoteCard(
              tone: BsTone.info,
              title: 'Puedes pedir una revisión',
              message:
                  'Si hay un error, contacta a la directiva por su canal oficial e indica tu caso.',
            ),
          ],
        ),
      ),
      actions: [
        BsButton(label: 'Pedir revisión', onPressed: _requestReview),
        BsButton.text(
          label: 'Volver al acceso',
          onPressed: () => AppNavigator.toWelcome(context),
        ),
      ],
    );
  }

  Widget _buildApproved(BuildContext context, MembershipStatusInfo info) {
    final signedIn = AppScope.of(context).session.isSignedIn;
    return BsFormScaffold(
      topBar: const AppHeader(),
      body: BsStatusBody(
        icon: const BsStatusIcon(kind: BsStatusKind.success),
        eyebrow: 'Registro · Aprobado',
        title: 'Tu solicitud fue aprobada',
        message: 'Ya tienes acceso activo como morador de ${info.neighborhood}.',
        extra: BsNoteCard(
          tone: BsTone.success,
          title: 'Pertenencia confirmada',
          message: info.applicantLabel,
        ),
      ),
      actions: [
        BsButton(
          label: signedIn ? 'Ir al inicio' : 'Iniciar sesión',
          onPressed: () => signedIn
              ? AppNavigator.toHomeAfterSignIn(context)
              : AppNavigator.toLoginFresh(context),
        ),
      ],
    );
  }
}

enum _StepState { done, current, upcoming }

class _TimelineStep extends StatelessWidget {
  final _StepState state;
  final String title;
  final String subtitle;

  const _TimelineStep({
    required this.state,
    required this.title,
    required this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    final icon = switch (state) {
      _StepState.done => const Icon(
        Icons.check_circle_rounded,
        color: AppColors.success,
        size: 22,
      ),
      _StepState.current => const Icon(
        Icons.radio_button_checked_rounded,
        color: AppColors.primary,
        size: 22,
      ),
      _StepState.upcoming => const Icon(
        Icons.radio_button_unchecked_rounded,
        color: AppColors.disabled,
        size: 22,
      ),
    };
    return MergeSemantics(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ExcludeSemantics(child: icon),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: AppTextStyles.strong.copyWith(
                    color: state == _StepState.upcoming
                        ? AppColors.textMuted
                        : AppColors.text,
                  ),
                ),
                const SizedBox(height: 2),
                Text(subtitle, style: AppTextStyles.helper),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
