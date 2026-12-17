import 'package:material_ui/material_ui.dart';

import '../../models/seguridad_gestion_models.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../common/common_cards.dart';
import '../ui_kit/bs_button.dart';
import '../ui_kit/bs_feedback.dart';
import '../ui_kit/bs_form_controls.dart';

BsTone accountStatusTone(AccountStatus status) {
  switch (status) {
    case AccountStatus.activo:
      return BsTone.success;
    case AccountStatus.pendiente:
    case AccountStatus.restringido:
      return BsTone.warning;
    case AccountStatus.suspendido:
    case AccountStatus.bloqueado:
      return BsTone.error;
  }
}

/// Métricas superiores de "Gestión de usuarios" (654 / 12 / 6).
class UserMetricsRow extends StatelessWidget {
  final UsersOverview overview;

  const UserMetricsRow({super.key, required this.overview});

  @override
  Widget build(BuildContext context) {
    final largeText = MediaQuery.textScalerOf(context).scale(1) > 1.3;
    final items = [
      (overview.activeCount.toString(), 'Cuentas activas'),
      (overview.pendingCount.toString(), 'Por validar'),
      (overview.rolesCount.toString(), 'Roles'),
    ];
    if (largeText) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (var i = 0; i < items.length; i++) ...[
            if (i > 0) const SizedBox(height: 8),
            _MetricCard(value: items[i].$1, label: items[i].$2),
          ],
        ],
      );
    }
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (var i = 0; i < items.length; i++) ...[
            if (i > 0) const SizedBox(width: 8),
            Expanded(
              child: _MetricCard(value: items[i].$1, label: items[i].$2),
            ),
          ],
        ],
      ),
    );
  }
}

class _MetricCard extends StatelessWidget {
  final String value;
  final String label;

  const _MetricCard({required this.value, required this.label});

  @override
  Widget build(BuildContext context) {
    return MergeSemantics(
      child: SurfaceCard(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              value,
              style: AppTextStyles.section.copyWith(
                color: AppColors.primary,
                fontSize: 20,
              ),
            ),
            const SizedBox(height: 4),
            Text(label, style: AppTextStyles.helper),
          ],
        ),
      ),
    );
  }
}

/// Tarjeta de filtros de "Gestión de usuarios" (Rol y Estado).
class UserFiltersCard extends StatelessWidget {
  final UserRole? role;
  final AccountStatus? status;
  final ValueChanged<UserRole?> onRoleChanged;
  final ValueChanged<AccountStatus?> onStatusChanged;
  final VoidCallback onClear;

  const UserFiltersCard({
    super.key,
    required this.role,
    required this.status,
    required this.onRoleChanged,
    required this.onStatusChanged,
    required this.onClear,
  });

  @override
  Widget build(BuildContext context) {
    final largeText = MediaQuery.textScalerOf(context).scale(1) > 1.3;
    final roleField = BsSelect<UserRole?>(
      key: const Key('usuarios-filter-role'),
      label: 'Rol',
      value: role,
      options: const [null, ...UserRole.values],
      optionLabel: (r) => r?.label ?? 'Todos',
      onChanged: onRoleChanged,
    );
    final statusField = BsSelect<AccountStatus?>(
      key: const Key('usuarios-filter-status'),
      label: 'Estado',
      value: status,
      options: const [null, ...AccountStatus.values],
      optionLabel: (s) => s?.label ?? 'Todos',
      onChanged: onStatusChanged,
    );

    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: const Text('Filtros', style: AppTextStyles.section),
          ),
          const SizedBox(height: 12),
          if (largeText) ...[
            roleField,
            const SizedBox(height: 12),
            statusField,
          ] else
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(child: roleField),
                const SizedBox(width: 12),
                Expanded(child: statusField),
              ],
            ),
          const SizedBox(height: 10),
          BsButton.text(label: 'Limpiar filtros', onPressed: onClear),
        ],
      ),
    );
  }
}

/// Tarjeta de cuenta en "Gestión de usuarios".
class ManagedUserCard extends StatelessWidget {
  final ManagedUser user;
  final VoidCallback onEdit;

  const ManagedUserCard({super.key, required this.user, required this.onEdit});

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            user.displayTitle,
            style: AppTextStyles.strong.copyWith(fontSize: 15),
          ),
          const SizedBox(height: 4),
          Text(
            '${user.role.label} · ${user.scopeLabel}',
            style: AppTextStyles.secondary,
          ),
          const SizedBox(height: 8),
          Align(
            alignment: Alignment.centerLeft,
            child: BsStatusChip(
              label: user.status.label,
              tone: accountStatusTone(user.status),
            ),
          ),
          const SizedBox(height: 12),
          BsButton.outline(
            label: 'Editar usuario',
            semanticLabel: 'Editar usuario ${user.displayTitle}',
            onPressed: onEdit,
          ),
        ],
      ),
    );
  }
}
