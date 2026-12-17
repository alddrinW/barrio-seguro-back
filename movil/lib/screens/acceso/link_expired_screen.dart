import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// ACC 17 · Solicita un enlace nuevo (enlace usado, vencido o inválido).
class LinkExpiredScreen extends StatelessWidget {
  const LinkExpiredScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return BsFormScaffold(
      topBar: const BsTopBar(),
      body: const BsStatusBody(
        icon: BsStatusIcon(kind: BsStatusKind.error),
        eyebrow: 'Recuperación · Enlace no válido',
        title: 'Solicita un enlace nuevo',
        message: 'El enlace no es válido, ya se usó o venció. No hemos cambiado tu contraseña.',
        extra: BsNoteCard(
          title: 'Tu cuenta sigue protegida',
          message: 'Pide otro enlace desde recuperación. Cada enlace sirve una sola vez y por tiempo limitado.',
        ),
      ),
      actions: [
        BsButton(
          label: 'Solicitar nuevo enlace',
          onPressed: () => Navigator.of(context).pushNamedAndRemoveUntil(
            AppRoutes.recoverPassword,
            (route) => route.settings.name == AppRoutes.welcome,
          ),
        ),
        BsButton.text(
          label: 'Volver al acceso',
          onPressed: () => AppNavigator.toLoginFresh(context),
        ),
      ],
    );
  }
}
