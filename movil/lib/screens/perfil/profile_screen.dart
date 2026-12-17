import 'package:material_ui/material_ui.dart';

import '../../models/account_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// ACC 12 · Mi perfil. Tras guardar cambios muestra ACC 23 (snackbar).
class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  Future<void> _edit(BuildContext context) async {
    final messenger = ScaffoldMessenger.of(context);
    final saved = await Navigator.of(context)
        .pushNamed<bool>(AppRoutes.editProfile);
    if (saved == true) {
      messenger
        ..hideCurrentSnackBar()
        ..showSnackBar(
          const SnackBar(
            content: Text('Cambios guardados. Tu rol y validación no cambian.'),
          ),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    final scope = AppScope.of(context);
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            const AppHeader(),
            Expanded(
              child: ListenableBuilder(
                listenable: scope.session,
                builder: (context, _) {
                  final profile = scope.session.profile;
                  if (profile == null) return const _SignedOut();
                  return _ProfileBody(
                    profile: profile,
                    onEdit: () => _edit(context),
                    onSignOut: () {
                      scope.session.signOut();
                      AppNavigator.toWelcome(context);
                    },
                  );
                },
              ),
            ),
            const AppBottomNav(active: AppNavItem.profile),
          ],
        ),
      ),
    );
  }
}

class _ProfileBody extends StatelessWidget {
  final UserProfile profile;
  final VoidCallback onEdit;
  final VoidCallback onSignOut;

  const _ProfileBody({
    required this.profile,
    required this.onEdit,
    required this.onSignOut,
  });

  @override
  Widget build(BuildContext context) {
    final digits = profile.nationalIdMasked.replaceAll('•', '');
    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(16, 24, 16, 24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ExcludeSemantics(
            child: CircleAvatar(
              radius: 36,
              backgroundColor: AppColors.primarySoft,
              child: Text(
                profile.initials,
                style: AppTextStyles.section.copyWith(color: AppColors.primary),
              ),
            ),
          ),
          const SizedBox(height: 16),
          Semantics(
            header: true,
            child: Text(profile.fullName, style: AppTextStyles.section),
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              BsStatusChip(
                label: profile.verified
                    ? 'Morador validado'
                    : 'Validación pendiente',
                tone: profile.verified ? BsTone.success : BsTone.warning,
              ),
              BsStatusChip(label: profile.neighborhood),
            ],
          ),
          const SizedBox(height: 16),
          _Card(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
            children: [
              BsInfoItem(
                label: 'Cédula',
                value: profile.nationalIdMasked,
                semanticValue: 'Oculta, termina en $digits',
                note: 'Protegido',
              ),
              const Divider(height: 1, color: AppColors.divider),
              BsInfoItem(
                label: 'Teléfono',
                value: profile.phoneMasked,
                semanticValue:
                    'Oculto, termina en ${profile.phone.substring(profile.phone.length - 2)}',
              ),
              const Divider(height: 1, color: AppColors.divider),
              BsInfoItem(
                label: 'Correo electrónico',
                value: profile.email ?? 'Sin correo registrado',
              ),
              const Divider(height: 1, color: AppColors.divider),
              BsInfoItem(
                label: 'Dirección',
                value: profile.address,
                note: 'Solo visible para ti y la validación autorizada',
              ),
              const Divider(height: 1, color: AppColors.divider),
              BsInfoItem(label: 'Sector', value: profile.sector),
              const Divider(height: 1, color: AppColors.divider),
              BsInfoItem(
                label: 'Rol',
                value: profile.roleLabel,
                note: 'Asignado por la comunidad',
              ),
            ],
          ),
          const SizedBox(height: 16),
          _Card(
            children: [
              BsSettingsRow(label: 'Editar perfil', onTap: onEdit),
              BsSettingsRow(
                label: 'Unidad familiar · Familia ${profile.lastName}',
                onTap: () =>
                    UiFeedback.showInDevelopment(context, 'Unidad familiar'),
              ),
              BsSettingsRow(
                label: 'Cambiar contraseña',
                onTap: () => AppNavigator.toChangePassword(context),
              ),
              BsSettingsRow(
                label: 'Cerrar sesión',
                destructive: true,
                onTap: onSignOut,
              ),
            ],
          ),
          const SizedBox(height: 16),
          const BsAlert(
            tone: BsTone.info,
            title: 'Privacidad por rol',
            message:
                'Cédula, barrio, rol y verificación están protegidos. Cambiar dirección o '
                'sector inicia una nueva revisión.',
          ),
        ],
      ),
    );
  }
}

class _Card extends StatelessWidget {
  final List<Widget> children;
  final EdgeInsetsGeometry padding;

  const _Card({required this.children, this.padding = EdgeInsets.zero});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: padding,
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: Material(
        color: Colors.transparent,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: children,
        ),
      ),
    );
  }
}

class _SignedOut extends StatelessWidget {
  const _SignedOut();

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const BsStateView.empty(
            title: 'Inicia sesión para ver tu perfil',
            message: 'Tus datos solo se muestran con la sesión iniciada.',
          ),
          const SizedBox(height: 16),
          BsButton(
            label: 'Iniciar sesión',
            onPressed: () => AppNavigator.toWelcome(context),
          ),
        ],
      ),
    );
  }
}
