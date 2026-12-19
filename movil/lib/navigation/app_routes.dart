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
import '../models/alerta_models.dart';
import '../models/mi_emergencia_models.dart';
import '../models/reporte_models.dart';
import '../screens/reportes/alert_preferences_screen.dart';
import '../screens/reportes/alert_read_screen.dart';
import '../screens/reportes/alerts_screen.dart';
import '../screens/reportes/confirm_emergency_screen.dart';
import '../screens/reportes/emergency_detail_screen.dart';
import '../screens/reportes/emergency_registered_screen.dart';
import '../screens/reportes/emergency_unconfirmed_screen.dart';
import '../screens/reportes/incident_detail_screen.dart';
import '../screens/reportes/my_reports_screen.dart';
import '../screens/reportes/new_report_screen.dart';
import '../screens/reportes/panic_button_screen.dart';
import '../screens/reportes/report_offline_screen.dart';
import '../screens/reportes/report_sent_screen.dart';
import '../screens/reportes/report_tracking_screen.dart';
import '../state/app_scope.dart';
import '../screens/seguridad/security_hub_screen.dart';
import '../screens/seguridad/roles_permissions_screen.dart';
import '../screens/seguridad/edit_user_access_screen.dart';
import '../screens/seguridad/pending_reports_screen.dart';
import '../screens/acceso/welcome_screen.dart';
import '../screens/acceso/login_screen.dart';
import '../screens/acceso/register_screen.dart';
import '../screens/acceso/account_created_screen.dart';
import '../screens/acceso/recover_password_screen.dart';
import '../screens/acceso/check_email_screen.dart';
import '../screens/acceso/new_password_screen.dart';
import '../screens/acceso/link_expired_screen.dart';
import '../screens/acceso/password_updated_screen.dart';
import '../screens/perfil/profile_screen.dart';
import '../screens/perfil/edit_profile_screen.dart';
import '../screens/perfil/change_password_screen.dart';
import '../screens/demo/demo_screen.dart';
import '../screens/interbarrial/linked_neighborhoods_screen.dart';
import '../screens/interbarrial/connect_neighborhood_screen.dart';
import '../screens/interbarrial/review_link_request_screen.dart';
import '../screens/interbarrial/share_alert_screen.dart';
import '../screens/interbarrial/presidency_messages_screen.dart';
import '../screens/interbarrial/inter_stats_screen.dart';
import '../models/aviso_models.dart';
import '../screens/directiva/directiva_summary_screen.dart';
import '../screens/directiva/avisos_management_screen.dart';
import '../screens/directiva/aviso_detail_screen.dart';

/// Nombres de ruta centralizados. La navegación de la app usa solo estas constantes.
abstract final class AppRoutes {
  // ACC · Acceso y perfil
  static const String welcome = '/acceso';
  static const String login = '/acceso/iniciar-sesion';
  static const String register = '/acceso/crear-cuenta';
  static const String accountCreated = '/acceso/cuenta-registrada';
  static const String recoverPassword = '/acceso/recuperar';
  static const String checkEmail = '/acceso/revisa-tu-correo';
  static const String newPassword = '/acceso/nueva-contrasena';
  static const String linkExpired = '/acceso/enlace-no-valido';
  static const String passwordUpdated = '/acceso/contrasena-actualizada';
  static const String profile = '/perfil';
  static const String editProfile = '/perfil/editar';
  static const String changePassword = '/perfil/cambiar-contrasena';
  static const String demo = '/demo';

  // ADM-INT · Red interbarrial
  static const String interbarrial = '/interbarrial';
  static const String interConnect = '/interbarrial/conectar';
  static const String interReview = '/interbarrial/revisar';
  static const String interShare = '/interbarrial/compartir-alerta';
  static const String interMessages = '/interbarrial/mensajes';
  static const String interStats = '/interbarrial/estadisticas';
  // ADM-SEG · Directiva y avisos
  static const String directiva = '/directiva';
  static const String avisos = '/directiva/avisos';
  static const String avisoDetail = '/directiva/avisos/detalle';

