import 'package:material_ui/material_ui.dart';

import '../../data/security_mock_data.dart';
import '../../models/security_models.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/seguridad/security_widgets.dart';
import 'security_modals.dart';

class EditUserAccessScreen extends StatefulWidget {
  final String? initialUserId;

  const EditUserAccessScreen({super.key, this.initialUserId});

  @override
  State<EditUserAccessScreen> createState() => _EditUserAccessScreenState();
}

class _EditUserAccessScreenState extends State<EditUserAccessScreen> {
  late List<ManagedUser> _users;
  late int _selectedIndex;
  late String _draftRole;
  late UserAccountStatus _draftStatus;
  ({SecurityBannerTone tone, String title, String message})? _feedback;

  @override
  void initState() {
    super.initState();
    _users = SecurityMockData.initialUsers();
    final idx = widget.initialUserId == null
        ? 0
        : _users.indexWhere((u) => u.id == widget.initialUserId);
    _selectedIndex = idx >= 0 ? idx : 0;
    _syncDraftFromUser();
  }

  ManagedUser get _user => _users[_selectedIndex];

  void _syncDraftFromUser() {
    _draftRole = _user.role;
    _draftStatus = _user.status;
  }

  void _selectUser(int index) {
    setState(() {
      _selectedIndex = index;
      _syncDraftFromUser();
      _feedback = null;
    });
  }

  Future<void> _saveChanges() async {
    final roleChanged = _draftRole != _user.role;
    final isRestrictiveStatus = (_draftStatus == UserAccountStatus.suspendido ||
            _draftStatus == UserAccountStatus.bloqueado) &&
        _draftStatus != _user.status;

    var nextUser = _user;
    var applied = false;

    if (roleChanged) {
      final roleResult = await showConfirmRoleChangeModal(
        context: context,
        user: nextUser,
        currentRole: nextUser.role,
        targetRole: _draftRole,
      );
      if (roleResult == null || !mounted) return;
      nextUser = nextUser.copyWith(role: roleResult.newRole);
      applied = true;
    }

    if (isRestrictiveStatus) {
      final suspendResult = await showConfirmSuspendBlockModal(
        context: context,
        user: nextUser,
        initialAction: _draftStatus,
      );
      if (suspendResult == null || !mounted) {
        if (applied) {
          _commitUser(
            nextUser,
            tone: SecurityBannerTone.success,
            title: 'Rol actualizado',
            message:
                '${nextUser.name} ahora tiene el rol ${nextUser.role}.',
          );
        }
        return;
      }
      nextUser = nextUser.copyWith(
        status: suspendResult.newStatus,
        statusReason: suspendResult.reason,
        suspensionDuration: suspendResult.duration,
      );
      applied = true;
    } else if (_draftStatus != nextUser.status) {
      nextUser = nextUser.copyWith(status: _draftStatus);
      applied = true;
    }

    if (!applied) {
      setState(() {
        _feedback = (
          tone: SecurityBannerTone.info,
          title: 'Sin cambios pendientes',
          message: 'El rol y el estado actual ya coinciden con los guardados.',
        );
      });
      return;
    }

    _commitUser(
      nextUser,
      tone: SecurityBannerTone.success,
      title: 'Acceso actualizado',
      message:
          '${nextUser.name} quedó con rol ${nextUser.role} y estado ${nextUser.status.label}.',
    );
  }

  Future<void> _openSuspendOrBlockDirect() async {
    final result = await showConfirmSuspendBlockModal(
      context: context,
      user: _user,
      initialAction: _user.status == UserAccountStatus.bloqueado
          ? UserAccountStatus.bloqueado
          : UserAccountStatus.suspendido,
    );
    if (result == null || !mounted) return;

    final updated = _user.copyWith(
      status: result.newStatus,
      statusReason: result.reason,
      suspensionDuration: result.duration,
    );
    _commitUser(
      updated,
      tone: SecurityBannerTone.warning,
      title: result.newStatus == UserAccountStatus.bloqueado
          ? 'Usuario bloqueado'
          : 'Usuario suspendido',
      message:
          '${updated.name} (${result.duration}): ${result.reason}',
    );
  }

