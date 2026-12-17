import 'package:material_ui/material_ui.dart';

import '../../data/security_mock_data.dart';
import '../../models/security_models.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/seguridad/security_widgets.dart';

class RoleChangeResult {
  final String newRole;
  final String reason;

  const RoleChangeResult({required this.newRole, required this.reason});
}

class SuspendBlockResult {
  final UserAccountStatus newStatus;
  final String duration;
  final String reason;

  const SuspendBlockResult({
    required this.newStatus,
    required this.duration,
    required this.reason,
  });
}

class ReviewReportResult {
  final ReportValidationStatus decision;
  final String observation;
  final bool openDerive;

  const ReviewReportResult({
    required this.decision,
    required this.observation,
    this.openDerive = false,
  });
}

class DeriveReportResult {
  final String institution;
  final String priority;
  final String reason;

  const DeriveReportResult({
    required this.institution,
    required this.priority,
    required this.reason,
  });
}

Future<RoleChangeResult?> showConfirmRoleChangeModal({
  required BuildContext context,
  required ManagedUser user,
  required String currentRole,
  required String targetRole,
}) {
  return showSecurityModalSheet<RoleChangeResult>(
    context: context,
    title: 'Confirmar cambio de rol',
    subtitle: 'Revisa el alcance del nuevo rol antes de aplicar el cambio.',
    builder: (_) => _ConfirmRoleChangeBody(
      user: user,
      currentRole: currentRole,
      targetRole: targetRole,
    ),
  );
}

class _ConfirmRoleChangeBody extends StatefulWidget {
  final ManagedUser user;
  final String currentRole;
  final String targetRole;

  const _ConfirmRoleChangeBody({
    required this.user,
    required this.currentRole,
    required this.targetRole,
  });

  @override
  State<_ConfirmRoleChangeBody> createState() => _ConfirmRoleChangeBodyState();
}

class _ConfirmRoleChangeBodyState extends State<_ConfirmRoleChangeBody> {
  final _reasonController = TextEditingController();