  static const String home = '/';
  static const String map = '/map';
  static const String placeFilters = '/map/filters/places';
  static const String incidentFilters = '/map/filters/incidents';
  static const String placeDetail = '/map/place';
  static const String reports = '/map/reports';
  static const String highlightedReport = '/map/reports/highlighted';
  static const String emptyState = '/map/reports/empty';

  // MOR-REP · Reportes del morador
  static const String newReport = '/reportes/nuevo';
  static const String reportSent = '/reportes/recibido';
  static const String reportOffline = '/reportes/no-enviado';
  static const String myReports = '/reportes/mis-avisos';
  static const String reportTracking = '/reportes/seguimiento';
  static const String correctReport = '/reportes/corregir';
  static const String incidentDetail = '/reportes/incidente';
  static const String alerts = '/reportes/alertas';
  static const String alertRead = '/reportes/alertas/leida';
  static const String alertPreferences = '/reportes/alertas/configurar';
  static const String panicButton = '/reportes/emergencia';
  static const String confirmEmergency = '/reportes/emergencia/confirmar';
  static const String emergencyRegistered =
      '/reportes/emergencia/registrada';
  static const String emergencyUnconfirmed =
      '/reportes/emergencia/no-confirmada';
  static const String emergencyDetail = '/reportes/emergencia/detalle';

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

  // ADM-SEG · Roles, accesos y reportes por validar
  static const String securityHub = '/seguridad';
  static const String rolesPermissions = '/seguridad/roles';
  static const String editUserAccess = '/seguridad/usuario';
  static const String pendingReports = '/seguridad/reportes-por-validar';

