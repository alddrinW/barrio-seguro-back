import 'package:material_ui/material_ui.dart';

import '../theme/app_colors.dart';

enum PlaceNoticeStyle { warning, info }

class PlaceBadge {
  final String label;
  final Color background;
  final Color foreground;
  final double gapBefore;

  const PlaceBadge({
    required this.label,
    required this.background,
    required this.foreground,
    required this.gapBefore,
  });
}

class PlaceInfoValue {
  final String label;
  final String value;

  const PlaceInfoValue(this.label, this.value);
}

class PlaceDetailData {
  final String id;
  final String appBarTitle;
  final String title;
  final String subtitle;
  final List<PlaceBadge> badges;
  final PlaceNoticeStyle noticeStyle;
  final String notice;
  final List<PlaceInfoValue> info;
  final String actionLabel;

  const PlaceDetailData({
    required this.id,
    required this.appBarTitle,
    required this.title,
    required this.subtitle,
    required this.badges,
    required this.noticeStyle,
    required this.notice,
    required this.info,
    required this.actionLabel,
  });
}

/// Contenido exacto de MOR-MAP-06 a MOR-MAP-11.
abstract final class PlaceDetails {
  static const PlaceDetailData meetingPoint = PlaceDetailData(
    id: 'map-06',
    appBarTitle: 'Punto de encuentro',
    title: 'Punto de encuentro comunitario',
    subtitle: 'Sector Jipiro, Loja',
    badges: [
      PlaceBadge(
        label: 'Punto seguro',
        background: AppColors.primarySoft,
        foreground: AppColors.primary,
        gapBefore: 12,
      ),
    ],
    noticeStyle: PlaceNoticeStyle.warning,
    notice: 'Usa este punto como referencia de encuentro seguro para el barrio. Verifica la información antes de acudir.',
    info: [
      PlaceInfoValue('Tipo', 'Punto seguro'),
      PlaceInfoValue(
        'Dirección / referencia',
        'Sector Jipiro, Loja (referencia)',
      ),
      PlaceInfoValue('Horario', 'No disponible'),
      PlaceInfoValue('Estado', 'Pendiente de verificación'),
    ],
    actionLabel: 'Crear aviso sobre este lugar',
  );

  static const PlaceDetailData park = PlaceDetailData(
    id: 'map-07',
    appBarTitle: 'Área verde',
    title: 'Parque Jipiro',
    subtitle: 'Sector Jipiro, Loja',
    badges: [
      PlaceBadge(
        label: 'Área verde',
        background: AppColors.primarySoft,
        foreground: AppColors.primary,
        gapBefore: 8,
      ),
      PlaceBadge(
        label: 'Verificado',
        background: AppColors.successSoft,
        foreground: AppColors.success,
        gapBefore: 6,
      ),
    ],
    noticeStyle: PlaceNoticeStyle.info,
    notice: 'Espacio público para paseo y descanso en el sector Jipiro. Consulta la información antes de tu visita.',
    info: [
      PlaceInfoValue('Descripción', 'Parque para paseo y descanso'),
      PlaceInfoValue('Tipo', 'Área verde'),
      PlaceInfoValue('Horario', 'No disponible'),
      PlaceInfoValue(
        'Dirección / referencia',
        'Sector Jipiro, Loja (referencia)',
      ),
      PlaceInfoValue('Contacto', 'No disponible'),
      PlaceInfoValue('Disponibilidad', 'Por confirmar'),
      PlaceInfoValue('Estado', 'Pendiente de verificación'),
    ],
    actionLabel: 'Crear aviso sobre este lugar',
  );

  static const PlaceDetailData business = PlaceDetailData(
    id: 'map-08',
    appBarTitle: 'Negocio',
    title: 'Negocio del barrio',
    subtitle: 'Sector Jipiro, Loja',
    badges: [
      PlaceBadge(
        label: 'Negocio',
        background: AppColors.primarySoft,
        foreground: AppColors.primary,
        gapBefore: 12,
      ),
    ],
    noticeStyle: PlaceNoticeStyle.warning,
    notice: 'Comercio local de apoyo para el barrio. Verifica la información antes de acudir.',
    info: [
      PlaceInfoValue('Descripción', 'Comercio local de apoyo público'),
      PlaceInfoValue('Tipo', 'Negocio'),
      PlaceInfoValue('Horario', 'No disponible'),
      PlaceInfoValue('Dirección / referencia', 'No disponible'),
      PlaceInfoValue('Contacto', 'No disponible'),
      PlaceInfoValue('Disponibilidad', 'Por confirmar'),
      PlaceInfoValue('Estado', 'Pendiente de verificación'),
    ],
    actionLabel: 'Crear aviso sobre este lugar',
  );

