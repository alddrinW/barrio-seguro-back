import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../data/repositories/seguridad_gestion_repository.dart';
import '../../models/seguridad_gestion_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../ui_kit/bs_button.dart';
import '../ui_kit/bs_feedback.dart';
import '../ui_kit/bs_form_controls.dart';
import '../ui_kit/bs_layout.dart';
import '../ui_kit/bs_text_field.dart';
import 'usuarios_widgets.dart';

/// Confirmación antes de aprobar o rechazar una solicitud de pertenencia.
Future<ResidentRequest?> showResidentDecisionConfirmSheet(
  BuildContext context, {
  required ResidentRequest request,
  required bool approve,
  required ReviewOutcome outcome,
  required String reason,
}) {
  return showBsFormSheet<ResidentRequest>(
    context,
    title: approve ? 'Confirmar aprobación' : 'Confirmar rechazo',
    subtitle: 'Solicitud de registro · ${request.fullName}',
    builder: (_) => _ResidentDecisionForm(
      request: request,
      approve: approve,
      outcome: outcome,
      reason: reason,
    ),
  );
}

class _ResidentDecisionForm extends StatefulWidget {
  final ResidentRequest request;
  final bool approve;
  final ReviewOutcome outcome;
  final String reason;

  const _ResidentDecisionForm({
    required this.request,
    required this.approve,
    required this.outcome,
    required this.reason,
  });

  @override
  State<_ResidentDecisionForm> createState() => _ResidentDecisionFormState();
}

class _ResidentDecisionFormState extends State<_ResidentDecisionForm> {
  bool _saving = false;
  bool _networkError = false;

