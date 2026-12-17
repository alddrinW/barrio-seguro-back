import 'package:material_ui/material_ui.dart';

import '../screens/home/home_screen.dart';
import '../screens/map/places_map_screen.dart';
import '../screens/map/reports_map_screen.dart';
import '../screens/map/place_filters_screen.dart';
import '../screens/map/incident_filters_screen.dart';
import '../screens/map/highlighted_report_screen.dart';
import '../screens/map/empty_reports_screen.dart';
import '../screens/map/place_detail_screen.dart';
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
import '../models/account_models.dart';
import '../models/aviso_models.dart';
import '../screens/acceso/account_status_screen.dart';
import '../screens/acceso/community_invitation_screen.dart';
import '../screens/acceso/external_collaborator_screen.dart';
import '../screens/acceso/membership_status_screen.dart';
import '../screens/acceso/presidency_transfer_screen.dart';
import '../screens/acceso/restricted_access_screen.dart';
import '../screens/directiva/directiva_summary_screen.dart';
import '../screens/directiva/avisos_management_screen.dart';
import '../screens/directiva/aviso_detail_screen.dart';
import '../screens/perfil/family_unit_screen.dart';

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
  static const String familyUnit = '/perfil/unidad-familiar';
  static const String membershipStatus = '/acceso/solicitud';
  static const String inactiveAccount = '/acceso/cuenta-inactiva';
  static const String suspendedAccount = '/acceso/cuenta-suspendida';
  static const String restrictedAccess = '/acceso/acceso-restringido';
  static const String communityInvitation = '/acceso/invitacion';
  static const String externalCollaborator = '/acceso/colaborador-externo';
  static const String presidencyTransfer = '/directiva/traspasar-presidencia';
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
      case familyUnit:
        return _page(settings, const FamilyUnitScreen());
      case membershipStatus:
        return _page(
          settings,
          MembershipStatusScreen(
            initialInfo: settings.arguments as MembershipStatusInfo?,
          ),
        );
      case inactiveAccount:
        return _page(settings, const InactiveAccountScreen());
      case suspendedAccount:
        final args = settings.arguments as ({String reason, String validUntil})?;
        return _page(
          settings,
          args == null
              ? const SuspendedAccountScreen()
              : SuspendedAccountScreen(
                  reason: args.reason,
                  validUntil: args.validUntil,
                ),
        );
      case restrictedAccess:
        return _page(settings, const RestrictedAccessScreen());
      case communityInvitation:
        return _page(settings, const CommunityInvitationScreen());
      case externalCollaborator:
        return _page(settings, const ExternalCollaboratorScreen());
      case presidencyTransfer:
        return _page(settings, const PresidencyTransferScreen());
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
  static void toHome(BuildContext context) =>
      Navigator.of(context).popUntil((route) => route.isFirst);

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

  static void toFamilyUnit(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.familyUnit);

  static void toMembershipStatus(
    BuildContext context, [
    MembershipStatusInfo? info,
  ]) => Navigator.of(
    context,
  ).pushNamed(AppRoutes.membershipStatus, arguments: info);

  static void toInactiveAccount(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.inactiveAccount);

  static void toSuspendedAccount(
    BuildContext context, {
    required String reason,
    required String validUntil,
  }) => Navigator.of(context).pushNamed(
    AppRoutes.suspendedAccount,
    arguments: (reason: reason, validUntil: validUntil),
  );

  static void toRestrictedAccess(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.restrictedAccess);

  static void toCommunityInvitation(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.communityInvitation);

  static void toExternalCollaborator(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.externalCollaborator);

  static void toPresidencyTransfer(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.presidencyTransfer);

  static void toDemo(BuildContext context) =>
      Navigator.of(context).pushNamed(AppRoutes.demo);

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
