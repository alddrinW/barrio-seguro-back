import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// ACC 07 · Cuenta registrada.
class AccountCreatedScreen extends StatelessWidget {
  const AccountCreatedScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final profile = scope.session.profile;
    return BsFormScaffold(
      body: BsStatusBody(
        icon: const BsStatusIcon(kind: BsStatusKind.success),
        eyebrow: 'Registro completo',
        title: '¡Ya eres parte!',
        message: 'Tu cuenta de morador está lista.',
        extra: Column(
          children: [
            BsNoteCard(
              tone: BsTone.success,
              title: 'Pertenencia validada',
              message: profile == null
                  ? 'Barrio Jipiro'
                  : '${profile.fullName} · Barrio ${profile.neighborhood}',
            ),
            const SizedBox(height: 16),
            Text(
              'Ahora puedes consultar tu perfil. Las funciones de morador se activan según tu rol.',
              textAlign: TextAlign.center,
              style: AppTextStyles.secondary,
            ),
          ],
        ),
      ),
      actions: [
        BsButton(
          label: 'Ir a mi perfil',
          // Inicio queda debajo para que "Volver" y la barra inferior funcionen.
          onPressed: () => Navigator.of(context)
            ..pushNamedAndRemoveUntil(AppRoutes.home, (_) => false)
            ..pushNamed(AppRoutes.profile),
        ),
        BsButton.text(
          label: 'Volver a iniciar sesión',
          onPressed: () {
            scope.session.signOut();
            AppNavigator.toLoginFresh(context);
          },
        ),
      ],
    );
  }
}
