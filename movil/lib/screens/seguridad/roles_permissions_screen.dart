import 'package:material_ui/material_ui.dart';

import '../../data/security_mock_data.dart';
import '../../models/security_models.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/seguridad/security_widgets.dart';

class RolesPermissionsScreen extends StatefulWidget {
  const RolesPermissionsScreen({super.key});

  @override
  State<RolesPermissionsScreen> createState() => _RolesPermissionsScreenState();
}

class _RolesPermissionsScreenState extends State<RolesPermissionsScreen> {
  late List<RoleSummary> _roles;
  int _selectedIndex = 2; // Directiva por defecto
  bool _editingPermissions = false;
  String? _savedMessage;

  @override
  void initState() {
    super.initState();
    _roles = SecurityMockData.initialRoles();
  }

  RoleSummary get _selectedRole => _roles[_selectedIndex];

  void _togglePermission(int permIndex, bool value) {
    final current = _selectedRole;
    final updatedPermissions = [
      for (var i = 0; i < current.permissions.length; i++)
        i == permIndex
            ? current.permissions[i].copyWith(enabled: value)
            : current.permissions[i],
    ];
    setState(() {
      _roles = [
        for (var i = 0; i < _roles.length; i++)
          i == _selectedIndex
              ? current.copyWith(permissions: updatedPermissions)
              : _roles[i],
      ];
      _savedMessage = null;
    });
  }

  void _savePermissions() {
    setState(() {
      _editingPermissions = false;
      _savedMessage =
          'Permisos de ${_selectedRole.name} actualizados correctamente.';
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const ModuleTopBar(title: 'Roles y permisos'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Consulta las responsabilidades y alcances de cada rol en la comunidad.',
                      style: TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 13,
                        color: AppColors.textSecondary,
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 16),
                    if (_savedMessage != null) ...[
                      SecurityNoticeBanner(
                        tone: SecurityBannerTone.success,
                        title: 'Cambios guardados',
                        message: _savedMessage!,
                        onDismiss: () => setState(() => _savedMessage = null),
                      ),
                      const SizedBox(height: 14),
                    ],
                    const SectionTitle('Roles disponibles'),
                    const SizedBox(height: 10),
                    _buildRolesList(),
                    const SizedBox(height: 20),
                    _buildSelectedRoleDetail(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildRolesList() {
    return SurfaceCard(
      child: Column(
        children: [
          for (var i = 0; i < _roles.length; i++) ...[
            _RoleRow(
              role: _roles[i],
              selected: i == _selectedIndex,
              onTap: () => setState(() {
                _selectedIndex = i;
                _editingPermissions = false;
                _savedMessage = null;
              }),
            ),
            if (i < _roles.length - 1)
              const Divider(
                height: 1,
                thickness: 1,
                indent: 16,
                endIndent: 16,
                color: AppColors.divider,
              ),
          ],
        ],
      ),
    );
  }

  Widget _buildSelectedRoleDetail() {
    final role = _selectedRole;
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      role.id,
                      style: const TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      role.name,
                      style: const TextStyle(
                        fontFamily: AppFonts.heading,
                        fontSize: 20,
                        fontWeight: FontWeight.w700,
                        color: AppColors.text,
                      ),
                    ),
                  ],
                ),
              ),
              StatusPill(
                label: role.isActive ? 'Activo' : 'Inactivo',
                background: AppColors.successSoft,
                foreground: AppColors.success,
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            role.description,
            style: const TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 13,
              color: AppColors.textSecondary,
              height: 1.4,
            ),
          ),
          const SizedBox(height: 16),
          const SectionTitle('Permisos principales'),
          const SizedBox(height: 10),
          for (var i = 0; i < role.permissions.length; i++) ...[
            _PermissionRow(
              item: role.permissions[i],
              editing: _editingPermissions,
              onChanged: (value) => _togglePermission(i, value),
            ),
            if (i < role.permissions.length - 1) const SizedBox(height: 8),
          ],
          const SizedBox(height: 16),
          if (_editingPermissions) ...[
            SecurityPrimaryButton(
              label: 'Guardar permisos',
              icon: Icons.save_outlined,
              onPressed: _savePermissions,
            ),
            const SizedBox(height: 10),
            OutlinedActionButton(
              label: 'Cancelar edición',
              primary: false,
              onPressed: () => setState(() => _editingPermissions = false),
            ),
          ] else
            OutlinedActionButton(
              label: 'Editar permisos',
              onPressed: () => setState(() {
                _editingPermissions = true;
                _savedMessage = null;
              }),
            ),
        ],
      ),
    );
  }
}

class _RoleRow extends StatelessWidget {
  final RoleSummary role;
  final bool selected;
  final VoidCallback onTap;

  const _RoleRow({
    required this.role,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Container(
        color: selected ? AppColors.primarySoft : Colors.transparent,
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        child: Row(
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: selected ? AppColors.white : AppColors.primarySoft,
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.lock_outline_rounded,
                size: 20,
                color: AppColors.primary,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    role.name,
                    style: const TextStyle(
                      fontFamily: AppFonts.heading,
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: AppColors.text,
                    ),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    '${role.usersCount} usuarios · ${role.enabledPermissionsCount} permisos activos',
                    style: const TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 11,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
            Icon(
              selected ? Icons.check_circle_rounded : Icons.chevron_right,
              size: 20,
              color: selected ? AppColors.primary : AppColors.textSecondary,
            ),
          ],
        ),
      ),
    );
  }
}

class _PermissionRow extends StatelessWidget {
  final RolePermissionItem item;
  final bool editing;
  final ValueChanged<bool> onChanged;

  const _PermissionRow({
    required this.item,
    required this.editing,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: AppColors.background,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        children: [
          Icon(
            item.enabled
                ? Icons.verified_user_outlined
                : Icons.remove_circle_outline,
            size: 18,
            color: item.enabled ? AppColors.success : AppColors.textSecondary,
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              item.label,
              style: TextStyle(
                fontFamily: AppFonts.body,
                fontSize: 12,
                fontWeight: FontWeight.w500,
                color: item.enabled ? AppColors.text : AppColors.textSecondary,
              ),
            ),
          ),
          if (editing)
            Switch(
              value: item.enabled,
              activeThumbColor: AppColors.primary,
              onChanged: onChanged,
            ),
        ],
      ),
    );
  }
}