  static const PlaceDetailData culturalRoute = PlaceDetailData(
    id: 'map-09',
    appBarTitle: 'Sitio turístico',
    title: 'Recorrido cultural de Jipiro',
    subtitle: 'Sector Jipiro, Loja',
    badges: [
      PlaceBadge(
        label: 'Sitio turístico',
        background: AppColors.primarySoft,
        foreground: AppColors.primary,
        gapBefore: 12,
      ),
    ],
    noticeStyle: PlaceNoticeStyle.info,
    notice: 'Recorrido cultural por puntos representativos del sector Jipiro. Verifica la información antes de acudir.',
    info: [
      PlaceInfoValue(
        'Descripción',
        'Paseos y recorridos culturales del sector Jipiro',
      ),
      PlaceInfoValue('Tipo', 'Sitio turístico'),
      PlaceInfoValue('Horario', 'No disponible'),
      PlaceInfoValue('Dirección / referencia', 'No disponible'),
      PlaceInfoValue('Contacto', 'No disponible'),
      PlaceInfoValue('Disponibilidad', 'Por confirmar'),
      PlaceInfoValue('Estado', 'Pendiente de verificación'),
    ],
    actionLabel: 'Crear aviso sobre este lugar',
  );

  static const PlaceDetailData municipality = PlaceDetailData(
    id: 'map-10',
    appBarTitle: 'Municipio',
    title: 'Punto de atención municipal',
    subtitle: 'Sector Jipiro, Loja',
    badges: [
      PlaceBadge(
        label: 'Municipio',
        background: AppColors.primarySoft,
        foreground: AppColors.primary,
        gapBefore: 12,
      ),
    ],
    noticeStyle: PlaceNoticeStyle.warning,
    notice: 'Punto de atención para trámites y enlace vecinal. Verifica la información antes de acudir.',
    info: [
      PlaceInfoValue('Descripción', 'Trámites y enlace vecinal'),
      PlaceInfoValue('Tipo', 'Municipio'),
      PlaceInfoValue('Horario', 'No disponible'),
      PlaceInfoValue('Dirección / referencia', 'No disponible'),
      PlaceInfoValue('Contacto', 'No disponible'),
      PlaceInfoValue('Disponibilidad', 'Por confirmar'),
      PlaceInfoValue('Estado', 'Pendiente de verificación'),
    ],
    actionLabel: 'Crear aviso sobre este lugar',
  );

  static const PlaceDetailData infocenter = PlaceDetailData(
    id: 'map-11',
    appBarTitle: 'Municipio',
    title: 'Infocentro comunitario',
    subtitle: 'Sector Jipiro, Loja',
    badges: [
      PlaceBadge(
        label: 'Infocentro',
        background: AppColors.primarySoft,
        foreground: AppColors.primary,
        gapBefore: 12,
      ),
    ],
    noticeStyle: PlaceNoticeStyle.info,
    notice: 'Espacio de apoyo a conectividad y capacitación para la comunidad. Verifica la información antes de acudir.',
    info: [
      PlaceInfoValue('Descripción', 'Apoyo a conectividad y capacitación'),
      PlaceInfoValue('Tipo', 'Infocentro'),
      PlaceInfoValue('Horario', 'No disponible'),
      PlaceInfoValue('Dirección / referencia', 'No disponible'),
      PlaceInfoValue('Contacto', 'No disponible'),
      PlaceInfoValue('Disponibilidad', 'Por confirmar'),
      PlaceInfoValue('Estado', 'Pendiente de verificación'),
    ],
    actionLabel: 'Crear aviso sobre este lugar',
  );

  static const List<PlaceDetailData> all = [
    meetingPoint,
    park,
    business,
    culturalRoute,
    municipality,
    infocenter,
  ];

  static PlaceDetailData byId(String id) {
    for (final place in all) {
      if (place.id == id) return place;
    }
    return meetingPoint;
  }
}