  void _commitUser(
    ManagedUser updated, {
    required SecurityBannerTone tone,
    required String title,
    required String message,
  }) {
    setState(() {
      _users = [
        for (var i = 0; i < _users.length; i++)
          i == _selectedIndex ? updated : _users[i],
      ];
      _syncDraftFromUser();
      _feedback = (tone: tone, title: title, message: message);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const ModuleTopBar(title: 'Editar usuario y acceso'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _buildUserSelector(),
                    const SizedBox(height: 16),
                    if (_feedback != null) ...[
                      SecurityNoticeBanner(
                        tone: _feedback!.tone,
                        title: _feedback!.title,
                        message: _feedback!.message,
                        onDismiss: () => setState(() => _feedback = null),
                      ),
                      const SizedBox(height: 14),
                    ],
                    _buildUserSummaryCard(),
                    const SizedBox(height: 16),
                    _buildAccessFormCard(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildUserSelector() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SectionTitle('Seleccionar usuario'),
        const SizedBox(height: 10),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: [
              for (var i = 0; i < _users.length; i++) ...[
                if (i > 0) const SizedBox(width: 8),
                GestureDetector(
                  onTap: () => _selectUser(i),
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 10,
                    ),
                    decoration: BoxDecoration(
                      color: i == _selectedIndex
                          ? AppColors.primarySoft
                          : AppColors.white,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(
                        color: i == _selectedIndex
                            ? AppColors.primary
                            : AppColors.border,
                        width: i == _selectedIndex ? 1.5 : 1,
                      ),
                    ),
                    child: Text(
                      _users[i].name,
                      style: TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 12,
                        fontWeight: i == _selectedIndex
                            ? FontWeight.w600
                            : FontWeight.w400,
                        color: i == _selectedIndex
                            ? AppColors.primary
                            : AppColors.text,
                      ),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildUserSummaryCard() {
    final user = _user;
    return SurfaceCard(
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                Container(
                  width: 48,
                  height: 48,
                  decoration: const BoxDecoration(
                    color: AppColors.primarySoft,
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.person_outline_rounded,
                    color: AppColors.primary,
                    size: 24,
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        user.name,
                        style: const TextStyle(
                          fontFamily: AppFonts.heading,
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: AppColors.text,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        '${user.id} · ${user.email}',
                        style: const TextStyle(
                          fontFamily: AppFonts.body,
                          fontSize: 11,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
                StatusPill(
                  label: user.status.label,
                  background: user.status.backgroundColor,
                  foreground: user.status.foregroundColor,
                ),
              ],
            ),
          ),
          const Divider(height: 1, thickness: 1, color: AppColors.divider),
          InfoRow(label: 'Cédula', value: user.cedula, showDivider: true),
          InfoRow(label: 'Sector', value: user.sector, showDivider: true),
          InfoRow(label: 'Rol actual', value: user.role, showDivider: true),
          InfoRow(
            label: 'Último acceso',
            value: user.lastAccess,
            showDivider: user.statusReason != null,
          ),
          if (user.statusReason != null)
            InfoRow(
              label: 'Observación',
              value: user.suspensionDuration != null
                  ? '${user.suspensionDuration} · ${user.statusReason}'
                  : user.statusReason!,
              showDivider: false,
            ),
        ],
      ),
    );
  }

  Widget _buildAccessFormCard() {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 36,
                height: 36,
                decoration: BoxDecoration(
                  color: AppColors.primarySoft,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Icon(
                  Icons.admin_panel_settings_outlined,
                  color: AppColors.primary,
                  size: 20,
                ),
              ),
              const SizedBox(width: 10),
              const SectionTitle('Acceso y rol'),
            ],
          ),
          const SizedBox(height: 16),
          SecuritySelectField<String>(
            label: 'Rol asignado',
            value: _draftRole,
            options: SecurityMockData.availableRoles,
            labelBuilder: (item) => item,
            onChanged: (value) {
              if (value != null) setState(() => _draftRole = value);
            },
          ),
          const SizedBox(height: 14),
          SecuritySelectField<UserAccountStatus>(
            label: 'Estado de la cuenta',
            value: _draftStatus,
            options: UserAccountStatus.values,
            labelBuilder: (item) => item.label,
            onChanged: (value) {
              if (value != null) setState(() => _draftStatus = value);
            },
          ),
          const SizedBox(height: 18),
          SecurityPrimaryButton(
            label: 'Guardar cambios',
            icon: Icons.save_outlined,
            onPressed: _saveChanges,
          ),
          const SizedBox(height: 10),
          SizedBox(
            width: double.infinity,
            height: 48,
            child: OutlinedButton(
              onPressed: _openSuspendOrBlockDirect,
              style: OutlinedButton.styleFrom(
                foregroundColor: AppColors.danger,
                side: const BorderSide(color: AppColors.danger, width: 1.5),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(10),
                ),
                textStyle: const TextStyle(
                  fontFamily: AppFonts.body,
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                ),
              ),
              child: const Text('Suspender o bloquear acceso'),
            ),
          ),
        ],
      ),
    );
  }
}
