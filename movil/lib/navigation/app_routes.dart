import 'package:material_ui/material_ui.dart';

import '../screens/home/home_screen.dart';
import '../screens/map/places_map_screen.dart';
import '../screens/map/reports_map_screen.dart';
import '../screens/map/place_filters_screen.dart';
import '../screens/map/incident_filters_screen.dart';
import '../screens/map/highlighted_report_screen.dart';
import '../screens/map/empty_reports_screen.dart';
import '../screens/map/place_detail_screen.dart';
import '../screens/adm_eventos/admin_events_list_screen.dart';

/// Nombres de ruta centralizados. La navegación de la app usa solo estas constantes.
abstract final class AppRoutes {
  static const String home = '/';
  static const String map = '/map';
  static const String placeFilters = '/map/filters/places';
  static const String incidentFilters = '/map/filters/incidents';
  static const String placeDetail = '/map/place';
  static const String reports = '/map/reports';
  static const String highlightedReport = '/map/reports/highlighted';
  static const String emptyState = '/map/reports/empty';

  // ADM-PART · Eventos administrativos
  static const String adminEvents = '/administracion/eventos';

  static Route<dynamic> onGenerateRoute(RouteSettings settings) {
    switch (settings.name) {
      case home:
        return _page(const HomeScreen());
      case map:
        return _page(const PlacesMapScreen());
      case placeFilters:
        return _page(const PlaceFiltersScreen());
      case incidentFilters:
        return _page(const IncidentFiltersScreen());
      case placeDetail:
        final placeId = settings.arguments as String? ?? 'map-06';
        return _page(PlaceDetailScreen(placeId: placeId));
      case reports:
        return _page(const ReportsMapScreen());
      case highlightedReport:
        return _page(const HighlightedReportScreen());
      case emptyState:
        return _page(const EmptyReportsScreen());
      case adminEvents:
        return _page(const AdminEventsListScreen());
      default:
        return _page(const HomeScreen());
    }
  }

  static MaterialPageRoute<dynamic> _page(Widget child) {
    return MaterialPageRoute<dynamic>(builder: (_) => child);
  }
}

/// Ayudas de navegación para mantener las pantallas sin strings de ruta sueltos.
abstract final class AppNavigator {
  static void toHome(BuildContext context) =>
      Navigator.of(context).popUntil((route) => route.isFirst);

  static void toMap(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.map);

  static void toPlaceFilters(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.placeFilters);

  static void toIncidentFilters(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.incidentFilters);

  static void toPlaceDetail(BuildContext context, String placeId) =>
      Navigator.of(context).pushNamed(AppRoutes.placeDetail, arguments: placeId);

  static void toReports(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.reports);

  static void toHighlightedReport(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.highlightedReport);

  static void toEmptyState(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.emptyState);

  // ADM-PART · Eventos administrativos
  static void toAdminEvents(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.adminEvents);

  static void back(BuildContext context) => Navigator.of(context).pop();
}
