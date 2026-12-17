import 'package:material_ui/material_ui.dart';

import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/cuidado_participacion/cp_widgets.dart';

class Ecu911Screen extends StatelessWidget {
  const Ecu911Screen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const CpTopBar(title: 'ECU 911'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                child: _Ecu911Content(
                  onClose: () => AppNavigator.back(context),
                  closeLabel: 'Volver',
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

Future<void> showEcu911Modal(BuildContext context) {
  return showCpModalSheet<void>(
    context: context,
    title: 'ECU 911',
    subtitle: 'Si hay peligro inmediato, llama al 911. Un aviso no reemplaza la llamada.',
    builder: (sheetContext) => _Ecu911Content(
      onClose: () => Navigator.of(sheetContext).pop(),
      closeLabel: 'Cerrar',
    ),
  );
}

class _Ecu911Content extends StatelessWidget {
  final VoidCallback onClose;
  final String closeLabel;

  const _Ecu911Content({
    required this.onClose,
    required this.closeLabel,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: AppColors.dangerSoft,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: const Color(0xFFF3C5C0)),
          ),
          child: Row(
            children: [
              Container(
                width: 60,
                height: 60,
                decoration: BoxDecoration(
                  color: AppColors.danger,
                  borderRadius: BorderRadius.circular(14),
                ),
                alignment: Alignment.center,
                child: const Text(
                  '911',
                  style: TextStyle(
                    fontFamily: AppFonts.heading,
                    fontSize: 22,
                    fontWeight: FontWeight.w700,
                    color: AppColors.white,
                  ),
                ),
              ),
              const SizedBox(width: 14),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Atención de emergencias reales',
                      style: TextStyle(
                        fontFamily: AppFonts.heading,
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: AppColors.danger,
                      ),
                    ),
                    SizedBox(height: 4),
                    Text(
                      'Disponible las 24 horas para policía, bomberos y atención médica urgente.',
                      style: TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 12,
                        color: AppColors.text,
                        height: 1.4,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        SurfaceCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: const [
              SectionTitle('Qué indicar al operador'),
              SizedBox(height: 10),
              _GuidePoint(text: 'Dirección o referencia exacta en Jipiro.'),
              SizedBox(height: 8),
              _GuidePoint(text: 'Qué está ocurriendo y si hay personas en riesgo.'),
              SizedBox(height: 8),
              _GuidePoint(text: 'Mantén la línea libre hasta recibir confirmación.'),
            ],
          ),
        ),
        const SizedBox(height: 18),
        CpPrimaryButton.danger(
          label: 'Llamar al 911',
          icon: Icons.call_rounded,
          onPressed: () {
            UiFeedback.showInDevelopment(context, 'Marcación directa al 911');
          },
        ),
        const SizedBox(height: 10),
        OutlinedActionButton(
          label: closeLabel,
          primary: false,
          onPressed: onClose,
        ),
      ],
    );
  }
}

class _GuidePoint extends StatelessWidget {
  final String text;

  const _GuidePoint({required this.text});

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Icon(Icons.check_circle_outline, size: 17, color: AppColors.primary),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            text,
            style: const TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 12,
              color: AppColors.text,
              height: 1.35,
            ),
          ),
        ),
      ],
    );
  }
}
