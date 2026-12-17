import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/ui_kit/bs_button.dart';

/// ACC 01 · Bienvenida.
class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: CustomScrollView(
          slivers: [
            SliverFillRemaining(
              hasScrollBody: false,
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 24, 16, 16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Center(
                      child: Container(
                        width: 120,
                        height: 120,
                        color: AppColors.white,
                        padding: const EdgeInsets.all(16),
                        child: Image.asset(
                          'assets/images/logo_barrio_seguro.png',
                          semanticLabel: 'Barrio Seguro',
                          fit: BoxFit.contain,
                        ),
                      ),
                    ),
                    const SizedBox(height: 32),
                    Semantics(
                      header: true,
                      child: const Text(
                        'Juntos por un barrio más seguro',
                        textAlign: TextAlign.center,
                        style: AppTextStyles.title,
                      ),
                    ),
                    const SizedBox(height: 14),
                    Text(
                      'Conecta con tu comunidad desde cualquier lugar.',
                      textAlign: TextAlign.center,
                      style: AppTextStyles.secondary.copyWith(fontSize: 16),
                    ),
                    const Spacer(),
                    const SizedBox(height: 32),
                    BsButton(
                      label: 'Ya tengo cuenta',
                      onPressed: () => AppNavigator.toLogin(context),
                    ),
                    const SizedBox(height: 8),
                    BsButton.outline(
                      label: 'Crear una cuenta',
                      onPressed: () => AppNavigator.toRegister(context),
                    ),
                    const SizedBox(height: 8),
                    BsButton.text(
                      label: 'Tengo una invitación comunitaria',
                      onPressed: () => UiFeedback.showInDevelopment(
                        context,
                        'Invitación comunitaria',
                      ),
                    ),
                    BsButton.text(
                      label: 'Soy colaborador externo',
                      onPressed: () => UiFeedback.showInDevelopment(
                        context,
                        'Colaborador externo',
                      ),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      'Tu información se usa solo para tu cuenta y tu pertenencia al barrio.',
                      textAlign: TextAlign.center,
                      style: AppTextStyles.helper,
                    ),
                    if (kDebugMode) ...[
                      const SizedBox(height: 4),
                      BsButton.text(
                        label: 'Modo demo',
                        icon: Icons.tune_rounded,
                        onPressed: () => AppNavigator.toDemo(context),
                      ),
                    ],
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
