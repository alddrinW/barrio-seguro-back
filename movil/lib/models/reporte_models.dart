/// Modelos de MOR-REP · Reportes del morador. Alineados a `/incidents` del
/// backend (sin llamadas HTTP): reutilizan [IncidentCategory],
/// [IncidentStatus] y [AvisoUrgency] con los textos que ve el morador.
library;

import 'aviso_models.dart';
import 'map_models.dart';

/// Categorías que el morador puede elegir al crear un aviso.
const List<IncidentCategory> reportCategories = [
  IncidentCategory.vialidad,
  IncidentCategory.servicios,
  IncidentCategory.comunitario,
  IncidentCategory.seguridad,
  IncidentCategory.otros,
];

extension ReportCategoryLabel on IncidentCategory {
  /// Nombre en lenguaje del morador ("Calles y tránsito" en vez de Vialidad).
  String get residentLabel {
    switch (this) {
      case IncidentCategory.vialidad:
        return 'Calles y tránsito';
      case IncidentCategory.comunitario:
        return 'Convivencia';
      default:
        return label;
    }
  }
}

extension ReportUrgencyLabel on AvisoUrgency {
  String get residentLabel {
    switch (this) {
      case AvisoUrgency.baja:
        return 'Puede esperar';
      case AvisoUrgency.media:
        return 'Importante';
      case AvisoUrgency.alta:
        return 'Urgente';
    }
  }
}

extension ReportStatusLabel on IncidentStatus {
  /// Estado que ve el morador en el seguimiento. Los valores internos del
  /// backend se agrupan en los seis estados de MOR-REP.
  String get residentLabel {
    switch (this) {
      case IncidentStatus.emitida:
      case IncidentStatus.recibido:
        return 'Recibido';
      case IncidentStatus.enVerificacion:
      case IncidentStatus.enRevision:
        return 'En revisión';
      case IncidentStatus.patrullaDespachada:
      case IncidentStatus.derivado:
        return 'Enviado para atención';
      case IncidentStatus.resuelta:
      case IncidentStatus.atendido:
        return 'Atendido';
      case IncidentStatus.falsaAlarma:
        return 'Falsa alarma';
      case IncidentStatus.cerrado:
        return 'Cerrado';
    }
  }

  /// El aviso sigue en curso (filtro "Abiertos" de Mis avisos).
  bool get isOpenForResident {
    switch (this) {
      case IncidentStatus.emitida:
      case IncidentStatus.recibido:
      case IncidentStatus.enVerificacion:
      case IncidentStatus.enRevision:
      case IncidentStatus.patrullaDespachada:
      case IncidentStatus.derivado:
        return true;
      case IncidentStatus.resuelta:
      case IncidentStatus.atendido:
      case IncidentStatus.falsaAlarma:
      case IncidentStatus.cerrado:
        return false;
    }
  }
}

/// "¿Quién puede leer el aviso?"
enum ReportAudience {
  barrio('Mi barrio · Jipiro'),
  barriosConectados('Barrios conectados'),
  autoridades('Solo autoridades');

  final String label;
  const ReportAudience(this.label);
}

enum ReportFileKind {
  foto('Foto'),
  audio('Audio'),
  video('Video');

  final String label;
  const ReportFileKind(this.label);
}

/// Archivo de ejemplo adjunto al aviso (no se abre la cámara real).
class ReportFile {
  final ReportFileKind kind;
  final String name;
  final String size;

  const ReportFile({
    required this.kind,
    required this.name,
    required this.size,
  });
}

/// Datos del aviso mientras se llenan los tres pasos (MOR-REP 10 a 12).
class ReportDraft {
  final IncidentCategory? category;
  final String title;
  final String description;
  final AvisoUrgency? urgency;
  final String place;
  final List<ReportFile> files;
  final ReportAudience audience;
  final bool hideName;

  const ReportDraft({
    this.category,
    this.title = '',
    this.description = '',
    this.urgency,
    this.place = '',
    this.files = const [],
    this.audience = ReportAudience.barrio,
    this.hideName = true,
  });

  ReportDraft copyWith({
    IncidentCategory? category,
    String? title,
    String? description,
    AvisoUrgency? urgency,
    String? place,
    List<ReportFile>? files,
    ReportAudience? audience,
    bool? hideName,
  }) {
    return ReportDraft(
      category: category ?? this.category,
      title: title ?? this.title,
      description: description ?? this.description,
      urgency: urgency ?? this.urgency,
      place: place ?? this.place,
      files: files ?? this.files,
      audience: audience ?? this.audience,
      hideName: hideName ?? this.hideName,
    );
  }
}

/// Aviso guardado en el teléfono porque no había conexión (MOR-REP 50).
class SavedDraft {
  final String code;
  final ReportDraft data;
  final DateTime savedAt;

  const SavedDraft({
    required this.code,
    required this.data,
    required this.savedAt,
  });
}

/// Paso ya alcanzado en el historial del aviso.
class ReportEvent {
  final IncidentStatus status;

  /// `null` si el barrio no publica la hora del paso.
  final DateTime? at;
  final String? note;

  const ReportEvent({required this.status, this.at, this.note});
}

/// Aviso enviado por el morador (MOR-REP 14, 15 y 28 a 31).
class MyReport {
  final String code;
  final ReportDraft data;
  final DateTime createdAt;

  /// Historial en orden; el último paso es el estado actual.
  final List<ReportEvent> events;

  const MyReport({
    required this.code,
    required this.data,
    required this.createdAt,
    required this.events,
  });

  IncidentStatus get status => events.last.status;

  bool get isOpen => status.isOpenForResident;

  /// Solo se corrige mientras nadie lo ha revisado.
  bool get canCorrect => status == IncidentStatus.recibido;

  MyReport copyWith({ReportDraft? data, List<ReportEvent>? events}) {
    return MyReport(
      code: code,
      data: data ?? this.data,
      createdAt: createdAt,
      events: events ?? this.events,
    );
  }
}

enum MyReportsGroup {
  todos('Todos'),
  abiertos('Abiertos'),
  cerrados('Cerrados');

  final String label;
  const MyReportsGroup(this.label);
}

/// Búsqueda y filtros de "Mis avisos". `null` = todas las categorías.
class MyReportsFilter {
  final String query;
  final MyReportsGroup group;
  final IncidentCategory? category;

  const MyReportsFilter({
    this.query = '',
    this.group = MyReportsGroup.todos,
    this.category,
  });

  bool matches(MyReport report) {
    final q = query.trim().toLowerCase();
    final inGroup = switch (group) {
      MyReportsGroup.todos => true,
      MyReportsGroup.abiertos => report.isOpen,
      MyReportsGroup.cerrados => !report.isOpen,
    };
    return inGroup &&
        (category == null || report.data.category == category) &&
        (q.isEmpty ||
            report.code.toLowerCase().contains(q) ||
            report.data.title.toLowerCase().contains(q));
  }
}

/// Lista filtrada más los totales generales ("5 avisos · 3 abiertos").
class MyReports {
  final List<MyReport> items;
  final int total;
  final int open;

  const MyReports({
    required this.items,
    required this.total,
    required this.open,
  });
}
