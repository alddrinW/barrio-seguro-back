import 'package:material_ui/material_ui.dart';

import '../theme/app_colors.dart';

enum AdminEventType {
  asambleaBarrrial('Asamblea barrial'),
  mingaComunitaria('Minga comunitaria'),
  simulacroSeguridad('Simulacro de seguridad'),
  reunionSeguridad('Reunión de seguridad'),
  actividadCultural('Cultural / deportiva');

  final String label;
  const AdminEventType(this.label);
}

enum AdminEventStatus {
  programado('Programado'),
  enCurso('En curso'),
  finalizado('Finalizado'),
  cancelado('Cancelado');

  final String label;
  const AdminEventStatus(this.label);

  Color get backgroundColor {
    switch (this) {
      case AdminEventStatus.programado:
        return AppColors.primarySoft;
      case AdminEventStatus.enCurso:
        return AppColors.warningSoft;
      case AdminEventStatus.finalizado:
        return AppColors.successSoft;
      case AdminEventStatus.cancelado:
        return AppColors.dangerSoft;
    }
  }

  Color get foregroundColor {
    switch (this) {
      case AdminEventStatus.programado:
        return AppColors.primary;
      case AdminEventStatus.enCurso:
        return AppColors.warningText;
      case AdminEventStatus.finalizado:
        return AppColors.success;
      case AdminEventStatus.cancelado:
        return AppColors.danger;
    }
  }
}

class AdminEventItem {
  final String id;
  final String title;
  final AdminEventType type;
  final AdminEventStatus status;
  final DateTime startDate;
  final String timeRange;
  final String address;
  final String organizer;
  final String visibility;
  final int attendeesCount;
  final int capacity;

  const AdminEventItem({
    required this.id,
    required this.title,
    required this.type,
    required this.status,
    required this.startDate,
    required this.timeRange,
    required this.address,
    required this.organizer,
    required this.visibility,
    required this.attendeesCount,
    required this.capacity,
  });

  String get monthKey =>
      '${startDate.year}-${startDate.month.toString().padLeft(2, '0')}';

  String get dayNumber => startDate.day.toString().padLeft(2, '0');

  String get monthShort {
    const months = [
      'ENE',
      'FEB',
      'MAR',
      'ABR',
      'MAY',
      'JUN',
      'JUL',
      'AGO',
      'SEP',
      'OCT',
      'NOV',
      'DIC',
    ];
    return months[startDate.month - 1];
  }
}
