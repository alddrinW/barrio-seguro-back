import 'package:material_ui/material_ui.dart';

import '../../data/fake/demo_settings.dart';
import '../../data/fake/fake_auth_repository.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// Modo demo (solo desarrollo): elige como responden los repositorios
/// simulados para revisar cada estado sin backend.
class DemoScreen extends StatelessWidget {
  const DemoScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final demo = AppScope.of(context).demo;
    return ListenableBuilder(
      listenable: demo,
      builder: (context, _) => BsFormScaffold(
        topBar: const BsTopBar(title: 'Modo demo'),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const BsAlert(
              tone: BsTone.info,
              title: 'Datos ficticios',
              message:
                  'Nada se envia a un servidor. Los cambios aplican a la siguiente accion.',
            ),
            const SizedBox(height: 20),
            Semantics(
              header: true,
              child: const Text(
                'Respuesta del servidor',
                style: AppTextStyles.strong,
              ),
            ),
            const SizedBox(height: 8),
            RadioGroup<DemoScenario>(
              groupValue: demo.scenario,
              onChanged: (v) {
                if (v != null) demo.scenario = v;
              },
              child: Column(
                children: [
                  for (final s in DemoScenario.values)
                    RadioListTile<DemoScenario>(
                      value: s,
                      title: Text(s.label, style: AppTextStyles.body),
                      subtitle: Text(
                        s.description,
                        style: AppTextStyles.helper,
                      ),
                      contentPadding: EdgeInsets.zero,
                      activeColor: AppColors.primary,
                    ),
                ],
              ),
            ),
            SwitchListTile(
              value: demo.expiredResetLink,
              onChanged: (v) => demo.expiredResetLink = v,
              contentPadding: EdgeInsets.zero,
              activeThumbColor: AppColors.primary,
              title: const Text(
                'Enlace de recuperacion vencido',
                style: AppTextStyles.body,
              ),
              subtitle: const Text(
                'Al abrir el enlace del correo se muestra "Solicita un enlace nuevo".',
                style: AppTextStyles.helper,
              ),
            ),
            const SizedBox(height: 16),
            Semantics(
              header: true,
              child: const Text(
                'Estado de cuenta al iniciar sesión',
                style: AppTextStyles.strong,
              ),
            ),
            const SizedBox(height: 8),
            RadioGroup<DemoAccountState>(
              groupValue: demo.accountState,
              onChanged: (v) {
                if (v != null) demo.accountState = v;
              },
              child: Column(
                children: [
                  for (final state in DemoAccountState.values)
                    RadioListTile<DemoAccountState>(
                      value: state,
                      title: Text(state.label, style: AppTextStyles.body),
                      contentPadding: EdgeInsets.zero,
                      activeColor: AppColors.primary,
                    ),
                ],
              ),
            ),
            const SizedBox(height: 16),
            Semantics(
              header: true,
              child: const Text(
                'Pantallas por rol y acceso',
                style: AppTextStyles.strong,
              ),
            ),
            const SizedBox(height: 8),
            BsButton.outline(
              label: 'Red interbarrial (presidencia)',
              onPressed: () => AppNavigator.toInterbarrial(context),
            ),
            const SizedBox(height: 8),
            BsButton.outline(
              label: 'Resumen de la directiva',
              onPressed: () => AppNavigator.toDirectiva(context),
            ),
            const SizedBox(height: 8),
            BsButton.outline(
              label: 'Traspasar presidencia (ACC 33)',
              onPressed: () => AppNavigator.toPresidencyTransfer(context),
            ),
            const SizedBox(height: 8),
            BsButton.outline(
              label: 'Acceso restringido (ACC 31)',
              onPressed: () => AppNavigator.toRestrictedAccess(context),
            ),
            const SizedBox(height: 8),
            BsButton.outline(
              label: 'Invitación comunitaria (ACC 27)',
              onPressed: () => AppNavigator.toCommunityInvitation(context),
            ),
            const SizedBox(height: 8),
            BsButton.outline(
              label: 'Colaborador externo (ACC 32)',
              onPressed: () => AppNavigator.toExternalCollaborator(context),
            ),
            const SizedBox(height: 16),
            const BsNoteCard(
              title: 'Datos de prueba',
              message:
                  'Cedula: ${DemoAccount.nationalId}\n'
                  'Correo: ${DemoAccount.email}\n'
                  'Contrasena: ${DemoAccount.password}\n'
                  'Codigo valido: ${DemoAccount.validCode} / invalido: ${DemoAccount.invalidCode}\n'
                  'Invitacion vencida: ${DemoAccount.expiredCode} / agotada: ${DemoAccount.exhaustedCode}\n'
                  'Colaborador: ${DemoAccount.collaboratorCode}\n'
                  'Bloqueo: 5 intentos fallidos -> 15 minutos.',
            ),
          ],
        ),
      ),
    );
  }
}
