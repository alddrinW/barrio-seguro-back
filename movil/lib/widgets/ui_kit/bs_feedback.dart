import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import 'bs_button.dart';

enum BsTone { info, warning, error, success }

extension on BsTone {
  Color get soft {
    switch (this) {
      case BsTone.info:
        return AppColors.primarySoft;
      case BsTone.warning:
        return AppColors.warningSoft;
      case BsTone.error:
        return AppColors.dangerSoft;
      case BsTone.success:
        return AppColors.successSoft;
    }
  }

  Color get strong {
    switch (this) {
      case BsTone.info:
        return AppColors.primary;
      case BsTone.warning:
        return AppColors.warningText;
      case BsTone.error:
        return AppColors.danger;
      case BsTone.success:
        return AppColors.success;
    }
  }

  IconData get icon {
    switch (this) {
      case BsTone.info:
        return Icons.info_rounded;
      case BsTone.warning:
        return Icons.error_rounded;
      case BsTone.error:
        return Icons.error_rounded;
      case BsTone.success:
        return Icons.check_circle_rounded;
    }
  }

  String get spoken {
    switch (this) {
      case BsTone.info:
        return 'Información';
      case BsTone.warning:
        return 'Aviso';
      case BsTone.error:
        return 'Error';
      case BsTone.success:
        return 'Listo';
    }
  }
}

/// Alerta en línea del UI Kit (información, aviso, error, éxito).
///
/// Se anuncia sola a los lectores de pantalla al aparecer (`liveRegion`).
class BsAlert extends StatelessWidget {
  final BsTone tone;
  final String title;
  final String? message;

  const BsAlert({
    super.key,
    required this.tone,
    required this.title,
    this.message,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      liveRegion: true,
      container: true,
      label: '${tone.spoken}. $title. ${message ?? ''}',
      excludeSemantics: true,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.fromLTRB(12, 12, 14, 12),
        decoration: BoxDecoration(
          color: tone.soft,
          borderRadius: BorderRadius.circular(10),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(tone.icon, size: 22, color: tone.strong),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: AppTextStyles.strong),
                  if (message != null) ...[
                    const SizedBox(height: 2),
                    Text(
                      message!,
                      style: AppTextStyles.secondary.copyWith(
                        color: AppColors.text,
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Chip de estado del UI Kit ("Por validar", "Resuelto"…). Texto de 12 px.
class BsStatusChip extends StatelessWidget {
  final String label;
  final BsTone? tone;

  const BsStatusChip({super.key, required this.label, this.tone});

  @override
  Widget build(BuildContext context) {
    final fg = switch (tone) {
      null => AppColors.textMuted,
      BsTone.warning => AppColors.warningText,
      BsTone.error => AppColors.danger,
      BsTone.success => AppColors.success,
      BsTone.info => AppColors.primary,
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: tone?.soft ?? Colors.transparent,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Text(
        label,
        style: AppTextStyles.helper.copyWith(
          color: fg,
          fontWeight: FontWeight.w500,
        ),
      ),
    );
  }
}

/// Íconos de estado grandes del UI Kit (88 dp).
enum BsStatusKind { success, pending, error, closed, email }

class BsStatusIcon extends StatelessWidget {
  final BsStatusKind kind;
  final double size;

  const BsStatusIcon({super.key, required this.kind, this.size = 88});

  @override
  Widget build(BuildContext context) {
    final (IconData icon, Color fg, Color bg) = switch (kind) {
      BsStatusKind.success => (
        Icons.check_rounded,
        AppColors.success,
        AppColors.successSoft,
      ),
      BsStatusKind.pending => (
        Icons.more_horiz_rounded,
        AppColors.warningText,
        AppColors.warningSoft,
      ),
      BsStatusKind.error => (
        Icons.priority_high_rounded,
        AppColors.danger,
        AppColors.dangerSoft,
      ),
      BsStatusKind.closed => (
        Icons.close_rounded,
        AppColors.textMuted,
        Colors.transparent,
      ),
      BsStatusKind.email => (
        Icons.alternate_email_rounded,
        AppColors.primary,
        AppColors.primarySoft,
      ),
    };
    // Decorativo: el título de la pantalla ya comunica el estado.
    return ExcludeSemantics(
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(color: bg, shape: BoxShape.circle),
        child: Icon(icon, size: size * 0.5, color: fg),
      ),
    );
  }
}

/// Tarjeta de nota con título y texto (p. ej. "¿No lo encuentras?").
class BsNoteCard extends StatelessWidget {
  final String title;
  final String message;
  final BsTone? tone;

  const BsNoteCard({
    super.key,
    required this.title,
    required this.message,
    this.tone,
  });

  @override
  Widget build(BuildContext context) {
    return MergeSemantics(
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: tone?.soft ?? AppColors.white,
          borderRadius: BorderRadius.circular(12),
          border: tone == null ? Border.all(color: AppColors.border) : null,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(title, style: AppTextStyles.strong),
            const SizedBox(height: 6),
            Text(message, style: AppTextStyles.secondary),
          ],
        ),
      ),
    );
  }
}

/// Hoja inferior del UI Kit: título, explicación, acción principal y secundaria.
///
/// Devuelve `true` si se pulsó la secundaria.
Future<bool> showBsSheet(
  BuildContext context, {
  required String title,
  required String message,
  String primaryLabel = 'Entendido',
  String? secondaryLabel,
}) async {
  final result = await showModalBottomSheet<bool>(
    context: context,
    isScrollControlled: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
    ),
    builder: (ctx) => SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Semantics(
              header: true,
              child: Text(title, style: AppTextStyles.section),
            ),
            const SizedBox(height: 10),
            Text(
              message,
              style: AppTextStyles.secondary.copyWith(fontSize: 16),
            ),
            const SizedBox(height: 20),
            BsButton(
              label: primaryLabel,
              onPressed: () => Navigator.of(ctx).pop(false),
            ),
            if (secondaryLabel != null) ...[
              const SizedBox(height: 8),
              BsButton.text(
                label: secondaryLabel,
                onPressed: () => Navigator.of(ctx).pop(true),
              ),
            ],
          ],
        ),
      ),
    ),
  );
  return result ?? false;
}

