import 'package:material_ui/material_ui.dart';

import '../theme/app_colors.dart';

enum UserAccountStatus {
  activo('Activo'),
  pendiente('Pendiente'),
  suspendido('Suspendido'),
  bloqueado('Bloqueado');

  final String label;
  const UserAccountStatus(this.label);

  Color get backgroundColor {
    switch (this) {
      case UserAccountStatus.activo:
        return AppColors.successSoft;
      case UserAccountStatus.pendiente:
        return AppColors.warningSoft;
      case UserAccountStatus.suspendido:
      case UserAccountStatus.bloqueado:
        return AppColors.dangerSoft;
    }
  }

  Color get foregroundColor {
    switch (this) {
      case UserAccountStatus.activo:
        return AppColors.success;
      case UserAccountStatus.pendiente:
        return AppColors.warningText;
      case UserAccountStatus.suspendido:
      case UserAccountStatus.bloqueado:
        return AppColors.danger;
    }
  }
}

class RolePermissionItem {
  final String id;
  final String label;
  final bool enabled;

  const RolePermissionItem({
    required this.id,
    required this.label,
    required this.enabled,
  });

  RolePermissionItem copyWith({bool? enabled}) {
    return RolePermissionItem(
      id: id,
      label: label,
      enabled: enabled ?? this.enabled,
    );
  }
}

class RoleSummary {
  final String id;
  final String name;
  final int usersCount;
  final String description;
  final bool isActive;
  final List<RolePermissionItem> permissions;

  const RoleSummary({
    required this.id,
    required this.name,
    required this.usersCount,
    required this.description,
    required this.isActive,
    required this.permissions,
  });

  int get enabledPermissionsCount =>
      permissions.where((permission) => permission.enabled).length;

  RoleSummary copyWith({List<RolePermissionItem>? permissions}) {
    return RoleSummary(
      id: id,
      name: name,
      usersCount: usersCount,
      description: description,
      isActive: isActive,
      permissions: permissions ?? this.permissions,
    );
  }
}

class ManagedUser {
  final String id;
  final String name;
  final String email;
  final String cedula;
  final String role;
  final String sector;
  final UserAccountStatus status;
  final String lastAccess;
  final String? statusReason;
  final String? suspensionDuration;

  const ManagedUser({
    required this.id,
    required this.name,
    required this.email,
    required this.cedula,
    required this.role,
    required this.sector,
    required this.status,
    required this.lastAccess,
    this.statusReason,
    this.suspensionDuration,
  });

  ManagedUser copyWith({
    String? role,
    UserAccountStatus? status,
    String? statusReason,
    String? suspensionDuration,
  }) {
    return ManagedUser(
      id: id,
      name: name,
      email: email,
      cedula: cedula,
      role: role ?? this.role,
      sector: sector,
      status: status ?? this.status,
      lastAccess: lastAccess,
      statusReason: statusReason ?? this.statusReason,
      suspensionDuration: suspensionDuration ?? this.suspensionDuration,
    );
  }
}

enum ReportValidationStatus {
  porValidar('Por validar'),
  enRevision('En revisión'),
  validado('Validado'),
  derivado('Derivado'),
  descartado('Descartado');

  final String label;
  const ReportValidationStatus(this.label);

  Color get backgroundColor {
    switch (this) {
      case ReportValidationStatus.porValidar:
        return AppColors.warningSoft;
      case ReportValidationStatus.enRevision:
        return AppColors.primarySoft;
      case ReportValidationStatus.validado:
        return AppColors.successSoft;
      case ReportValidationStatus.derivado:
        return AppColors.primarySoft;
      case ReportValidationStatus.descartado:
        return AppColors.dangerSoft;
    }
  }

  Color get foregroundColor {
    switch (this) {
      case ReportValidationStatus.porValidar:
        return AppColors.warningText;
      case ReportValidationStatus.enRevision:
        return AppColors.primary;
      case ReportValidationStatus.validado:
        return AppColors.success;
      case ReportValidationStatus.derivado:
        return AppColors.primary;
      case ReportValidationStatus.descartado:
        return AppColors.danger;
    }
  }
}

class PendingReport {
  final String id;
  final String title;
  final String category;
  final String sector;
  final String dateLabel;
  final String reporterType;
  final String description;
  final String priority;
  final ReportValidationStatus status;
  final String? validationNote;
  final String? derivedInstitution;

  const PendingReport({
    required this.id,
    required this.title,
    required this.category,
    required this.sector,
    required this.dateLabel,
    required this.reporterType,
    required this.description,
    required this.priority,
    required this.status,
    this.validationNote,
    this.derivedInstitution,
  });

  PendingReport copyWith({
    ReportValidationStatus? status,
    String? priority,
    String? validationNote,
    String? derivedInstitution,
  }) {
    return PendingReport(
      id: id,
      title: title,
      category: category,
      sector: sector,
      dateLabel: dateLabel,
      reporterType: reporterType,
      description: description,
      priority: priority ?? this.priority,
      status: status ?? this.status,
      validationNote: validationNote ?? this.validationNote,
      derivedInstitution: derivedInstitution ?? this.derivedInstitution,
    );
  }
}
