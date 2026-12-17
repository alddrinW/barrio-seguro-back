import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/seguridad/security_widgets.dart';

class SecurityHubScreen extends StatelessWidget {
  const SecurityHubScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const ModuleTopBar(title: 'Seguridad y gestión'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Accesos y validación',
                      style: TextStyle(
                        fontFamily: AppFonts.heading,
                        fontSize: 22,
                        fontWeight: FontWeight.w700,
                        color: AppColors.text,
                      ),
                    ),
                    const SizedBox(height: 6),
                    const Text(
                      'Administra roles, permisos de cuentas y validación de reportes comunitarios.',
                      style: TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 13,
                        color: AppColors.textSecondary,
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 20),
                    SurfaceCard(
                      child: Column(
                        children: [
                          GestureDetector(
                            onTap: () => AppNavigator.toRolesPermissions(context),
                            behavior: HitTestBehavior.opaque,
                            child: const IconListTile(
                              icon: Icons.lock_outline_rounded,
                              title: 'Roles y permisos',
                              subtitle: 'Alcances por tipo de cuenta',
                              showDivider: true,
                            ),
                          ),
                          GestureDetector(
                            onTap: () => AppNavigator.toEditUserAccess(context),
                            behavior: HitTestBehavior.opaque,
                            child: const IconListTile(
                              icon: Icons.manage_accounts_outlined,
                              title: 'Editar usuario y acceso',
                              subtitle: 'Cambiar rol, suspender o bloquear',
                              showDivider: true,
                            ),
                          ),
                          GestureDetector(
                            onTap: () => AppNavigator.toPendingReports(context),
                            behavior: HitTestBehavior.opaque,
                            child: const IconListTile(
                              icon: Icons.fact_check_outlined,
                              title: 'Reportes por validar',
                              subtitle: 'Revisar o derivar a instituciones',
                              showDivider: false,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
