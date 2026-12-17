/// Modelos alineados al backend (solo mapeo/estructura; sin llamadas HTTP).
/// Backend ref: /api/pois, /api/incidents (ver backend/src/modules/* y prisma/schema.prisma).
library;

enum PoiType {
  areaVerde,
  puntoSeguro,
  negocio,
  puntoTuristico,
  municipio,
  infocentro,
}

extension PoiTypeBackend on PoiType {
  String get backendValue {
    switch (this) {
      case PoiType.areaVerde:
        return 'AREA_VERDE';
      case PoiType.puntoSeguro:
        return 'PUNTO_SEGURO';
      case PoiType.negocio:
        return 'NEGOCIO';
      case PoiType.puntoTuristico:
        return 'PUNTO_TURISTICO';
      case PoiType.municipio:
        return 'MUNICIPIO';
      case PoiType.infocentro:
        return 'INFOCENTRO';
    }
  }

  static PoiType fromBackend(String value) {
    switch (value) {
      case 'AREA_VERDE':
        return PoiType.areaVerde;
      case 'PUNTO_SEGURO':
        return PoiType.puntoSeguro;
      case 'NEGOCIO':
        return PoiType.negocio;
      case 'PUNTO_TURISTICO':
        return PoiType.puntoTuristico;
      case 'MUNICIPIO':
        return PoiType.municipio;
      case 'INFOCENTRO':
        return PoiType.infocentro;
      default:
        return PoiType.puntoSeguro;
    }
  }

  String get label {
    switch (this) {
      case PoiType.areaVerde:
        return 'Área verde';
      case PoiType.puntoSeguro:
        return 'Punto seguro';
      case PoiType.negocio:
        return 'Comercio';
      case PoiType.puntoTuristico:
        return 'Punto turístico';
      case PoiType.municipio:
        return 'Municipio';
      case PoiType.infocentro:
        return 'Infocentro';
    }
  }
}

class PlaceModel {
  final String id; // id backend (uuid) o id local de referencia
  final String name;
  final PoiType type;
  final String description;
  final String? address;
  final String? contactPhone;
  final String? openingHours;
  final String?
  availability; // UI; backend no tiene campo directo (usar attributes)
  final bool isVerified;
  final String sectorName;

  const PlaceModel({
    required this.id,
    required this.name,
    required this.type,
    required this.description,
    this.address,
    this.contactPhone,
    this.openingHours,
    this.availability,
    required this.isVerified,
    this.sectorName = 'Jipiro',
  });

  String get typeLabel => type.label;
  String get verificationLabel => isVerified ? 'Verificado' : 'Pendiente';
}

enum IncidentStatus {
  emitida,
  recibido,
  enVerificacion,
  enRevision,
  patrullaDespachada,
  derivado,
  resuelta,
  atendido,
  falsaAlarma,
  cerrado,
}

extension IncidentStatusBackend on IncidentStatus {
  String get backendValue {
    switch (this) {
      case IncidentStatus.emitida:
        return 'EMITIDA';
      case IncidentStatus.recibido:
        return 'RECIBIDO';
      case IncidentStatus.enVerificacion:
        return 'EN_VERIFICACION';
      case IncidentStatus.enRevision:
        return 'EN_REVISION';
      case IncidentStatus.patrullaDespachada:
        return 'PATRULLA_DESPACHADA';
      case IncidentStatus.derivado:
        return 'DERIVADO';
      case IncidentStatus.resuelta:
        return 'RESUELTA';
      case IncidentStatus.atendido:
        return 'ATENDIDO';
      case IncidentStatus.falsaAlarma:
        return 'FALSA_ALARMA';
      case IncidentStatus.cerrado:
        return 'CERRADO';
    }
  }

  /// Etiqueta UI actual (pantallas). Mantiene diseño/texto existente.
  String get uiLabel {
    switch (this) {
      case IncidentStatus.enRevision:
      case IncidentStatus.enVerificacion:
        return 'En revisión';
      case IncidentStatus.emitida:
      case IncidentStatus.recibido:
      case IncidentStatus.patrullaDespachada:
      case IncidentStatus.derivado:
        return 'Activo';
      case IncidentStatus.resuelta:
      case IncidentStatus.atendido:
      case IncidentStatus.cerrado:
        return 'Resuelto';
      case IncidentStatus.falsaAlarma:
        return 'Cerrado';
    }
  }

  static IncidentStatus fromBackend(String value) {
    for (final s in IncidentStatus.values) {
      if (s.backendValue == value) return s;
    }
    return IncidentStatus.emitida;
  }
}

enum IncidentCategory {
  seguridad,
  vialidad,
  servicios,
  comercio,
  comunitario,
  emergencia,
  otros,
}

extension IncidentCategoryBackend on IncidentCategory {
  /// Valor backend cuando existe equivalencia directa.
  String get backendValue {
    switch (this) {
      case IncidentCategory.seguridad:
        return 'SEGURIDAD';
      case IncidentCategory.vialidad:
        return 'VIALIDAD';
      case IncidentCategory.servicios:
        return 'SERVICIOS';
      case IncidentCategory.comercio:
        return 'OTRO'; // no existe COMERCIO en enum backend
      case IncidentCategory.comunitario:
        return 'CONVIVENCIA';
      case IncidentCategory.emergencia:
        return 'EMERGENCIA';
      case IncidentCategory.otros:
        return 'OTRO';
    }
  }

  String get label {
    switch (this) {
      case IncidentCategory.seguridad:
        return 'Seguridad';
      case IncidentCategory.vialidad:
        return 'Vialidad';
      case IncidentCategory.servicios:
        return 'Servicios';
      case IncidentCategory.comercio:
        return 'Comercio';
      case IncidentCategory.comunitario:
        return 'Comunitario';
      case IncidentCategory.emergencia:
        return 'Emergencia';
      case IncidentCategory.otros:
        return 'Otros';
    }
  }
}

class IncidentModel {
  final String id;
  final String title;
  final IncidentCategory category;
  final String sectorName;
  final String reference;
  final IncidentStatus status;
  final DateTime createdAt;

  const IncidentModel({
    required this.id,
    required this.title,
    required this.category,
    required this.sectorName,
    required this.reference,
    required this.status,
    required this.createdAt,
  });

  String get categoryLabel => category.label;
  String get statusLabel => status.uiLabel;
}
