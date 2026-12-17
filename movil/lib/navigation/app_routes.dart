import 'package:material_ui/material_ui.dart';

import '../screens/home/home_screen.dart';
import '../screens/map/places_map_screen.dart';
import '../screens/map/reports_map_screen.dart';
import '../screens/map/place_filters_screen.dart';
import '../screens/map/incident_filters_screen.dart';
import '../screens/map/highlighted_report_screen.dart';
import '../screens/map/empty_reports_screen.dart';
import '../screens/map/place_detail_screen.dart';
import '../screens/cuidado_participacion/participa_cuida_hub_screen.dart';
import '../screens/cuidado_participacion/my_absences_screen.dart';
import '../screens/cuidado_participacion/register_absence_screen.dart';
import '../screens/cuidado_participacion/watch_tracking_screen.dart';
import '../screens/cuidado_participacion/official_contacts_screen.dart';
import '../screens/cuidado_participacion/ecu_911_screen.dart';
import '../screens/cuidado_participacion/private_help_screen.dart';
import '../screens/cuidado_participacion/community_events_screen.dart';
import '../screens/cuidado_participacion/event_detail_screen.dart';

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

  // MOR-CUID y MOR-PART · Cuidado y participación
  static const String participaCuida = '/cuidado-participacion';
  static const String myAbsences = '/cuidado/mis-ausencias';
  static const String registerAbsence = '/cuidado/registrar-ausencia';
  static const String watchTracking = '/cuidado/seguimiento';
  static const String officialContacts = '/cuidado/contactos-oficiales';
  static const String ecu911 = '/cuidado/ecu-911';
  static const String privateHelp = '/cuidado/ayuda-reservada';
  static const String communityEvents = '/participacion/eventos';
  static const String eventDetail = '/participacion/eventos/detalle';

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
      case participaCuida:
        return _page(const ParticipaCuidaHubScreen());
      case myAbsences:
        return _page(const MyAbsencesScreen());
      case registerAbsence:
        return _page(const RegisterAbsenceScreen());
      case watchTracking:
        final args = settings.arguments as Map<String, Object?>?;
        return _page(
          WatchTrackingScreen(
            requestId: args?['requestId'] as String?,
            justCreated: args?['justCreated'] as bool? ?? false,
          ),
        );
      case officialContacts:
        return _page(const OfficialContactsScreen());
      case ecu911:
        return _page(const Ecu911Screen());
      case privateHelp:
        return _page(const PrivateHelpScreen());
      case communityEvents:
        return _page(
          CommunityEventsScreen(
            initialOnlyMine: settings.arguments as bool? ?? false,
          ),
        );
      case eventDetail:
        return _page(
          EventDetailScreen(
            eventId: settings.arguments as String? ?? 'novena-navidena',
          ),
        );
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

  // MOR-CUID y MOR-PART · Cuidado y participación
  static void toParticipaCuida(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.participaCuida);

  static void toMyAbsences(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.myAbsences);

  static void toRegisterAbsence(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.registerAbsence);

  static void toWatchTracking(BuildContext context, {String? requestId}) =>
      Navigator.of(context).pushNamed(
        AppRoutes.watchTracking,
        arguments: <String, Object?>{'requestId': requestId},
      );

  static void toWatchTrackingReplacement(
    BuildContext context, {
    required String requestId,
    bool justCreated = false,
  }) =>
      Navigator.of(context).pushReplacementNamed(
        AppRoutes.watchTracking,
        arguments: <String, Object?>{
          'requestId': requestId,
          'justCreated': justCreated,
        },
      );

  static void toOfficialContacts(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.officialContacts);

  static void toEcu911(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.ecu911);

  static void toPrivateHelp(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.privateHelp);

  static void toCommunityEvents(
    BuildContext context, {
    bool onlyMine = false,
  }) =>
      Navigator.of(context)
          .pushNamed(AppRoutes.communityEvents, arguments: onlyMine);

  static void toEventDetail(BuildContext context, String eventId) =>
      Navigator.of(context).pushNamed(AppRoutes.eventDetail, arguments: eventId);

  static void back(BuildContext context) => Navigator.of(context).pop();
}
