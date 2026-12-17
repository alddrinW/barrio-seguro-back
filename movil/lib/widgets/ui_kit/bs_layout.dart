import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';

/// Barra superior "← Título de pantalla" del UI Kit.
class BsTopBar extends StatelessWidget {
  final String? title;
  final VoidCallback? onBack;

  const BsTopBar({super.key, this.title, this.onBack});

  @override
  Widget build(BuildContext context) {
    return Container(
      constraints: const BoxConstraints(minHeight: 56),
      padding: const EdgeInsets.symmetric(horizontal: 4),
      decoration: const BoxDecoration(
        color: AppColors.white,
        border: Border(bottom: BorderSide(color: AppColors.border)),
      ),
      child: Row(
        children: [
          IconButton(
            onPressed: onBack ?? () => Navigator.of(context).maybePop(),
            tooltip: 'Volver',
            constraints: const BoxConstraints(minWidth: 48, minHeight: 48),
            icon: const Icon(
              Icons.arrow_back_rounded,
              color: AppColors.text,
              size: 22,
            ),
          ),
          if (title != null)
            Expanded(
              child: Semantics(
                header: true,
                child: Text(
                  title!,
                  style: AppTextStyles.strong.copyWith(fontSize: 16),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// Antetítulo + título + descripción, como abren las pantallas de Acceso.
class BsPageHeading extends StatelessWidget {
  final String? eyebrow;
  final String title;
  final String? subtitle;
  final TextAlign align;

  const BsPageHeading({
    super.key,
    this.eyebrow,
    required this.title,
    this.subtitle,
    this.align = TextAlign.start,
  });

  @override
  Widget build(BuildContext context) {
    final cross = align == TextAlign.center
        ? CrossAxisAlignment.center
        : CrossAxisAlignment.start;
    return Column(
      crossAxisAlignment: cross,
      children: [
        if (eyebrow != null) ...[
          Text(
            eyebrow!.toUpperCase(),
            textAlign: align,
            style: AppTextStyles.eyebrow,
          ),
          const SizedBox(height: 10),
        ],
        Semantics(
          header: true,
          child: Text(title, textAlign: align, style: AppTextStyles.title),
        ),
        if (subtitle != null) ...[
          const SizedBox(height: 10),
          Text(
            subtitle!,
            textAlign: align,
            style: AppTextStyles.secondary.copyWith(
              fontSize: align == TextAlign.center ? 16 : 14,
            ),
          ),
        ],
      ],
    );
  }
}

/// Cuerpo de pantallas de resultado: ícono de estado, encabezado centrado
/// y un bloque opcional (nota, resumen).
class BsStatusBody extends StatelessWidget {
  final Widget icon;
  final String eyebrow;
  final String title;
  final String message;
  final Widget? extra;

  const BsStatusBody({
    super.key,
    required this.icon,
    required this.eyebrow,
    required this.title,
    required this.message,
    this.extra,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Center(child: icon),
        const SizedBox(height: 16),
        BsPageHeading(
          eyebrow: eyebrow,
          title: title,
          subtitle: message,
          align: TextAlign.center,
        ),
        if (extra != null) ...[const SizedBox(height: 20), extra!],
      ],
    );
  }
}

/// Pantalla de formulario: contenido desplazable y acciones al pie.
///
/// Si el contenido (o el texto ampliado) no cabe, las acciones se desplazan
/// con él en vez de taparlo.
class BsFormScaffold extends StatelessWidget {
  final Widget? topBar;
  final Widget body;
  final List<Widget> actions;
  final Widget? bottomNavigation;

  const BsFormScaffold({
    super.key,
    this.topBar,
    required this.body,
    this.actions = const [],
    this.bottomNavigation,
  });

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        bottom: bottomNavigation == null,
        child: Column(
          children: [
            ?topBar,
            Expanded(
              child: CustomScrollView(
                slivers: [
                  SliverFillRemaining(
                    hasScrollBody: false,
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(16, 24, 16, 16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          body,
                          if (actions.isNotEmpty) ...[
                            const Spacer(),
                            const SizedBox(height: 24),
                            for (var i = 0; i < actions.length; i++) ...[
                              if (i > 0) const SizedBox(height: 8),
                              actions[i],
                            ],
                          ],
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            ?bottomNavigation,
          ],
        ),
      ),
    );
  }
}

/// Fila de ajustes con chevron ("Editar perfil ›").
class BsSettingsRow extends StatelessWidget {
  final String label;
  final VoidCallback onTap;
  final bool destructive;

  const BsSettingsRow({
    super.key,
    required this.label,
    required this.onTap,
    this.destructive = false,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      child: InkWell(
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 56),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    label,
                    style: AppTextStyles.body.copyWith(
                      color: destructive ? AppColors.danger : AppColors.text,
                    ),
                  ),
                ),
                if (!destructive)
                  const ExcludeSemantics(
                    child: Icon(
                      Icons.chevron_right_rounded,
                      color: AppColors.textMuted,
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Dato de solo lectura "etiqueta / valor / nota" (perfil).
class BsInfoItem extends StatelessWidget {
  final String label;
  final String value;
  final String? note;

  /// Texto alternativo para valores enmascarados (p. ej. "termina en 1234").
  final String? semanticValue;

  const BsInfoItem({
    super.key,
    required this.label,
    required this.value,
    this.note,
    this.semanticValue,
  });

  @override
  Widget build(BuildContext context) {
    return MergeSemantics(
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 10),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: AppTextStyles.helper),
            const SizedBox(height: 4),
            Text(
              value,
              semanticsLabel: semanticValue,
              style: AppTextStyles.body,
            ),
            if (note != null) ...[
              const SizedBox(height: 2),
              Text(note!, style: AppTextStyles.helper),
            ],
          ],
        ),
      ),
    );
  }
}
