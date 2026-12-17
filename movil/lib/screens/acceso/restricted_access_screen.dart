import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// ACC 31 · Acceso restringido.
class RestrictedAccessScreen extends StatelessWidget {
  const RestrictedAccessScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    final profile = scope.session.profile;
    final neighborhood = profile?.neighborhood ?? 'Jipiro';
    final roleLabel = profile?.roleLabel ?? 'Morador';

    return BsFormScaffold(
      topBar: const AppHeader(),
      bottomNavigation: const AppBottomNav(active: AppNavItem.profile),
      body: BsStatusBody(
        icon: const BsStatusIcon(kind: BsStatusKind.closed),
        eyebrow: 'Autorización · Acceso restringido',
        title: 'No tienes permiso',
        message:
            'Tu cuenta está activa, pero tu rol no puede acceder a esta sección.',
        extra: BsNoteCard(
          title: 'No es un error de contraseña',
          message:
              'Barrio: $neighborhood · Rol actual: $roleLabel. Puedes seguir '
              'usando las funciones habilitadas para tu rol.',
        ),
      ),
      actions: [
        BsButton(
          label: 'Volver a mi perfil',
          onPressed: () => AppNavigator.toProfile(context),
        ),
        BsButton.text(
          label: 'Cerrar sesión',
          onPressed: () {
            scope.session.signOut();
            AppNavigator.toWelcome(context);
          },
        ),
      ],
    );
  }
}