  static Route<dynamic> onGenerateRoute(RouteSettings settings) {
    switch (settings.name) {
      case home:
        return _page(settings, const HomeScreen());
      case map:
        return _page(settings, const PlacesMapScreen());
      case placeFilters:
        return _page(settings, const PlaceFiltersScreen());
      case incidentFilters:
        return _page(settings, const IncidentFiltersScreen());
      case placeDetail:
        final placeId = settings.arguments as String? ?? 'map-06';
        return _page(settings, PlaceDetailScreen(placeId: placeId));
      case reports:
        return _page(settings, const ReportsMapScreen());
      case highlightedReport:
        return _page(settings, const HighlightedReportScreen());
      case emptyState:
        return _page(settings, const EmptyReportsScreen());
      case newReport:
        return _page(
          settings,
          NewReportScreen(
            initial: settings.arguments as ReportDraft? ?? const ReportDraft(),
          ),
        );
      case reportSent:
        return _page(
          settings,
          ReportSentScreen(report: settings.arguments! as MyReport),
        );
      case reportOffline:
        return _page(
          settings,
          ReportOfflineScreen(saved: settings.arguments! as SavedDraft),
        );
      case myReports:
        return _page(settings, const MyReportsScreen());
      case reportTracking:
        return _page(
          settings,
          ReportTrackingScreen(code: settings.arguments! as String),
        );
      case correctReport:
        return _page(
          settings,
          NewReportScreen.correct(settings.arguments! as MyReport),
        );
      case incidentDetail:
        return _page(settings, const IncidentDetailScreen());
      case alerts:
        return _page(settings, const AlertsScreen());
      case alertRead:
        return _page(
          settings,
          AlertReadScreen(alert: settings.arguments! as ResidentAlert),
        );
      case alertPreferences:
        return _page(settings, const AlertPreferencesScreen());
      case panicButton:
        return _page(settings, const PanicButtonScreen());
      case confirmEmergency:
        return _page(settings, const ConfirmEmergencyScreen());
      case emergencyRegistered:
        return _page(
          settings,
          EmergencyRegisteredScreen(
            emergency: settings.arguments! as MyEmergency,
          ),
        );
      case emergencyUnconfirmed:
        return _page(
          settings,
          EmergencyUnconfirmedScreen(place: settings.arguments! as String),
        );
      case emergencyDetail:
        return _page(
          settings,
          EmergencyDetailScreen(code: settings.arguments! as String),
        );
      case participaCuida:
        return _page(settings, const ParticipaCuidaHubScreen());
      case myAbsences:
        return _page(settings, const MyAbsencesScreen());
      case registerAbsence:
        return _page(settings, const RegisterAbsenceScreen());
      case watchTracking:
        final args = settings.arguments as Map<String, Object?>?;
        return _page(
          settings,
          WatchTrackingScreen(
            requestId: args?['requestId'] as String?,
            justCreated: args?['justCreated'] as bool? ?? false,
          ),
        );
      case officialContacts:
        return _page(settings, const OfficialContactsScreen());
      case ecu911:
        return _page(settings, const Ecu911Screen());
      case privateHelp:
        return _page(settings, const PrivateHelpScreen());
      case communityEvents:
        return _page(
          settings,
          CommunityEventsScreen(
            initialOnlyMine: settings.arguments as bool? ?? false,
          ),
        );
      case eventDetail:
        return _page(
          settings,
          EventDetailScreen(
            eventId: settings.arguments as String? ?? 'novena-navidena',
          ),
        );
      case securityHub:
        return _page(settings, const SecurityHubScreen());
      case rolesPermissions:
        return _page(settings, const RolesPermissionsScreen());
      case editUserAccess:
        return _page(
          settings,
          EditUserAccessScreen(initialUserId: settings.arguments as String?),
        );
      case pendingReports:
        return _page(settings, const PendingReportsScreen());
      case welcome:
        return _page(settings, const WelcomeScreen());
      case login:
        return _page(settings, const LoginScreen());
      case register:
        return _page(settings, const RegisterScreen());
      case accountCreated:
        return _page(settings, const AccountCreatedScreen());
      case recoverPassword:
        return _page(settings, const RecoverPasswordScreen());
      case checkEmail:
        return _page(
          settings,
          CheckEmailScreen(email: settings.arguments as String? ?? ''),
        );
      case newPassword:
        return _page(
          settings,
          NewPasswordScreen(token: settings.arguments as String? ?? ''),
        );
      case linkExpired:
        return _page(settings, const LinkExpiredScreen());
      case passwordUpdated:
        return _page(settings, const PasswordUpdatedScreen());
      case profile:
        return _page(settings, const ProfileScreen());
      case editProfile:
        return _page(settings, const EditProfileScreen());
      case changePassword:
        return _page(settings, const ChangePasswordScreen());
      case demo:
        return _page(settings, const DemoScreen());
      case interbarrial:
        return _page(settings, const LinkedNeighborhoodsScreen());
      case interConnect:
        return _page(settings, const ConnectNeighborhoodScreen());
      case interReview:
        return _page(
          settings,
          ReviewLinkRequestScreen(
            linkId: settings.arguments as String? ?? 'el-valle',
          ),
        );
      case interShare:
        return _page(settings, const ShareAlertScreen());
      case interMessages:
        return _page(
          settings,
          PresidencyMessagesScreen(
            linkId: settings.arguments as String? ?? 'la-paz',
          ),
        );
      case interStats:
        return _page(settings, const InterStatsScreen());
      case directiva:
        return _page(settings, const DirectivaSummaryScreen());
      case avisos:
        return _page(
          settings,
          AvisosManagementScreen(
            initialStatus: settings.arguments as AvisoStatus?,
          ),
        );
      case avisoDetail:
        return _page(
          settings,
          AvisoDetailScreen(code: settings.arguments as String? ?? 'AV-024'),
        );
      default:
        return _page(settings, const HomeScreen());
    }
  }

  static MaterialPageRoute<dynamic> _page(
    RouteSettings settings,
    Widget child,
  ) {
    return MaterialPageRoute<dynamic>(
      settings: settings,
      builder: (_) => child,
    );
  }
}

/// Ayudas de navegación para mantener las pantallas sin strings de ruta sueltos.
abstract final class AppNavigator {
  static void toHome(BuildContext context) => Navigator.of(context).popUntil(
    (route) => route.isFirst || route.settings.name == AppRoutes.home,
  );

