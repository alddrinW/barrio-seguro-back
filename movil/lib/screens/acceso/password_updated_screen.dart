import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// ACC 11 · Contraseña actualizada.
class PasswordUpdatedScreen extends StatelessWidget {
  const PasswordUpdatedScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return BsFormScaffold(
      body: const BsStatusBody(
        icon: BsStatusIcon(kind: BsStatusKind.success),
        eyebrow: 'Recuperación completa',
        title: 'Contraseña actualizada',
        message: 'Ya puedes volver a entrar con tu nueva contraseña.',
        extra: BsNoteCard(
          tone: BsTone.success,
          title: 'Cambio guardado',
          message: 'Tu nueva contraseña reemplaza a la anterior.',
        ),
      ),
      actions: [
        BsButton(
          label: 'Iniciar sesión',
          onPressed: () => AppNavigator.toLoginFresh(context),
        ),
      ],
    );
  }
}
