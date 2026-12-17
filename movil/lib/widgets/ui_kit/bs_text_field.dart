import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';

/// Acción de texto dentro del campo ("Pegar", por ejemplo).
class BsFieldAction {
  final String label;
  final VoidCallback onPressed;

  const BsFieldAction({required this.label, required this.onPressed});
}

/// Campo de texto del UI Kit: etiqueta arriba, ayuda o error abajo.
///
/// - `obscure`: agrega "Ver"/"Ocultar" (área táctil 48 dp).
/// - `locked`: solo lectura con la marca "Bloqueado".
/// - `minLines`/`maxLines` > 1: campo multilínea (motivos y mensajes).
class BsTextField extends StatefulWidget {
  final String label;
  final TextEditingController? controller;
  final FocusNode? focusNode;
  final String? hint;
  final String? helper;
  final String? error;
  final bool required;
  final bool obscure;
  final bool enabled;
  final bool locked;
  final TextInputType? keyboardType;
  final TextInputAction? textInputAction;
  final List<TextInputFormatter>? inputFormatters;
  final Iterable<String>? autofillHints;
  final int minLines;
  final int maxLines;
  final int? maxLength;
  final ValueChanged<String>? onChanged;
  final ValueChanged<String>? onSubmitted;
  final BsFieldAction? action;

  const BsTextField({
    super.key,
    required this.label,
    this.controller,
    this.focusNode,
    this.hint,
    this.helper,
    this.error,
    this.required = false,
    this.obscure = false,
    this.enabled = true,
    this.locked = false,
    this.keyboardType,
    this.textInputAction,
    this.inputFormatters,
    this.autofillHints,
    this.minLines = 1,
    this.maxLines = 1,
    this.maxLength,
    this.onChanged,
    this.onSubmitted,
    this.action,
  });

  @override
  State<BsTextField> createState() => _BsTextFieldState();
}

class _BsTextFieldState extends State<BsTextField> {
  bool _hidden = true;

  @override
  Widget build(BuildContext context) {
    final hasError = widget.error != null && widget.error!.isNotEmpty;
    final readOnly = widget.locked || !widget.enabled;
    final borderColor = hasError ? AppColors.danger : AppColors.border;
    final fill = readOnly ? AppColors.background : AppColors.white;

    OutlineInputBorder border(Color color, [double width = 1]) =>
        OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: BorderSide(color: color, width: width),
        );

    Widget? suffix;
    if (widget.locked) {
      suffix = const Padding(
        padding: EdgeInsets.only(right: 14),
        child: Center(
          widthFactor: 1,
          child: Text('Bloqueado', style: AppTextStyles.helper),
        ),
      );
    } else if (widget.obscure) {
      suffix = _SuffixTextButton(
        label: _hidden ? 'Ver' : 'Ocultar',
        semanticLabel: _hidden ? 'Mostrar contraseña' : 'Ocultar contraseña',
        onPressed: widget.enabled
            ? () => setState(() => _hidden = !_hidden)
            : null,
      );
    } else if (widget.action != null) {
      suffix = _SuffixTextButton(
        label: widget.action!.label,
        onPressed: widget.enabled ? widget.action!.onPressed : null,
      );
    }

    final multiline = widget.maxLines > 1;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ExcludeSemantics(
          child: Text(
            widget.required ? '${widget.label} *' : widget.label,
            style: AppTextStyles.label,
          ),
        ),
        const SizedBox(height: 6),
        // Nombre accesible del campo = su etiqueta visible; la ayuda o el
        // error se leen como pista del mismo campo.
        Semantics(
          label: widget.required
              ? '${widget.label}, obligatorio'
              : widget.label,
          hint: hasError ? 'Error: ${widget.error}' : widget.helper,
          child: TextField(
            controller: widget.controller,
            focusNode: widget.focusNode,
            enabled: widget.enabled,
            readOnly: widget.locked,
            obscureText: widget.obscure && _hidden,
            enableSuggestions: !widget.obscure,
            autocorrect: !widget.obscure,
            keyboardType: multiline
                ? TextInputType.multiline
                : widget.keyboardType,
            textInputAction: widget.textInputAction,
            inputFormatters: widget.inputFormatters,
            autofillHints: widget.autofillHints,
            minLines: widget.obscure ? 1 : widget.minLines,
            maxLines: widget.obscure ? 1 : widget.maxLines,
            maxLength: widget.maxLength,
            onChanged: widget.onChanged,
            onSubmitted: widget.onSubmitted,
            style: AppTextStyles.body.copyWith(
              color: readOnly ? AppColors.textMuted : AppColors.text,
            ),
            decoration: InputDecoration(
              hintText: widget.hint,
              hintStyle: AppTextStyles.body.copyWith(
                color: AppColors.textMuted,
              ),
              filled: true,
              fillColor: fill,
              isDense: true,
              contentPadding: const EdgeInsets.symmetric(
                horizontal: 14,
                vertical: 14,
              ),
              suffixIcon: suffix,
              suffixIconConstraints: const BoxConstraints(
                minHeight: 48,
                minWidth: 48,
              ),
              enabledBorder: border(borderColor),
              disabledBorder: border(AppColors.border),
              focusedBorder: border(
                hasError ? AppColors.danger : AppColors.primary,
                2,
              ),
            ),
          ),
        ),
        BsFieldMessage(error: widget.error, helper: widget.helper),
      ],
    );
  }
}

/// Ayuda o error bajo un campo, alineado al borde como en el UI Kit.
/// El error lleva ícono además del color.
class BsFieldMessage extends StatelessWidget {
  final String? error;
  final String? helper;

  const BsFieldMessage({super.key, this.error, this.helper});

  @override
  Widget build(BuildContext context) {
    final hasError = error != null && error!.isNotEmpty;
    if (!hasError && (helper == null || helper!.isEmpty)) {
      return const SizedBox.shrink();
    }
    // El campo ya los anuncia en su pista.
    return ExcludeSemantics(
      child: Padding(
        padding: const EdgeInsets.only(top: 6),
        // Stack en vez de Row+Expanded: su altura intrínseca es exacta y
        // BsFormScaffold no recorta errores de varias líneas.
        child: hasError
            ? Stack(
                children: [
                  Padding(
                    padding: const EdgeInsets.only(left: 18),
                    child: Text(
                      error!,
                      style: AppTextStyles.helper.copyWith(
                        color: AppColors.danger,
                      ),
                    ),
                  ),
                  const Positioned(
                    left: 0,
                    top: 1,
                    child: Icon(
                      Icons.error_outline_rounded,
                      size: 14,
                      color: AppColors.danger,
                    ),
                  ),
                ],
              )
            : Text(helper!, style: AppTextStyles.helper),
      ),
    );
  }
}

class _SuffixTextButton extends StatelessWidget {
  final String label;
  final String? semanticLabel;
  final VoidCallback? onPressed;

  const _SuffixTextButton({
    required this.label,
    this.semanticLabel,
    this.onPressed,
  });

  @override
  Widget build(BuildContext context) {
    return TextButton(
      onPressed: onPressed,
      style: TextButton.styleFrom(
        minimumSize: const Size(48, 48),
        padding: const EdgeInsets.symmetric(horizontal: 12),
        foregroundColor: AppColors.primary,
        textStyle: AppTextStyles.label.copyWith(fontWeight: FontWeight.w600),
      ),
      child: Text(label, semanticsLabel: semanticLabel),
    );
  }
}
