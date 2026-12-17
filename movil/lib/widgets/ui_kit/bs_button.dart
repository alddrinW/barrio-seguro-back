import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';

/// Variantes de botón del UI Kit.
enum BsButtonVariant {
  /// Azul relleno: acción principal.
  primary,

  /// Borde azul: acción alternativa.
  outline,

  /// Mostaza: reportar o destacar.
  accent,

  /// Borde rojo: acción destructiva.
  danger,

  /// Solo texto azul: enlaces y acciones terciarias.
  text,
}

/// Botón del UI Kit con estados normal, deshabilitado y "Procesando…".
///
/// Altura mínima de 48 dp; crece con el tamaño de texto del sistema.
class BsButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final BsButtonVariant variant;
  final bool loading;
  final IconData? icon;
  final bool expand;

  /// Texto para lectores de pantalla cuando la etiqueta visible no basta.
  final String? semanticLabel;

  const BsButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = BsButtonVariant.primary,
    this.loading = false,
    this.icon,
    this.expand = true,
    this.semanticLabel,
  });

  const BsButton.outline({
    super.key,
    required this.label,
    required this.onPressed,
    this.loading = false,
    this.icon,
    this.expand = true,
    this.semanticLabel,
  }) : variant = BsButtonVariant.outline;

  const BsButton.text({
    super.key,
    required this.label,
    required this.onPressed,
    this.loading = false,
    this.icon,
    this.expand = true,
    this.semanticLabel,
  }) : variant = BsButtonVariant.text;

  bool get _enabled => onPressed != null && !loading;

  Color get _foreground {
    switch (variant) {
      case BsButtonVariant.primary:
        return AppColors.white;
      case BsButtonVariant.accent:
        return AppColors.warningText;
      case BsButtonVariant.outline:
      case BsButtonVariant.text:
        return AppColors.primary;
      case BsButtonVariant.danger:
        return AppColors.danger;
    }
  }

  @override
  Widget build(BuildContext context) {
    // En carga se conserva el estilo activo (como en el Kit) pero sin acción.
    final showDisabled = onPressed == null && !loading;
    final fg = showDisabled
        ? (variant == BsButtonVariant.text
              ? AppColors.disabled
              : AppColors.white)
        : _foreground;

    final content = Row(
      mainAxisSize: MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        if (loading) ...[
          SizedBox(
            width: 16,
            height: 16,
            child: CircularProgressIndicator(strokeWidth: 2, color: fg),
          ),
          const SizedBox(width: 8),
        ] else if (icon != null) ...[
          Icon(icon, size: 18, color: fg),
          const SizedBox(width: 8),
        ],
        Flexible(
          child: Text(
            loading ? 'Procesando…' : label,
            textAlign: TextAlign.center,
            style: AppTextStyles.button.copyWith(color: fg),
          ),
        ),
      ],
    );

    final shape = RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(10),
    );
    final style = ButtonStyle(
      minimumSize: WidgetStatePropertyAll(
        Size(expand ? double.infinity : 48, 48),
      ),
      padding: const WidgetStatePropertyAll(
        EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      ),
      shape: WidgetStatePropertyAll(shape),
      elevation: const WidgetStatePropertyAll(0),
      backgroundColor: WidgetStatePropertyAll(_background(showDisabled)),
      side: WidgetStatePropertyAll(_border(showDisabled)),
      overlayColor: WidgetStatePropertyAll(_foreground.withValues(alpha: 0.08)),
    );

    // TextButton ya aporta rol de botón y estado habilitado; solo se ajusta
    // la etiqueta para que el spinner y los iconos no se lean.
    return TextButton(
      onPressed: _enabled ? onPressed : null,
      style: style,
      child: Semantics(
        label: loading ? 'Procesando' : (semanticLabel ?? label),
        child: ExcludeSemantics(child: content),
      ),
    );
  }

  Color _background(bool disabled) {
    if (variant == BsButtonVariant.text) return Colors.transparent;
    if (disabled) return AppColors.disabled;
    switch (variant) {
      case BsButtonVariant.primary:
        return AppColors.primary;
      case BsButtonVariant.accent:
        return AppColors.warning;
      case BsButtonVariant.outline:
      case BsButtonVariant.danger:
        return AppColors.white;
      case BsButtonVariant.text:
        return Colors.transparent;
    }
  }

  BorderSide _border(bool disabled) {
    if (disabled || variant == BsButtonVariant.text) return BorderSide.none;
    switch (variant) {
      case BsButtonVariant.outline:
        return const BorderSide(color: AppColors.primary, width: 1.5);
      case BsButtonVariant.danger:
        return const BorderSide(color: AppColors.danger, width: 1.5);
      default:
        return BorderSide.none;
    }
  }
}
