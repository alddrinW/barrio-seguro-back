import 'package:material_ui/material_ui.dart';

import '../../models/interbarrial_models.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';

/// "Presidencia · Jipiro" + nota de contexto.
class PresidencyTag extends StatelessWidget {
  final String? note;

  const PresidencyTag({super.key, this.note});

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: 8,
      runSpacing: 4,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        const BsStatusChip(label: 'Presidencia · Jipiro', tone: BsTone.info),
        if (note != null) Text(note!, style: AppTextStyles.helper),
      ],
    );
  }
}

BsTone? linkStatusTone(LinkStatus status) {
  switch (status) {
    case LinkStatus.vinculado:
      return BsTone.success;
    case LinkStatus.esperando:
      return BsTone.warning;
    case LinkStatus.porRevisar:
      return BsTone.info;
    case LinkStatus.rechazado:
      return BsTone.error;
  }
}

/// Bloque azul con candado (qué se comparte / qué queda privado).
class LockInfoCard extends StatelessWidget {
  final String title;
  final String message;
  final List<String> items;

  const LockInfoCard({
    super.key,
    required this.title,
    required this.message,
    this.items = const [],
  });

  @override
  Widget build(BuildContext context) {
    return MergeSemantics(
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: AppColors.primarySoft,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const ExcludeSemantics(
              child: Icon(
                Icons.lock_outline_rounded,
                color: AppColors.primary,
                size: 20,
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: AppTextStyles.strong),
                  const SizedBox(height: 4),
                  for (final item in items)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 2),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const ExcludeSemantics(
                            child: Padding(
                              padding: EdgeInsets.only(top: 2, right: 6),
                              child: Icon(
                                Icons.check_rounded,
                                size: 16,
                                color: AppColors.success,
                              ),
                            ),
                          ),
                          Expanded(
                            child: Text(
                              item,
                              style: AppTextStyles.secondary.copyWith(
                                color: AppColors.text,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  Text(
                    message,
                    style: AppTextStyles.secondary.copyWith(
                      color: AppColors.text,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Hoja de confirmación de los modales interbarriales. Devuelve `true` al
/// confirmar.
Future<bool> showInterConfirmSheet(
  BuildContext context, {
  required String title,
  required List<Widget> body,
  String cancelLabel = 'Volver',
  required String confirmLabel,
  IconData? confirmIcon,
  bool destructive = false,
}) async {
  final result = await showBsFormSheet<bool>(
    context,
    title: title,
    builder: (ctx) => Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        ...body,
        const SizedBox(height: 16),
        BsButton(
          label: confirmLabel,
          icon: confirmIcon,
          variant: destructive
              ? BsButtonVariant.danger
              : BsButtonVariant.primary,
          onPressed: () => Navigator.of(ctx).pop(true),
        ),
        const SizedBox(height: 8),
        BsButton.text(
          label: cancelLabel,
          onPressed: () => Navigator.of(ctx).pop(false),
        ),
      ],
    ),
  );
  return result ?? false;
}

void showInterSnack(BuildContext context, String message) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(message)));
}