/// Estado de carga, error o vacío para listas y paneles.
class BsStateView extends StatelessWidget {
  final BsStateKind kind;
  final String title;
  final String message;
  final String? primaryLabel;
  final VoidCallback? onPrimary;
  final String? secondaryLabel;
  final VoidCallback? onSecondary;

  const BsStateView.loading({
    super.key,
    required this.title,
    required this.message,
  }) : kind = BsStateKind.loading,
       primaryLabel = null,
       onPrimary = null,
       secondaryLabel = null,
       onSecondary = null;

  const BsStateView.error({
    super.key,
    required this.title,
    required this.message,
    this.primaryLabel = 'Reintentar',
    required this.onPrimary,
    this.secondaryLabel,
    this.onSecondary,
  }) : kind = BsStateKind.error;

  const BsStateView.empty({
    super.key,
    required this.title,
    required this.message,
    this.primaryLabel,
    this.onPrimary,
    this.secondaryLabel,
    this.onSecondary,
  }) : kind = BsStateKind.empty;

  @override
  Widget build(BuildContext context) {
    final (IconData icon, Color color) = switch (kind) {
      BsStateKind.loading => (Icons.schedule_rounded, AppColors.primary),
      BsStateKind.error => (Icons.warning_amber_rounded, AppColors.danger),
      BsStateKind.empty => (Icons.search_rounded, AppColors.primary),
    };
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Semantics(
            liveRegion: true,
            container: true,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    ExcludeSemantics(child: Icon(icon, color: color, size: 22)),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        title,
                        style: AppTextStyles.section.copyWith(fontSize: 18),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(message, style: AppTextStyles.secondary),
              ],
            ),
          ),
          if (kind == BsStateKind.loading) ...[
            const SizedBox(height: 16),
            const _SkeletonBar(widthFactor: 1),
            const SizedBox(height: 10),
            const _SkeletonBar(widthFactor: 0.85),
            const SizedBox(height: 10),
            const _SkeletonBar(widthFactor: 0.7),
          ],
          if (primaryLabel != null || secondaryLabel != null) ...[
            const SizedBox(height: 16),
            if (primaryLabel != null)
              BsButton(
                label: primaryLabel!,
                onPressed: onPrimary,
                icon: _primaryIcon,
              ),
            if (secondaryLabel != null) ...[
              const SizedBox(height: 8),
              BsButton.outline(label: secondaryLabel!, onPressed: onSecondary),
            ],
          ],
        ],
      ),
    );
  }

  IconData? get _primaryIcon =>
      kind == BsStateKind.error ? Icons.refresh_rounded : null;
}

enum BsStateKind { loading, error, empty }

class _SkeletonBar extends StatelessWidget {
  final double widthFactor;

  const _SkeletonBar({required this.widthFactor});

  @override
  Widget build(BuildContext context) {
    return FractionallySizedBox(
      widthFactor: widthFactor,
      child: Container(
        height: 10,
        decoration: BoxDecoration(
          color: AppColors.primarySoft,
          borderRadius: BorderRadius.circular(5),
        ),
      ),
    );
  }
}

/// Hoja inferior con formulario: título, botón "Cerrar" de 48 dp y contenido
/// desplazable que respeta el teclado. Reemplaza a los modales del UI Kit.
Future<T?> showBsFormSheet<T>(
  BuildContext context, {
  required String title,
  String? subtitle,
  required WidgetBuilder builder,
}) {
  return showModalBottomSheet<T>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    showDragHandle: false,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
    ),
    builder: (ctx) => Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(ctx).bottom),
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(16, 8, 8, 16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.only(top: 10),
                    child: Semantics(
                      header: true,
                      child: Text(title, style: AppTextStyles.section),
                    ),
                  ),
                ),
                IconButton(
                  tooltip: 'Cerrar',
                  constraints: const BoxConstraints(
                    minWidth: 48,
                    minHeight: 48,
                  ),
                  onPressed: () => Navigator.of(ctx).pop(),
                  icon: const Icon(
                    Icons.close_rounded,
                    color: AppColors.primary,
                  ),
                ),
              ],
            ),
            if (subtitle != null)
              Padding(
                padding: const EdgeInsets.only(right: 8, top: 2),
                child: Text(subtitle, style: AppTextStyles.helper),
              ),
            const SizedBox(height: 12),
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: builder(ctx),
            ),
          ],
        ),
      ),
    ),
  );
}
