import 'package:material_ui/material_ui.dart';

import '../theme/app_colors.dart';

enum WatchRequestStatus {
  enRevision('En revisión'),
  programada('Programada'),
  finalizada('Finalizada');

  final String label;
  const WatchRequestStatus(this.label);

  Color get backgroundColor {
    switch (this) {
      case WatchRequestStatus.enRevision:
        return AppColors.warningSoft;
      case WatchRequestStatus.programada:
        return AppColors.successSoft;
      case WatchRequestStatus.finalizada:
        return AppColors.primarySoft;
    }
  }

  Color get foregroundColor {
    switch (this) {
      case WatchRequestStatus.enRevision:
        return AppColors.warningText;
      case WatchRequestStatus.programada:
        return AppColors.success;
      case WatchRequestStatus.finalizada:
        return AppColors.primary;
    }
  }
}

class AuthorizedWatchPerson {
  final String id;
  final String name;
  final String role;
  final bool granted;
  final bool locked;

  const AuthorizedWatchPerson({
    required this.id,
    required this.name,
    required this.role,
    required this.granted,
    this.locked = false,
  });

  AuthorizedWatchPerson copyWith({bool? granted}) {
    return AuthorizedWatchPerson(
      id: id,
      name: name,
      role: role,
      granted: granted ?? this.granted,
      locked: locked,
    );
  }
}

class WatchVisitItem {
  final String id;
  final String dateLabel;
  final String author;
  final String summary;
  final String notes;

  const WatchVisitItem({
    required this.id,
    required this.dateLabel,
    required this.author,
    required this.summary,
    required this.notes,
  });
}

class WatchRequest {
  final String id;
  final String homeName;
  final String address;
  final String sector;
  final DateTime departure;
  final DateTime returnDate;
  final WatchRequestStatus status;
  final List<AuthorizedWatchPerson> people;
  final List<WatchVisitItem> visits;
  final String receivedNote;
  final String reviewNote;
  final String scheduledNote;
  final String finishedNote;

  const WatchRequest({
    required this.id,
    required this.homeName,
    required this.address,
    required this.sector,
    required this.departure,
    required this.returnDate,
    required this.status,
    required this.people,
    required this.visits,
    required this.receivedNote,
    required this.reviewNote,
    required this.scheduledNote,
    required this.finishedNote,
  });

  WatchRequest copyWith({
    WatchRequestStatus? status,
    List<AuthorizedWatchPerson>? people,
  }) {
    return WatchRequest(
      id: id,
      homeName: homeName,
      address: address,
      sector: sector,
      departure: departure,
      returnDate: returnDate,
      status: status ?? this.status,
      people: people ?? this.people,
      visits: visits,
      receivedNote: receivedNote,
      reviewNote: reviewNote,
      scheduledNote: scheduledNote,
      finishedNote: finishedNote,
    );
  }
}

class OfficialContactItem {
  final String id;
  final String name;
  final String detail;
  final String channel;
  final IconData icon;

  const OfficialContactItem({
    required this.id,
    required this.name,
    required this.detail,
    required this.channel,
    required this.icon,
  });
}

class PrivateHelpRecord {
  final String id;
  final String typeLabel;
  final String channelLabel;
  final String schedule;
  final bool permissionActive;

  const PrivateHelpRecord({
    required this.id,
    required this.typeLabel,
    required this.channelLabel,
    required this.schedule,
    required this.permissionActive,
  });

  PrivateHelpRecord copyWith({bool? permissionActive}) {
    return PrivateHelpRecord(
      id: id,
      typeLabel: typeLabel,
      channelLabel: channelLabel,
      schedule: schedule,
      permissionActive: permissionActive ?? this.permissionActive,
    );
  }
}

class CommunityEventItem {
  final String id;
  final String title;
  final String category;
  final String dayNumber;
  final String monthShort;
  final String longDateLabel;
  final String timeRange;
  final String? place;
  final String organizer;
  final String description;
  final int? capacity;
  final int registeredCount;
  final bool registrationOpen;

  const CommunityEventItem({
    required this.id,
    required this.title,
    required this.category,
    required this.dayNumber,
    required this.monthShort,
    required this.longDateLabel,
    required this.timeRange,
    required this.place,
    required this.organizer,
    required this.description,
    required this.capacity,
    required this.registeredCount,
    required this.registrationOpen,
  });

  String get metaSummary {
    if (!registrationOpen) return 'Horario y lugar por confirmar';
    return place != null ? '$timeRange · $place' : timeRange;
  }

  int? availableSpots({required bool attending}) {
    if (capacity == null) return null;
    final left = capacity! - registeredCount - (attending ? 1 : 0);
    return left < 0 ? 0 : left;
  }
}