  Future<void> _confirm() async {
    setState(() {
      _saving = true;
      _networkError = false;
    });
    try {
      final updated = await AppScope.of(context).seguridadGestion
          .reviewResidentRequest(
            widget.request.id,
            approve: widget.approve,
            outcome: widget.outcome,
            reason: widget.reason,
          );
      if (mounted) Navigator.of(context).pop(updated);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _networkError = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final approve = widget.approve;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (_networkError) ...[
          const BsAlert(
            tone: BsTone.warning,
            title: 'No pudimos conectar',
            message: 'Tu decisión y el motivo se conservan. Inténtalo de nuevo.',
          ),
          const SizedBox(height: 12),
        ],
        BsAlert(
          tone: approve ? BsTone.info : BsTone.warning,
          title: approve
              ? 'Concede acceso como Vecino Verificado'
              : 'Rechazar no habilita el acceso',
          message: approve
              ? 'El morador pasará a formar parte de ${widget.request.community} · '
                    'sector ${widget.request.sector}.'
              : 'La solicitud quedará cerrada en el historial de pertenencia.',
        ),
        const SizedBox(height: 12),
        BsInfoItem(label: 'Resultado de revisión', value: widget.outcome.label),
        BsInfoItem(label: 'Motivo registrado', value: widget.reason),
        const SizedBox(height: 16),
        BsButton(
          label: approve ? 'Confirmar aprobación' : 'Confirmar rechazo',
          variant: approve ? BsButtonVariant.primary : BsButtonVariant.danger,
          loading: _saving,
          onPressed: _confirm,
        ),
        const SizedBox(height: 8),
        BsButton.text(
          label: 'Volver',
          onPressed: _saving ? null : () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

/// Hoja de acciones sobre una cuenta desde "Gestión de usuarios".
/// Conecta directamente con los modales de Figma "Confirmar cambio de rol" y
/// "Confirmar suspensión / bloqueo".
Future<ManagedUser?> showUserEditActionsSheet(
  BuildContext context,
  ManagedUser user,
) async {
  final action = await showBsFormSheet<_UserEditAction>(
    context,
    title: 'Gestionar cuenta',
    subtitle: '${user.displayTitle} · ${user.email}',
    builder: (ctx) => Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Align(
          alignment: Alignment.centerLeft,
          child: BsStatusChip(
            label: user.status.label,
            tone: accountStatusTone(user.status),
          ),
        ),
        const SizedBox(height: 8),
        BsInfoItem(label: 'Rol actual', value: user.role.label),
        BsInfoItem(label: 'Alcance', value: user.scopeLabel),
        if (user.lastReason != null && user.lastReason!.isNotEmpty)
          BsInfoItem(label: 'Último motivo registrado', value: user.lastReason!),
        const SizedBox(height: 12),
        BsButton(
          label: 'Cambiar rol y alcance',
          onPressed: () => Navigator.of(ctx).pop(_UserEditAction.changeRole),
        ),
        const SizedBox(height: 8),
        BsButton(
          label: user.status.isInactive
              ? 'Reactivar o ajustar medida'
              : 'Suspender o bloquear cuenta',
          variant: BsButtonVariant.danger,
          icon: Icons.lock_outline_rounded,
          onPressed: () => Navigator.of(ctx).pop(_UserEditAction.measure),
        ),
        const SizedBox(height: 8),
        BsButton.text(
          label: 'Cerrar',
          onPressed: () => Navigator.of(ctx).pop(),
        ),
      ],
    ),
  );

  if (action == null || !context.mounted) return null;
  switch (action) {
    case _UserEditAction.changeRole:
      return showConfirmRoleChangeModal(context, user);
    case _UserEditAction.measure:
      return showConfirmAccountMeasureModal(context, user);
  }
}

enum _UserEditAction { changeRole, measure }

/// Modal de Figma "Confirmar cambio de rol" (ADM · Modales y estados).
Future<ManagedUser?> showConfirmRoleChangeModal(
  BuildContext context,
  ManagedUser user,
) {
  return showBsFormSheet<ManagedUser>(
    context,
    title: 'Confirmar cambio de rol',
    builder: (_) => _ConfirmRoleChangeForm(user: user),
  );
}

class _ConfirmRoleChangeForm extends StatefulWidget {
  final ManagedUser user;

  const _ConfirmRoleChangeForm({required this.user});

  @override
  State<_ConfirmRoleChangeForm> createState() => _ConfirmRoleChangeFormState();
}

class _ConfirmRoleChangeFormState extends State<_ConfirmRoleChangeForm> {
  static const List<UserRole> _assignableRoles = [
    UserRole.superadmin,
    UserRole.directiva,
    UserRole.presidente,
    UserRole.autoridades,
    UserRole.vecinoVerificado,
    UserRole.colaboradorExterno,
  ];

  late UserRole _newRole = widget.user.role == UserRole.directiva
      ? UserRole.presidente
      : UserRole.directiva;
  final _reason = TextEditingController();
  final _reasonFocus = FocusNode();
  String? _reasonError;
  String? _errorBanner;
  bool _saving = false;

  @override
  void dispose() {
    _reason.dispose();
    _reasonFocus.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final error = Validators.requiredText(
      _reason.text,
      'Escribe el motivo obligatorio del cambio.',
    );
    setState(() {
      _reasonError = error;
      _errorBanner = null;
    });
    if (error != null) return _reasonFocus.requestFocus();

    setState(() => _saving = true);
    try {
      final updated = await AppScope.of(context).seguridadGestion
          .changeUserRole(
            widget.user.id,
            newRole: _newRole,
            reason: _reason.text.trim(),
          );
      if (mounted) Navigator.of(context).pop(updated);
    } on LastSuperadminException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _errorBanner = 'No puedes desactivar ni degradar al último Superadmin activo.';
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _errorBanner =
            'No pudimos conectar. Lo que escribiste se conserva; inténtalo de nuevo.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = widget.user;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        BsAlert(
          tone: BsTone.warning,
          title: 'Revisa el cambio',
          message: 'Asignar rol ${_newRole.label} a ${user.id}.',
        ),
        if (_errorBanner != null) ...[
          const SizedBox(height: 12),
          BsAlert(
            tone: BsTone.error,
            title: 'No se aplicó el cambio',
            message: _errorBanner,
          ),
        ],
        const SizedBox(height: 12),
        BsSelect<UserRole>(
          key: const Key('role-change-select'),
          label: 'Nuevo rol',
          required: true,
          value: _newRole,
          options: _assignableRoles,
          optionLabel: (r) => r.label,
          onChanged: _saving
              ? null
              : (v) {
                  if (v != null) setState(() => _newRole = v);
                },
        ),
        const SizedBox(height: 12),
        _ComparisonTable(currentRole: user.role, nextRole: _newRole),
        const SizedBox(height: 16),
        BsTextField(
          key: const Key('role-change-reason'),
          label: 'Motivo obligatorio',
          required: true,
          controller: _reason,
          focusNode: _reasonFocus,
          error: _reasonError,
          enabled: !_saving,
          hint: 'Designación aprobada por la directiva comunitaria.',
          minLines: 2,
          maxLines: 5,
        ),
        const SizedBox(height: 12),
        const Text(
          'Se reemplaza el alcance anterior. Se registra responsable, fecha, motivo y permisos.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Confirmar cambio de rol',
          loading: _saving,
          onPressed: _submit,
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Volver sin aplicar',
          onPressed: _saving ? null : () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

class _ComparisonTable extends StatelessWidget {
  final UserRole currentRole;
  final UserRole nextRole;

  const _ComparisonTable({required this.currentRole, required this.nextRole});

  @override
  Widget build(BuildContext context) {
    final rows = <(String, String, String)>[
      ('Rol', currentRole.label, nextRole.label),
      ('Alcance', currentRole.tableScope, nextRole.tableScope),
      ('Accesos añadidos', currentRole.addedAccess, nextRole.addedAccess),
      (
        'Permisos excluidos',
        currentRole.excludedPermissions,
        nextRole.excludedPermissions,
      ),
    ];

    return Container(
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: AppColors.border),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        children: [
          Container(
            color: AppColors.primarySoft,
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
            child: const Row(
              children: [
                Expanded(
                  flex: 3,
                  child: Text('Dato', style: AppTextStyles.strong),
                ),
                SizedBox(width: 8),
                Expanded(
                  flex: 4,
                  child: Text('Actual', style: AppTextStyles.strong),
                ),
                SizedBox(width: 8),
                Expanded(
                  flex: 4,
                  child: Text('Nuevo', style: AppTextStyles.strong),
                ),
              ],
            ),
          ),
          for (final (label, current, next) in rows)
            Container(
              decoration: const BoxDecoration(
                border: Border(top: BorderSide(color: AppColors.border)),
              ),
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
              child: MergeSemantics(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      flex: 3,
                      child: Text(label, style: AppTextStyles.strong),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      flex: 4,
                      child: Text(current, style: AppTextStyles.secondary),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      flex: 4,
                      child: Text(next, style: AppTextStyles.body),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// Modal de Figma "Confirmar suspensión / bloqueo" (ADM · Modales y estados).
Future<ManagedUser?> showConfirmAccountMeasureModal(
  BuildContext context,
  ManagedUser user,
) {
  return showBsFormSheet<ManagedUser>(
    context,
    title: 'Confirmar suspensión / bloqueo',
    builder: (_) => _ConfirmMeasureForm(user: user),
  );
}

class _ConfirmMeasureForm extends StatefulWidget {
  final ManagedUser user;

  const _ConfirmMeasureForm({required this.user});

  @override
  State<_ConfirmMeasureForm> createState() => _ConfirmMeasureFormState();
}

class _ConfirmMeasureFormState extends State<_ConfirmMeasureForm> {
  late AccountStatus _measure = widget.user.status.isInactive
      ? AccountStatus.activo
      : AccountStatus.suspendido;
  final _reason = TextEditingController();
  final _reasonFocus = FocusNode();
  String? _reasonError;
  String? _errorBanner;
  bool _saving = false;

  List<AccountStatus> get _options => widget.user.status.isInactive
      ? const [
          AccountStatus.activo,
          AccountStatus.suspendido,
          AccountStatus.bloqueado,
        ]
      : const [AccountStatus.suspendido, AccountStatus.bloqueado];

  @override
  void dispose() {
    _reason.dispose();
    _reasonFocus.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final error = Validators.requiredText(
      _reason.text,
      'Escribe el motivo de la medida.',
    );
    setState(() {
      _reasonError = error;
      _errorBanner = null;
    });
    if (error != null) return _reasonFocus.requestFocus();

    setState(() => _saving = true);
    try {
      final updated = await AppScope.of(context).seguridadGestion
          .updateUserAccountStatus(
            widget.user.id,
            newStatus: _measure,
            reason: _reason.text.trim(),
          );
      if (mounted) Navigator.of(context).pop(updated);
    } on LastSuperadminException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _errorBanner = 'No se puede desactivar al último Superadmin activo.';
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _errorBanner =
            'No pudimos conectar. Lo que escribiste se conserva; inténtalo de nuevo.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final largeText = MediaQuery.textScalerOf(context).scale(1) > 1.3;
    final cancelBtn = BsButton.outline(
      label: 'Cancelar',
      onPressed: _saving ? null : () => Navigator.of(context).pop(),
    );
    final confirmBtn = BsButton(
      label: 'Confirmar medida',
      variant: _measure == AccountStatus.activo
          ? BsButtonVariant.primary
          : BsButtonVariant.danger,
      icon: Icons.lock_outline_rounded,
      loading: _saving,
      onPressed: _submit,
    );

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        BsAlert(
          tone: BsTone.warning,
          title: 'Cuenta ${widget.user.id}',
          message:
              'Usa el título y la medida correspondiente. No se puede desactivar al último '
              'Superadmin activo.',
        ),
        if (_errorBanner != null) ...[
          const SizedBox(height: 12),
          BsAlert(
            tone: BsTone.error,
            title: 'No se aplicó la medida',
            message: _errorBanner,
          ),
        ],
        const SizedBox(height: 12),
        BsSelect<AccountStatus>(
          key: const Key('measure-status-select'),
          label: 'Medida',
          required: true,
          value: _measure,
          options: _options,
          optionLabel: (s) => s.label,
          onChanged: _saving
              ? null
              : (v) {
                  if (v != null) setState(() => _measure = v);
                },
        ),
        const SizedBox(height: 12),
        BsTextField(
          key: const Key('measure-reason'),
          label: 'Motivo obligatorio',
          required: true,
          controller: _reason,
          focusNode: _reasonFocus,
          error: _reasonError,
          enabled: !_saving,
          hint: 'Escribe el motivo de la medida.',
          minLines: 3,
          maxLines: 5,
        ),
        const SizedBox(height: 12),
        const Text(
          'Revisa los permisos efectivos y conserva el historial. Cancelar no aplica la medida.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 16),
        if (largeText) ...[
          confirmBtn,
          const SizedBox(height: 8),
          cancelBtn,
        ] else
          Row(
            children: [
              Expanded(child: cancelBtn),
              const SizedBox(width: 8),
              Expanded(child: confirmBtn),
            ],
          ),
      ],
    );
  }
}
