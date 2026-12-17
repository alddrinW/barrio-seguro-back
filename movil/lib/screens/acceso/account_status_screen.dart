import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import 'account_review_sheet.dart';

/// ACC 20 · Tu cuenta está inactiva.
class InactiveAccountScreen extends StatelessWidget {
  const InactiveAccountScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const _AccountBlockedView(
      eyebrow: 'Estado de cuenta',
      title: 'Tu cuenta está inactiva',
      message: 'Por ahora no tienes acceso a las funciones de morador.',
      primaryLabel: 'Contactar a la directiva',
      sheetTitle: 'Contactar a la directiva',
      sheetSubtitle:
          'Solicita la reactivación o revisión de tu cuenta en Jipiro.',
      sheetHint: 'Explica brevemente tu situación para la directiva.',
      bodyWidgets: [
        BsNoteCard(
          title: 'Solicita una revisión',
          message:
              'Comunícate con la directiva por su canal oficial. No se muestran '
              'avisos privados ni datos de otras personas mientras tu cuenta esté inactiva.',
        ),
      ],
    );
  }
}

/// ACC 35 · Tu cuenta está suspendida.
class SuspendedAccountScreen extends StatelessWidget {
  final String reason;
  final String validUntil;

  const SuspendedAccountScreen({
    super.key,
    this.reason = 'Incumplimiento de las normas de convivencia.',
    this.validUntil = 'Hasta el 20 dic 2026',
  });

  @override
  Widget build(BuildContext context) {
    return _AccountBlockedView(
      eyebrow: 'Seguridad · Estado de cuenta',
      title: 'Tu cuenta está suspendida',
      message: 'Tu acceso comunitario está restringido por una sanción.',
      primaryLabel: 'Solicitar revisión',
      sheetTitle: 'Solicitar revisión',
      sheetSubtitle: 'Envía una aclaración a la directiva sobre la sanción.',
      sheetHint: 'Describe por qué solicitas revisar esta suspensión.',
      bodyWidgets: [
        SurfaceCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const BsStatusChip(
                label: 'Suspensión temporal',
                tone: BsTone.error,
              ),
              const SizedBox(height: 12),
              const Text('Motivo', style: AppTextStyles.helper),
              const SizedBox(height: 4),
              Text(reason, style: AppTextStyles.body),
              const Divider(height: 24, color: AppColors.divider),
              const Text('Vigencia', style: AppTextStyles.helper),
              const SizedBox(height: 4),
              Text(validUntil, style: AppTextStyles.body),
            ],
          ),
        ),
        const SizedBox(height: 16),
        const BsNoteCard(
          title: 'Qué significa',
          message:
              'No puedes publicar ni ver información comunitaria hasta que termine '
              'la sanción. Cambiar la contraseña no la elimina.',
        ),
      ],
    );
  }
}

class _AccountBlockedView extends StatelessWidget {
  final String eyebrow;
  final String title;
  final String message;
  final List<Widget> bodyWidgets;
  final String primaryLabel;
  final String sheetTitle;
  final String sheetSubtitle;
  final String sheetHint;

  const _AccountBlockedView({
    required this.eyebrow,
    required this.title,
    required this.message,
    required this.bodyWidgets,
    required this.primaryLabel,
    required this.sheetTitle,
    required this.sheetSubtitle,
    required this.sheetHint,
  });

  Future<void> _openReviewSheet(BuildContext context) async {
    final messenger = ScaffoldMessenger.of(context);
    final sent = await showAccountReviewSheet(
      context,
      title: sheetTitle,
      subtitle: sheetSubtitle,
      hint: sheetHint,
    );
    if (sent && context.mounted) {
      messenger
        ..hideCurrentSnackBar()
        ..showSnackBar(
          const SnackBar(
            content: Text('Solicitud de revisión enviada a la directiva.'),
          ),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    return BsFormScaffold(
      topBar: const AppHeader(),
      body: BsStatusBody(
        icon: const BsStatusIcon(kind: BsStatusKind.closed),
        eyebrow: eyebrow,
        title: title,
        message: message,
        extra: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: bodyWidgets,
        ),
      ),
      actions: [
        BsButton(
          label: primaryLabel,
          onPressed: () => _openReviewSheet(context),
        ),
        BsButton.text(
          label: 'Volver al acceso',
          onPressed: () => AppNavigator.toWelcome(context),
        ),
      ],
    );
  }
}
