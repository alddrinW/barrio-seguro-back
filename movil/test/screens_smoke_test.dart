import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/screens/home/home_screen.dart';
import 'package:movil/screens/map/places_map_screen.dart';
import 'package:movil/screens/map/reports_map_screen.dart';
import 'package:movil/screens/map/place_filters_screen.dart';
import 'package:movil/screens/map/incident_filters_screen.dart';
import 'package:movil/screens/map/highlighted_report_screen.dart';
import 'package:movil/screens/map/empty_reports_screen.dart';
import 'package:movil/screens/map/place_detail_screen.dart';
import 'package:movil/state/app_scope.dart';

void main() {
  final brandedCases = <(String, Widget, String)>[
    ('MOR-MAP-01', const HomeScreen(), 'Acceso rápido'),
    ('MOR-MAP-02', const PlacesMapScreen(), '8 lugares públicos'),
    ('MOR-MAP-03', const ReportsMapScreen(), '8 reportes'),
    ('MOR-MAP-04', const PlaceFiltersScreen(), 'Filtros'),
    ('MOR-MAP-05', const IncidentFiltersScreen(), 'Filtros de incidentes'),
    ('MOR-MAP-12', const HighlightedReportScreen(), 'Reporte de vialidad'),
    ('MOR-MAP-13', const EmptyReportsScreen(), 'No encontramos resultados con estos filtros'),
  ];

  for (final (name, screen, expectedText) in brandedCases) {
    testWidgets('$name renders', (WidgetTester tester) async {
      await tester.pumpWidget(AppScope.fake(child: MaterialApp(home: screen)));

      expect(find.text('BARRIO SEGURO'), findsOneWidget);
      expect(find.text(expectedText), findsWidgets);
      expect(tester.takeException(), isNull);
    });
  }

  // MOR-MAP-06..11 comparten pantalla de detalle (top bar con back + título, sin marca).
  final detailCases = <(String, Widget, String, String)>[
    ('MOR-MAP-06', const PlaceDetailScreen(placeId: 'map-06'), 'Punto de encuentro', 'Punto de encuentro comunitario'),
    ('MOR-MAP-07', const PlaceDetailScreen(placeId: 'map-07'), 'Área verde', 'Parque Jipiro'),
    ('MOR-MAP-08', const PlaceDetailScreen(placeId: 'map-08'), 'Negocio', 'Negocio del barrio'),
    ('MOR-MAP-09', const PlaceDetailScreen(placeId: 'map-09'), 'Sitio turístico', 'Recorrido cultural de Jipiro'),
    ('MOR-MAP-10', const PlaceDetailScreen(placeId: 'map-10'), 'Municipio', 'Punto de atención municipal'),
    ('MOR-MAP-11', const PlaceDetailScreen(placeId: 'map-11'), 'Municipio', 'Infocentro comunitario'),
  ];

  for (final (name, screen, appBarTitle, bodyTitle) in detailCases) {
    testWidgets('$name renders', (WidgetTester tester) async {
      await tester.pumpWidget(MaterialApp(home: screen));

      expect(find.text(appBarTitle), findsWidgets);
      expect(find.text(bodyTitle), findsWidgets);
      expect(find.text('Crear aviso sobre este lugar'), findsOneWidget);
      expect(tester.takeException(), isNull);
    });
  }
}
