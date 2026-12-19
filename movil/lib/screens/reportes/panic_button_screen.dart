import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/reportes/report_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// MOR-REP 34 · Botón de pánico. No envía nada: lleva a la confirmación.
class PanicButtonScreen extends StatelessWidget {
  const PanicButtonScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Registrar emergencia'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const BsPageHeading(
            title: 'Registrar emergencia',
            subtitle:
                'Si hay peligro inmediato, llama al 911 en cuanto sea seguro.',
          ),
          const SizedBox(height: 20),
          Center(
            child: _PanicButton(
              onTap: () => AppNavigator.toConfirmEmergency(context),
            ),
          ),
          const SizedBox(height: 20),
          const Text(
            'No se enviará nada hasta que confirmes en el siguiente paso.',
            textAlign: TextAlign.center,
            style: AppTextStyles.secondary,
          ),
          const SizedBox(height: 20),
          const Emergency911Card(),
        ],
      ),
      actions: [
        BsButton.outline(
          label: 'No es urgente: crear aviso',
          onPressed: () => AppNavigator.toNewReport(context),
        ),
        BsButton.text(
          label: 'Volver al inicio',
          onPressed: () => AppNavigator.toHome(context),
        ),
      ],
    );
  }
}

class _PanicButton extends StatelessWidget {
  final VoidCallback onTap;

  const _PanicButton({required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      label: 'Pedir ayuda. Abre la confirmación.',
      excludeSemantics: true,
      onTap: onTap,
      child: Material(
        color: AppColors.danger,
        shape: const CircleBorder(
          side: BorderSide(color: AppColors.dangerSoft, width: 10),
        ),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: SizedBox.square(
            dimension: 200,
            child: Padding(
              padding: const EdgeInsets.all(32),
              // El texto ampliado se ajusta al círculo.
              child: FittedBox(
                fit: BoxFit.scaleDown,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(
                      Icons.sos_rounded,
                      size: 56,
                      color: AppColors.white,
                    ),
                    Text(
                      'Pedir ayuda',
                      style: AppTextStyles.strong.copyWith(
                        fontSize: 18,
                        color: AppColors.white,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