  @override
  void dispose() {
    _reasonController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SurfaceCard(
          child: Column(
            children: [
              InfoRow(
                label: 'Usuario',
                value: widget.user.name,
                showDivider: true,
              ),
              InfoRow(
                label: 'Rol actual',
                value: widget.currentRole,
                showDivider: true,
              ),
              InfoRow(
                label: 'Nuevo rol',
                value: widget.targetRole,
                showDivider: false,
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        const SecurityNoticeBanner(
          tone: SecurityBannerTone.warning,
          title: 'Impacto en permisos',
          message:
              'El usuario recibirá de inmediato los permisos asociados al nuevo rol en su sector.',
        ),
        const SizedBox(height: 14),
        SecurityTextField(
          label: 'Motivo del cambio (opcional)',
          hint: 'Ejemplo: designación en asamblea comunitaria',
          controller: _reasonController,
          minLines: 2,
          maxLines: 3,
        ),
        const SizedBox(height: 18),
        SecurityPrimaryButton(
          label: 'Confirmar cambio de rol',
          icon: Icons.verified_user_outlined,
          onPressed: () => Navigator.of(context).pop(
            RoleChangeResult(
              newRole: widget.targetRole,
              reason: _reasonController.text.trim(),
            ),
          ),
        ),
        const SizedBox(height: 10),
        OutlinedActionButton(
          label: 'Cancelar',
          primary: false,
          onPressed: () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

Future<SuspendBlockResult?> showConfirmSuspendBlockModal({
  required BuildContext context,
  required ManagedUser user,
  UserAccountStatus initialAction = UserAccountStatus.suspendido,
}) {
  final effectiveInitial = initialAction == UserAccountStatus.bloqueado
      ? UserAccountStatus.bloqueado
      : UserAccountStatus.suspendido;
  return showSecurityModalSheet<SuspendBlockResult>(
    context: context,
    title: 'Confirmar suspensión o bloqueo',
    subtitle: 'Esta medida restringe el acceso del usuario en Barrio Seguro.',
    builder: (_) => _ConfirmSuspendBlockBody(
      user: user,
      initialAction: effectiveInitial,
    ),
  );
}

class _ConfirmSuspendBlockBody extends StatefulWidget {
  final ManagedUser user;
  final UserAccountStatus initialAction;

  const _ConfirmSuspendBlockBody({
    required this.user,
    required this.initialAction,
  });

  @override
  State<_ConfirmSuspendBlockBody> createState() =>
      _ConfirmSuspendBlockBodyState();
}

class _ConfirmSuspendBlockBodyState extends State<_ConfirmSuspendBlockBody> {
  late UserAccountStatus _action;
  String _duration = SecurityMockData.suspensionDurations[1];
  final _reasonController = TextEditingController();
  String? _reasonError;

  @override
  void initState() {
    super.initState();
    _action = widget.initialAction;
  }

  @override
  void dispose() {
    _reasonController.dispose();
    super.dispose();
  }

  void _confirm() {
    final reason = _reasonController.text.trim();
    if (reason.isEmpty) {
      setState(() => _reasonError = 'Indica el motivo de la suspensión o bloqueo.');
      return;
    }
    Navigator.of(context).pop(
      SuspendBlockResult(
        newStatus: _action,
        duration: _action == UserAccountStatus.bloqueado ? 'Permanente' : _duration,
        reason: reason,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isBlock = _action == UserAccountStatus.bloqueado;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SurfaceCard(
          child: Column(
            children: [
              InfoRow(label: 'Usuario', value: widget.user.name, showDivider: true),
              InfoRow(label: 'Identificador', value: widget.user.id, showDivider: true),
              InfoRow(label: 'Sector', value: widget.user.sector, showDivider: false),
            ],
          ),
        ),
        const SizedBox(height: 14),
        const Text(
          'Tipo de medida',
          style: TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: AppColors.text,
          ),
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            Expanded(
              child: _OptionPill(
                label: 'Suspender',
                selected: !isBlock,
                danger: true,
                onTap: () => setState(() => _action = UserAccountStatus.suspendido),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: _OptionPill(
                label: 'Bloquear acceso',
                selected: isBlock,
                danger: true,
                onTap: () => setState(() => _action = UserAccountStatus.bloqueado),
              ),
            ),
          ],
        ),
        if (!isBlock) ...[
          const SizedBox(height: 14),
          SecuritySelectField<String>(
            label: 'Duración de la suspensión',
            value: _duration,
            options: SecurityMockData.suspensionDurations,
            labelBuilder: (item) => item,
            onChanged: (value) {
              if (value != null) setState(() => _duration = value);
            },
          ),
        ],
        const SizedBox(height: 14),
        SecurityTextField(
          label: 'Motivo de la medida *',
          hint: 'Ejemplo: reiterados reportes falsos o uso indebido',
          controller: _reasonController,
          errorText: _reasonError,
          minLines: 2,
          maxLines: 4,
        ),
        const SizedBox(height: 12),
        SecurityNoticeBanner(
          tone: SecurityBannerTone.danger,
          title: isBlock ? 'Bloqueo de cuenta' : 'Suspensión temporal',
          message: isBlock
              ? 'La cuenta quedará bloqueada y no podrá iniciar sesión ni emitir reportes hasta ser rehabilitada.'
              : 'Durante la suspensión el usuario no podrá publicar avisos ni registrar solicitudes.',
        ),
        const SizedBox(height: 18),
        SecurityPrimaryButton.danger(
          label: isBlock ? 'Confirmar bloqueo' : 'Confirmar suspensión',
          icon: Icons.block_rounded,
          onPressed: _confirm,
        ),
        const SizedBox(height: 10),
        OutlinedActionButton(
          label: 'Cancelar',
          primary: false,
          onPressed: () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

Future<ReviewReportResult?> showReviewReportModal({
  required BuildContext context,
  required PendingReport report,
}) {
  return showSecurityModalSheet<ReviewReportResult>(
    context: context,
    title: 'Revisar reporte',
    subtitle: '${report.id} · ${report.category} · ${report.dateLabel}',
    builder: (_) => _ReviewReportBody(report: report),
  );
}

class _ReviewReportBody extends StatefulWidget {
  final PendingReport report;

  const _ReviewReportBody({required this.report});

  @override
  State<_ReviewReportBody> createState() => _ReviewReportBodyState();
}

class _ReviewReportBodyState extends State<_ReviewReportBody> {
  late ReportValidationStatus _decision;
  final _observationController = TextEditingController();
  String? _observationError;

  static const _decisions = [
    (ReportValidationStatus.validado, 'Aprobar y validar'),
    (ReportValidationStatus.enRevision, 'Mantener en revisión'),
    (ReportValidationStatus.descartado, 'Descartar reporte'),
  ];

  @override
  void initState() {
    super.initState();
    _decision = widget.report.status == ReportValidationStatus.descartado
        ? ReportValidationStatus.descartado
        : ReportValidationStatus.validado;
  }

  @override
  void dispose() {
    _observationController.dispose();
    super.dispose();
  }

  void _submit({bool openDerive = false}) {
    final note = _observationController.text.trim();
    if (!openDerive &&
        _decision == ReportValidationStatus.descartado &&
        note.isEmpty) {
      setState(() => _observationError = 'Indica por qué se descarta el reporte.');
      return;
    }
    Navigator.of(context).pop(
      ReviewReportResult(
        decision: _decision,
        observation: note,
        openDerive: openDerive,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          widget.report.title,
          style: const TextStyle(
            fontFamily: AppFonts.heading,
            fontSize: 16,
            fontWeight: FontWeight.w700,
            color: AppColors.text,
          ),
        ),
        const SizedBox(height: 6),
        Text(
          widget.report.description,
          style: const TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 13,
            color: AppColors.textSecondary,
            height: 1.4,
          ),
        ),
        const SizedBox(height: 12),
        SurfaceCard(
          child: Column(
            children: [
              InfoRow(label: 'Sector', value: widget.report.sector, showDivider: true),
              InfoRow(label: 'Reportante', value: widget.report.reporterType, showDivider: true),
              InfoRow(label: 'Prioridad', value: widget.report.priority, showDivider: false),
            ],
          ),
        ),
        const SizedBox(height: 14),
        const Text(
          'Resolución de directiva',
          style: TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: AppColors.text,
          ),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final item in _decisions)
              _OptionPill(
                label: item.$2,
                selected: _decision == item.$1,
                danger: item.$1 == ReportValidationStatus.descartado,
                onTap: () => setState(() {
                  _decision = item.$1;
                  _observationError = null;
                }),
              ),
          ],
        ),
        const SizedBox(height: 14),
        SecurityTextField(
          label: _decision == ReportValidationStatus.descartado
              ? 'Observación de validación *'
              : 'Observación de validación (opcional)',
          hint: 'Anota detalles verificados por la directiva',
          controller: _observationController,
          errorText: _observationError,
          minLines: 2,
          maxLines: 4,
        ),
        const SizedBox(height: 18),
        SecurityPrimaryButton(
          label: 'Confirmar revisión',
          icon: Icons.check_circle_outline_rounded,
          onPressed: () => _submit(),
        ),
        const SizedBox(height: 10),
        OutlinedActionButton(
          label: 'Derivar a institución',
          onPressed: () => _submit(openDerive: true),
        ),
        const SizedBox(height: 10),
        OutlinedActionButton(
          label: 'Cancelar',
          primary: false,
          onPressed: () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

Future<DeriveReportResult?> showDeriveReportModal({
  required BuildContext context,
  required PendingReport report,
}) {
  return showSecurityModalSheet<DeriveReportResult>(
    context: context,
    title: 'Derivar reporte',
    subtitle: '${report.id} · ${report.title}',
    builder: (_) => _DeriveReportBody(report: report),
  );
}

class _DeriveReportBody extends StatefulWidget {
  final PendingReport report;

  const _DeriveReportBody({required this.report});

  @override
  State<_DeriveReportBody> createState() => _DeriveReportBodyState();
}

class _DeriveReportBodyState extends State<_DeriveReportBody> {
  String _institution = SecurityMockData.derivationInstitutions.first;
  late String _priority;
  final _reasonController = TextEditingController();
  String? _reasonError;

  @override
  void initState() {
    super.initState();
    _priority = SecurityMockData.reportPriorities.contains(widget.report.priority)
        ? widget.report.priority
        : 'Media';
  }

  @override
  void dispose() {
    _reasonController.dispose();
    super.dispose();
  }

  void _submit() {
    final reason = _reasonController.text.trim();
    if (reason.isEmpty) {
      setState(() => _reasonError = 'Explica el motivo de la derivación.');
      return;
    }
    Navigator.of(context).pop(
      DeriveReportResult(
        institution: _institution,
        priority: _priority,
        reason: reason,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SecuritySelectField<String>(
          label: 'Institución receptora *',
          value: _institution,
          options: SecurityMockData.derivationInstitutions,
          labelBuilder: (item) => item,
          onChanged: (value) {
            if (value != null) setState(() => _institution = value);
          },
        ),
        const SizedBox(height: 14),
        SecuritySelectField<String>(
          label: 'Prioridad',
          value: _priority,
          options: SecurityMockData.reportPriorities,
          labelBuilder: (item) => item,
          onChanged: (value) {
            if (value != null) setState(() => _priority = value);
          },
        ),
        const SizedBox(height: 14),
        SecurityTextField(
          label: 'Motivo de la derivación *',
          hint: 'Ejemplo: requiere inspección técnica o patrullaje en el sector.',
          controller: _reasonController,
          errorText: _reasonError,
          minLines: 3,
          maxLines: 5,
        ),
        const SizedBox(height: 12),
        const SecurityNoticeBanner(
          tone: SecurityBannerTone.info,
          title: 'Información protegida',
          message:
              'Se enviará código, categoría, sector, descripción y motivo. No se comparte identidad ni teléfono del morador.',
        ),
        const SizedBox(height: 18),
        SecurityPrimaryButton(
          label: 'Confirmar y derivar',
          icon: Icons.call_split_rounded,
          onPressed: _submit,
        ),
        const SizedBox(height: 10),
        OutlinedActionButton(
          label: 'Cancelar',
          primary: false,
          onPressed: () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

class _OptionPill extends StatelessWidget {
  final String label;
  final bool selected;
  final bool danger;
  final VoidCallback onTap;

  const _OptionPill({
    required this.label,
    required this.selected,
    this.danger = false,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final activeColor = danger ? AppColors.danger : AppColors.primary;
    final activeSoft = danger ? AppColors.dangerSoft : AppColors.primarySoft;
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
        decoration: BoxDecoration(
          color: selected ? activeSoft : AppColors.white,
          borderRadius: BorderRadius.circular(10),
          border: Border.all(
            color: selected ? activeColor : AppColors.border,
            width: selected ? 1.5 : 1,
          ),
        ),
        child: Text(
          label,
          textAlign: TextAlign.center,
          style: TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 12,
            fontWeight: selected ? FontWeight.w600 : FontWeight.w500,
            color: selected ? activeColor : AppColors.text,
          ),
        ),
      ),
    );
  }
}
