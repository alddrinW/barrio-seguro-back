import 'package:flutter/rendering.dart';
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
              child: LayoutBuilder(
                builder: (context, viewport) => SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(16, 24, 16, 16),
                  child: _ActionsAtBottom(
                    // Alto mínimo = pantalla visible (menos el padding).
                    minHeight: viewport.maxHeight - 40,
                    gap: 24,
                    children: [
                      body,
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          for (var i = 0; i < actions.length; i++) ...[
                            if (i > 0) const SizedBox(height: 8),
                            actions[i],
                          ],
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ),
            ?bottomNavigation,
          ],
        ),
      ),
    );
  }
}

/// Coloca el cuerpo arriba y las acciones al pie de la pantalla; si no
/// caben, las acciones siguen al cuerpo y todo se desplaza.
///
/// Mide a sus hijos directamente en vez de usar alturas intrínsecas (como
/// haría un `Spacer` dentro de `SliverFillRemaining`), porque un campo
/// multilínea con texto puede informar una altura intrínseca menor a la real.
class _ActionsAtBottom extends MultiChildRenderObjectWidget {
  final double minHeight;
  final double gap;

  const _ActionsAtBottom({
    required this.minHeight,
    required this.gap,
    required super.children,
  });

  @override
  RenderObject createRenderObject(BuildContext context) =>
      _RenderActionsAtBottom(minHeight: minHeight, gap: gap);

  @override
  void updateRenderObject(
    BuildContext context,
    _RenderActionsAtBottom renderObject,
  ) {
    renderObject
      ..minHeight = minHeight
      ..gap = gap;
  }
}

class _BottomParentData extends ContainerBoxParentData<RenderBox> {}

class _RenderActionsAtBottom extends RenderBox
    with
        ContainerRenderObjectMixin<RenderBox, _BottomParentData>,
        RenderBoxContainerDefaultsMixin<RenderBox, _BottomParentData> {
  _RenderActionsAtBottom({required double minHeight, required double gap}) {
    _minHeight = minHeight;
    _gap = gap;
  }

  late double _minHeight;
  set minHeight(double value) {
    if (value == _minHeight) return;
    _minHeight = value;
    markNeedsLayout();
  }

  late double _gap;
  set gap(double value) {
    if (value == _gap) return;
    _gap = value;
    markNeedsLayout();
  }

  @override
  void setupParentData(RenderBox child) {
    if (child.parentData is! _BottomParentData) {
      child.parentData = _BottomParentData();
    }
  }

  @override
  void performLayout() {
    final body = firstChild!;
    final actions = childAfter(body)!;
    final width = constraints.maxWidth;
    final childConstraints = BoxConstraints.tightFor(width: width);
    body.layout(childConstraints, parentUsesSize: true);
    actions.layout(childConstraints, parentUsesSize: true);
    final gap = actions.size.height == 0 ? 0.0 : _gap;
    final natural = body.size.height + gap + actions.size.height;
    final height = constraints.constrainHeight(
      natural < _minHeight ? _minHeight : natural,
    );
    size = Size(width, height);
    (body.parentData! as _BottomParentData).offset = Offset.zero;
    (actions.parentData! as _BottomParentData).offset = Offset(
      0,
      height - actions.size.height,
    );
  }

  double _sumHeights(double Function(RenderBox) measure) {
    final body = firstChild;
    final actions = body == null ? null : childAfter(body);
    final natural =
        (body == null ? 0 : measure(body)) +
        _gap +
        (actions == null ? 0 : measure(actions));
    return natural < _minHeight ? _minHeight : natural;
  }

  @override
  double computeMinIntrinsicHeight(double width) =>
      _sumHeights((c) => c.getMinIntrinsicHeight(width));

  @override
  double computeMaxIntrinsicHeight(double width) =>
      _sumHeights((c) => c.getMaxIntrinsicHeight(width));

  @override
  bool hitTestChildren(BoxHitTestResult result, {required Offset position}) =>
      defaultHitTestChildren(result, position: position);

  @override
  void paint(PaintingContext context, Offset offset) =>
      defaultPaint(context, offset);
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
