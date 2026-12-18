import 'package:material_ui/material_ui.dart';

import '../../models/cuidado_apoyo_models.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';

BsTone? contactStatusTone(ContactVisibilityStatus status) {
  switch (status) {
    case ContactVisibilityStatus.publico:
      return BsTone.success;
    case ContactVisibilityStatus.borrador:
      return BsTone.warning;
    case ContactVisibilityStatus.oculto:
      return null;
  }
}

BsTone? watchStatusTone(WatchStatus status) {
  switch (status) {
    case WatchStatus.pendiente:
      return BsTone.warning;
    case WatchStatus.activa:
      return BsTone.info;
    case WatchStatus.correccion:
      return BsTone.warning;
    case WatchStatus.finalizada:
      return BsTone.success;
    case WatchStatus.rechazada:
      return BsTone.error;
  }
}

BsTone? supportStatusTone(SupportPermissionStatus status) {
  switch (status) {
    case SupportPermissionStatus.valido:
      return BsTone.success;
    case SupportPermissionStatus.pendiente:
      return BsTone.warning;
    case SupportPermissionStatus.retirado:
      return BsTone.error;
  }
}

/// Bloque azul con candado / escudo para trazabilidad o acceso restringido.
class CuidadoLockCard extends StatelessWidget {
  final String title;
  final String message;

  const CuidadoLockCard({
    super.key,
    required this.title,
    required this.message,
  });

  @override
  Widget build(BuildContext context) {
    return MergeSemantics(
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(12),
        decoration: BoxDecoration(
          color: AppColors.primarySoft,
          borderRadius: BorderRadius.circular(10),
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
                  Text(
                    title,
                    style: AppTextStyles.strong.copyWith(
                      color: AppColors.primary,
                    ),
                  ),
                  const SizedBox(height: 2),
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

/// Controles de paginación reutilizados por Contactos y Vigilancia.
class CuidadoPagination extends StatelessWidget {
  final int page;
  final int pageCount;
  final VoidCallback onPrevious;
  final VoidCallback onNext;

  const CuidadoPagination({
    super.key,
    required this.page,
    required this.pageCount,
    required this.onPrevious,
    required this.onNext,
  });

  @override
  Widget build(BuildContext context) {
    if (pageCount <= 1) return const SizedBox.shrink();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (page < pageCount)
          BsButton.outline(label: 'Siguiente página', onPressed: onNext),
        if (page > 1) ...[
          if (page < pageCount) const SizedBox(height: 8),
          BsButton.outline(label: 'Página anterior', onPressed: onPrevious),
        ],
      ],
    );
  }
}

/// Tarjeta blanca con título de sección y campos de formulario.
class CuidadoSectionCard extends StatelessWidget {
  final String title;
  final List<Widget> children;

  const CuidadoSectionCard({
    super.key,
    required this.title,
    required this.children,
  });

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: Text(title, style: AppTextStyles.section),
          ),
          const SizedBox(height: 12),
          ...children,
        ],
      ),
    );
  }
}

void showCuidadoSnack(BuildContext context, String message) {
  ScaffoldMessenger.of(context)
    ..hideCurrentSnackBar()
    ..showSnackBar(SnackBar(content: Text(message)));
}
