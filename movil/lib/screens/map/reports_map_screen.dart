import 'package:material_ui/material_ui.dart';

import '../../widgets/map/map_tabs.dart';
import 'places_map_screen.dart';

/// Compatibilidad: la ruta de reportes reutiliza la misma pantalla de mapa.
/// Solo cambia la pestaÃ±a/contenido, no la pantalla completa.
class ReportsMapScreen extends StatelessWidget {
  const ReportsMapScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const PlacesMapScreen(initialTab: MapTab.incidents);
  }
}