  static void toMap(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.map);

  static void toPlaceFilters(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.placeFilters);

  static void toIncidentFilters(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.incidentFilters);

  static void toPlaceDetail(BuildContext context, String placeId) =>
      Navigator.of(context)
          .pushNamed(AppRoutes.placeDetail, arguments: placeId);

  static void toReports(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.reports);

  static void toHighlightedReport(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.highlightedReport);

  static void toEmptyState(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.emptyState);

  // ADM-SEG · Roles, accesos y reportes por validar
  static void toSecurityHub(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.securityHub);

  static void toRolesPermissions(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.rolesPermissions);

  static void toEditUserAccess(BuildContext context, {String? userId}) =>
      Navigator.of(context)
          .pushNamed(AppRoutes.editUserAccess, arguments: userId);

  static void toPendingReports(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.pendingReports);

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
  }) => Navigator.of(context).pushReplacementNamed(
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
      Navigator.of(context)
          .pushNamed(AppRoutes.eventDetail, arguments: eventId);

  static void back(BuildContext context) => Navigator.of(context).pop();

  // ACC · Acceso y perfil

  /// Deja Inicio como primera ruta (tras iniciar sesión o registrarse).
  static void toHomeAfterSignIn(BuildContext context) =>
      Navigator.of(context)
          .pushNamedAndRemoveUntil(AppRoutes.home, (_) => false);

  /// Cierra la sesión visual y vuelve a Bienvenida sin historial.
  static void toWelcome(BuildContext context) =>
      Navigator.of(context)
          .pushNamedAndRemoveUntil(AppRoutes.welcome, (_) => false);

  /// Vuelve al inicio de sesión dejando Bienvenida debajo.
  static void toLoginFresh(BuildContext context) => Navigator.of(context)
      .pushNamedAndRemoveUntil(
        AppRoutes.login,
        (route) => route.settings.name == AppRoutes.welcome,
      );

  static void toLogin(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.login);

  static void toRegister(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.register);

  static void toAccountCreated(BuildContext context) => Navigator.of(context)
      .pushNamedAndRemoveUntil(
        AppRoutes.accountCreated,
        (route) => route.settings.name == AppRoutes.welcome,
      );

  static void toRecoverPassword(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.recoverPassword);

  static void toCheckEmail(BuildContext context, String email) =>
      Navigator.of(context).pushNamed(AppRoutes.checkEmail, arguments: email);

  static void toNewPassword(BuildContext context, String token) =>
      Navigator.of(context).pushNamed(AppRoutes.newPassword, arguments: token);

  static void toLinkExpired(BuildContext context) =>
      Navigator.of(context).pushReplacementNamed(AppRoutes.linkExpired);

  static void toPasswordUpdated(BuildContext context) => Navigator.of(context)
      .pushNamedAndRemoveUntil(
        AppRoutes.passwordUpdated,
        (route) => route.settings.name == AppRoutes.welcome,
      );

  static void toProfile(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.profile);

  static void toEditProfile(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.editProfile);

  static void toChangePassword(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.changePassword);

  static void toDemo(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.demo);

  // MOR-REP · Reportes del morador

  /// Inicio sobre el Modo demo: "Atrás" vuelve para cambiar el escenario.
  static void toDemoHome(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.home);

  /// Abre "Nuevo aviso" o, si quedó uno sin enviar, "Aviso no enviado".
  static Future<void> toNewReport(BuildContext context) {
    final saved = AppScope.of(context).reportes.pendingDraft;
    return saved == null
        ? Navigator.of(context).pushNamed(AppRoutes.newReport)
        : Navigator.of(context)
              .pushNamed(AppRoutes.reportOffline, arguments: saved);
  }

  /// "Mis avisos" queda justo encima de Inicio, venga de donde venga.
  static void toMyReports(BuildContext context) =>
      Navigator.of(context).pushNamedAndRemoveUntil(
        AppRoutes.myReports,
        (route) => route.isFirst || route.settings.name == AppRoutes.home,
      );

  static Future<void> toReportTracking(BuildContext context, String code) =>
      Navigator.of(context)
          .pushNamed(AppRoutes.reportTracking, arguments: code);

  /// Devuelve el aviso corregido, o `null` si no se guardaron cambios.
  static Future<MyReport?> toCorrectReport(
    BuildContext context,
    MyReport report,
  ) async {
    final result = await Navigator.of(context)
        .pushNamed(AppRoutes.correctReport, arguments: report);
    return result as MyReport?;
  }

  static void toIncidentDetail(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.incidentDetail);

  static void toAlerts(BuildContext context) =>
      Navigator.of(context).pushNamedAndRemoveUntil(
        AppRoutes.alerts,
        (route) => route.isFirst || route.settings.name == AppRoutes.home,
      );

  static void toAlertRead(BuildContext context, ResidentAlert alert) =>
      Navigator.of(context).pushNamed(AppRoutes.alertRead, arguments: alert);

  static void toAlertPreferences(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.alertPreferences);

  static void toPanicButton(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.panicButton);

  static void toConfirmEmergency(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.confirmEmergency);

  /// Queda encima de Inicio: "Atrás" no repite el registro.
  static void toEmergencyRegistered(
    BuildContext context,
    MyEmergency emergency,
  ) => Navigator.of(context).pushNamedAndRemoveUntil(
    AppRoutes.emergencyRegistered,
    (route) => route.isFirst || route.settings.name == AppRoutes.home,
    arguments: emergency,
  );

  static void toEmergencyUnconfirmed(BuildContext context, String place) =>
      Navigator.of(context)
          .pushReplacementNamed(AppRoutes.emergencyUnconfirmed, arguments: place);

  static void toEmergencyDetail(BuildContext context, String code) =>
      Navigator.of(context)
          .pushNamed(AppRoutes.emergencyDetail, arguments: code);

  // Estas tres reemplazan la pantalla actual: "Atrás" no repite un envío.

  static void toEditDraft(BuildContext context, ReportDraft draft) =>
      Navigator.of(context)
          .pushReplacementNamed(AppRoutes.newReport, arguments: draft);

  static void toReportSent(BuildContext context, MyReport report) =>
      Navigator.of(context)
          .pushReplacementNamed(AppRoutes.reportSent, arguments: report);

  static void toReportOffline(BuildContext context, SavedDraft saved) =>
      Navigator.of(context)
          .pushReplacementNamed(AppRoutes.reportOffline, arguments: saved);

  // ADM-INT · Red interbarrial

  static void toInterbarrial(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.interbarrial);

  /// Devuelve el nombre del barrio si se envió la solicitud.
  static Future<String?> toInterConnect(BuildContext context) =>
      Navigator.of(context).pushNamed<String>(AppRoutes.interConnect);

  /// Devuelve `true` si se respondió la solicitud.
  static Future<bool?> toInterReview(BuildContext context, String linkId) =>
      Navigator.of(context)
          .pushNamed<bool>(AppRoutes.interReview, arguments: linkId);

  static Future<Object?> toInterShare(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.interShare);

  static Future<Object?> toInterMessages(BuildContext context, String linkId) =>
      Navigator.of(context)
          .pushNamed(AppRoutes.interMessages, arguments: linkId);

  static Future<Object?> toInterStats(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.interStats);
  // ADM-SEG · Directiva y avisos

  static void toDirectiva(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.directiva);

  static Future<Object?> toAvisos(
    BuildContext context, {
    AvisoStatus? status,
  }) => Navigator.of(context).pushNamed(AppRoutes.avisos, arguments: status);

  /// Devuelve `true` si el aviso cambió (para recargar la lista).
  static Future<bool?> toAvisoDetail(BuildContext context, String code) =>
      Navigator.of(context)
          .pushNamed<bool>(AppRoutes.avisoDetail, arguments: code);
}
