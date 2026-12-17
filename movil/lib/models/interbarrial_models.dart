/// Modelos de ADM-INT · Red interbarrial.
///
/// Privacidad por diseño: estos tipos solo describen barrios, presidencias,
/// alertas comunitarias y totales. No tienen campos para nombres de
/// personas, teléfonos, direcciones exactas, ausencias ni datos de cuidado
/// (lo verifica test/interbarrial/privacy_test.dart).
library;

enum LinkStatus { vinculado, esperando, porRevisar, rechazado }

extension LinkStatusLabel on LinkStatus {
  String get label {
    switch (this) {
      case LinkStatus.vinculado:
        return 'Vinculado';
      case LinkStatus.esperando:
        return 'Esperando';
      case LinkStatus.porRevisar:
        return 'Por revisar';
      case LinkStatus.rechazado:
        return 'Rechazado';
    }
  }
}

class LinkedNeighborhood {
  final String id;
  final String name;
  final LinkStatus status;

  /// Motivo con el que se pidió la vinculación (texto institucional).
  final String reason;

  const LinkedNeighborhood({
    required this.id,
    required this.name,
    required this.status,
    required this.reason,
  });

  String get summary {
    switch (status) {
      case LinkStatus.vinculado:
        return 'Comparten alertas y mensajes';
      case LinkStatus.esperando:
        return 'Aún no comparten';
      case LinkStatus.porRevisar:
        return 'Solicitud recibida · Revisar';
      case LinkStatus.rechazado:
        return 'Vinculación rechazada';
    }
  }

  LinkedNeighborhood withStatus(LinkStatus status) =>
      LinkedNeighborhood(id: id, name: name, status: status, reason: reason);
}

class InterbarrialOverview {
  final List<LinkedNeighborhood> links;

  const InterbarrialOverview(this.links);

  int get active => links.where((l) => l.status == LinkStatus.vinculado).length;
  int get sent => links.where((l) => l.status == LinkStatus.esperando).length;
  int get toReview =>
      links.where((l) => l.status == LinkStatus.porRevisar).length;
}

/// Alerta comunitaria ya revisada que se puede compartir.
class ShareableAlert {
  final String code;
  final String category;
  final String title;
  final String advice;

  const ShareableAlert({
    required this.code,
    required this.category,
    required this.title,
    required this.advice,
  });
}

/// Mensaje entre presidencias. El autor es una presidencia, no una persona.
class PresidencyMessage {
  final bool fromMe;
  final String presidency;
  final String text;
  final String time;
  final bool read;

  const PresidencyMessage({
    required this.fromMe,
    required this.presidency,
    required this.text,
    required this.time,
    this.read = false,
  });
}

/// Total agregado. `count == null` cuando el grupo tiene menos de 5
/// registros y no se muestra.
class StatBar {
  final String label;
  final int? count;

  const StatBar(this.label, this.count);
}

class InterStats {
  final int shared;
  final int resolved;
  final List<StatBar> byCategory;
  final List<StatBar> byNeighborhood;

  const InterStats({
    required this.shared,
    required this.resolved,
    required this.byCategory,
    required this.byNeighborhood,
  });

  int get resolvedPercent =>
      shared == 0 ? 0 : (resolved * 100 / shared).round();
}

/// Umbral mínimo para publicar un total (anonimato).
const int minGroupSize = 5;
