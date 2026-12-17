import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';

enum JipiroMarkerKind { letter, incident, place }

class JipiroMarker {
  final double left;
  final double top;
  final JipiroMarkerKind kind;
  final String? label;
  final double? size;
  final bool centered;

  const JipiroMarker.letter({
    required this.left,
    required this.top,
    required this.label,
  }) : kind = JipiroMarkerKind.letter,
       size = 30,
       centered = false;

  const JipiroMarker.incident({
    required this.left,
    required this.top,
    this.size = 30,
  }) : kind = JipiroMarkerKind.incident,
       label = '!',
       centered = false;

  const JipiroMarker.place({this.left = 0, required this.top})
    : kind = JipiroMarkerKind.place,
      label = null,
      size = 30,
      centered = true;
}

/// Mapa de Jipiro: fondo, cuadrícula, franja azul, etiqueta y marcadores.
/// La altura y la posición del área verde varían según el SVG de cada pantalla.
class JipiroMap extends StatelessWidget {
  final double height;
  final double greenTop;
  final List<JipiroMarker> markers;

  const JipiroMap({
    super.key,
    this.height = 180,
    this.greenTop = 80,
    this.markers = const [],
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      height: height,
      width: double.infinity,
      decoration: BoxDecoration(
        color: AppColors.mapSurface,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: AppColors.border),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(14),
        child: Stack(
          children: [
            const Positioned.fill(child: _MapGrid()),
            Positioned(
              left: 110,
              top: greenTop,
              child: Container(
                width: 120,
                height: 80,
                decoration: BoxDecoration(
                  color: AppColors.mapGreen,
                  borderRadius: BorderRadius.circular(10),
                ),
              ),
            ),
            Positioned(
              right: 0,
              top: 0,
              bottom: 0,
              child: Container(width: 14, color: AppColors.mapBlue),
            ),
            Positioned(
              left: 8,
              top: 8,
              child: Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 10,
                  vertical: 6,
                ),
                decoration: BoxDecoration(
                  color: AppColors.white,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: const Text(
                  'Mapa de Jipiro',
                  style: TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 11,
                    fontWeight: FontWeight.w500,
                    color: AppColors.textSecondary,
                    height: 1.2,
                  ),
                ),
              ),
            ),
            ...markers.map(
              (marker) => marker.centered
                  ? Positioned(
                      left: 0,
                      right: 0,
                      top: marker.top,
                      child: Center(child: _Marker(marker: marker)),
                    )
                  : Positioned(
                      left: marker.left,
                      top: marker.top,
                      child: _Marker(marker: marker),
                    ),
            ),
          ],
        ),
      ),
    );
  }
}

class _Marker extends StatelessWidget {
  final JipiroMarker marker;

  const _Marker({required this.marker});

  @override
  Widget build(BuildContext context) {
    final size = marker.size ?? 30;
    Widget? child;
    switch (marker.kind) {
      case JipiroMarkerKind.letter:
        child = Text(
          marker.label ?? '',
          style: const TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: AppColors.white,
            height: 1,
          ),
        );
        break;
      case JipiroMarkerKind.incident:
        child = Text(
          '!',
          style: TextStyle(
            fontFamily: AppFonts.body,
            fontSize: size <= 24 ? 11 : 14,
            fontWeight: FontWeight.w700,
            color: AppColors.white,
            height: 1,
          ),
        );
        break;
      case JipiroMarkerKind.place:
        child = const Icon(Icons.place, size: 16, color: AppColors.white);
        break;
    }

    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: AppColors.primary,
        shape: BoxShape.circle,
        border: Border.all(color: AppColors.white, width: 2),
      ),
      child: child,
    );
  }
}

class _MapGrid extends StatelessWidget {
  const _MapGrid();

  @override
  Widget build(BuildContext context) {
    return CustomPaint(painter: const _MapGridPainter());
  }
}

class _MapGridPainter extends CustomPainter {
  const _MapGridPainter();

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = AppColors.mapGrid
      ..style = PaintingStyle.fill;
    const cellW = 58.0;
    const cellH = 56.0;
    const gap = 16.0;
    for (double y = 8; y < size.height; y += cellH + 14) {
      for (double x = 8; x < size.width; x += cellW + gap) {
        final r = RRect.fromRectAndRadius(
          Rect.fromLTWH(x, y, cellW, cellH),
          const Radius.circular(4),
        );
        canvas.drawRRect(r, paint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
