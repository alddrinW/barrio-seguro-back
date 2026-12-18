import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../data/repositories/cuidado_apoyo_repository.dart';
import '../../models/cuidado_apoyo_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import 'cuidado_apoyo_widgets.dart';

const List<String> _candidateSupportPeople = [
  'Contacto de confianza B',
  'Elena Mora · Voluntaria',
  'Marco Silva · Vecino verificado',
];

/// ADM-CUID 56 · Red de apoyo autorizada con modales
/// "Añadir contacto autorizado" y "Retirar permiso".
class SupportNetworkScreen extends StatefulWidget {
  final String code;

  const SupportNetworkScreen({super.key, required this.code});

  @override
  State<SupportNetworkScreen> createState() => _SupportNetworkScreenState();
}

class _SupportNetworkScreenState extends State<SupportNetworkScreen> {
  SupportRecord? _record;
  bool _loading = true;
  bool _loadError = false;
  bool _changed = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_loading && _record == null && !_loadError) _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _loadError = false;
    });
    try {
      final r = await AppScope.of(context).cuidadoApoyo
          .supportDetail(widget.code);
      if (!mounted) return;
      setState(() {
        _record = r;
        _loading = false;
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _loadError = true;
      });
    }
  }

  Future<void> _openAddMember() async {
    final record = _record;
    if (record == null) return;
    final updated = await showBsFormSheet<SupportRecord>(
      context,
      title: 'Añadir contacto autorizado',
      builder: (_) => _AddMemberSheet(record: record),
    );
    if (updated != null && mounted) {
      _changed = true;
      setState(() => _record = updated);
      showCuidadoSnack(context, 'Autorización agregada a ${updated.code}.');
    }
  }

  Future<void> _openWithdrawMember(AuthorizedSupportMember member) async {
    final record = _record;
    if (record == null) return;
    final updated = await showBsFormSheet<SupportRecord>(
      context,
      title: 'Retirar permiso',
      builder: (_) => _WithdrawMemberSheet(record: record, member: member),
    );
    if (updated != null && mounted) {
      _changed = true;
      setState(() => _record = updated);
      showCuidadoSnack(context, 'Permiso retirado a ${member.name}.');
    }
  }

  @override
  Widget build(BuildContext context) {
    final r = _record;
    final subtitle = r == null
        ? widget.code
        : '${r.code} · ${r.status.label} · Solo equipo asignado';

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) Navigator.of(context).pop(_changed);
      },
      child: Scaffold(
        backgroundColor: AppColors.background,
        body: SafeArea(
          child: Column(
            children: [
              BsTopBar(
                title: 'Red de apoyo autorizada',
                onBack: () => Navigator.of(context).pop(_changed),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      const Align(
                        alignment: Alignment.centerLeft,
                        child: BsStatusChip(
                          label: 'Equipo de apoyo · Acceso reservado',
                          tone: BsTone.info,
                        ),
                      ),
                      const SizedBox(height: 10),
                      BsPageHeading(
                        title: 'Red de apoyo autorizada',
                        subtitle: subtitle,
                      ),
                      const SizedBox(height: 16),
                      if (_loading)
                        const BsStateView.loading(
                          title: 'Cargando red de apoyo',
                          message:
                              'Verificando integrantes con acceso autorizado.',
                        )
                      else if (_loadError)
                        BsStateView.error(
                          title: 'No pudimos cargar la red de apoyo',
                          message: 'Revisa tu conexión e inténtalo de nuevo.',
                          onPrimary: _load,
                        )
                      else
                        ..._body(r!),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  List<Widget> _body(SupportRecord r) {
    if (!r.canOpenNetwork) {
      return [
        const BsAlert(
          tone: BsTone.warning,
          title: 'Permiso no vigente',
          message: 'Sin un permiso general válido, ningún integrante puede abrir el registro ni gestionar la red.',
        ),
        const SizedBox(height: 16),
        BsButton.outline(
          label: 'Volver a registros',
          onPressed: () => Navigator.of(context).pop(_changed),
        ),
      ];
    }

    return [
      BsButton(label: 'Añadir contacto', onPressed: _openAddMember),
      const SizedBox(height: 20),
      Semantics(
        header: true,
        child: const Text('Personas autorizadas', style: AppTextStyles.section),
      ),
      const SizedBox(height: 12),
      if (r.members.isEmpty)
        const BsStateView.empty(
          title: 'Sin personas autorizadas',
          message: 'Añade un contacto autorizado para coordinar este apoyo.',
        )
      else
        for (final m in r.members) ...[
          _MemberCard(member: m, onWithdraw: () => _openWithdrawMember(m)),
          const SizedBox(height: 12),
        ],
      const SizedBox(height: 4),
      const BsNoteCard(
        title: 'Retirar un permiso',
        message:
            'La persona pierde acceso al confirmar. Los demás permisos no cambian. '
            'Si se retira el permiso general, ningún integrante puede abrir el registro.',
      ),
      const SizedBox(height: 16),
      CuidadoSectionCard(
        title: 'Cambios en los permisos',
        children: [
          for (var i = 0; i < r.permissionLog.length; i++) ...[
            if (i > 0) const SizedBox(height: 10),
            Text(r.permissionLog[i].when, style: AppTextStyles.strong),
            const SizedBox(height: 2),
            Text(r.permissionLog[i].detail, style: AppTextStyles.secondary),
          ],
        ],
      ),
      const SizedBox(height: 16),
      BsButton.outline(
        label: 'Volver a registros',
        onPressed: () => Navigator.of(context).pop(_changed),
      ),
    ];
  }
}

class _MemberCard extends StatelessWidget {
  final AuthorizedSupportMember member;
  final VoidCallback onWithdraw;

  const _MemberCard({required this.member, required this.onWithdraw});

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(member.name, style: AppTextStyles.strong.copyWith(fontSize: 16)),
          const SizedBox(height: 4),
          Text(member.scope.label, style: AppTextStyles.secondary),
          const SizedBox(height: 2),
          Text(
            member.active ? 'Permiso vigente' : 'Permiso retirado',
            style: AppTextStyles.helper,
          ),
          const SizedBox(height: 12),
          BsButton.outline(label: 'Retirar permiso', onPressed: onWithdraw),
        ],
      ),
    );
  }
}

class _AddMemberSheet extends StatefulWidget {
  final SupportRecord record;

  const _AddMemberSheet({required this.record});

  @override
  State<_AddMemberSheet> createState() => _AddMemberSheetState();
}

class _AddMemberSheetState extends State<_AddMemberSheet> {
  String? _person;
  SupportScope _scope = SupportScope.soloCoordinacion;
  String? _accessUntil;
  bool _approved = false;

  String? _personError;
  String? _dateError;
  String? _approvedError;
  String? _submitError;
  bool _saving = false;

  List<String> get _availablePeople {
    final existing = widget.record.members.map((m) => m.name).toSet();
    final filtered = _candidateSupportPeople
        .where((p) => !existing.contains(p))
        .toList();
    return filtered.isEmpty ? _candidateSupportPeople : filtered;
  }

  List<String> get _dateOptions {
    final set = <String>{
      '30 nov 2026',
      '15 dic 2026',
      if (widget.record.permissionExpiresAt.isNotEmpty)
        widget.record.permissionExpiresAt,
    };
    return set.toList();
  }

  Future<void> _submit() async {
    setState(() {
      _personError = _person == null ? 'Selecciona una persona.' : null;
      _dateError = _accessUntil == null
          ? 'Elige fecha dentro del permiso.'
          : null;
      _approvedError = _approved ? null : 'Confirma que la persona atendida aprueba este contacto y su alcance.';
      _submitError = null;
    });
    if (_personError != null || _dateError != null || _approvedError != null) {
      return;
    }

    setState(() => _saving = true);
    try {
      final updated = await AppScope.of(context).cuidadoApoyo
          .addAuthorizedMember(
            widget.record.code,
            name: _person!,
            scope: _scope,
            accessUntil: _accessUntil!,
          );
      if (mounted) Navigator.of(context).pop(updated);
    } on ExpiredPermissionException catch (e) {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _submitError = e.message;
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _submitError = 'No pudimos conectar. No se agregó el contacto.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (_submitError != null) ...[
          BsAlert(
            tone: BsTone.error,
            title: 'No se pudo autorizar',
            message: _submitError,
          ),
          const SizedBox(height: 12),
        ],
        BsSelect<String>(
          key: const Key('member-person-select'),
          label: 'Persona de apoyo',
          required: true,
          hint: 'Seleccionar persona',
          value: _person,
          options: _availablePeople,
          optionLabel: (p) => p,
          error: _personError,
          onChanged: _saving
              ? null
              : (v) => setState(() {
                  _person = v;
                  _personError = null;
                }),
        ),
        const SizedBox(height: 12),
        BsSelect<SupportScope>(
          key: const Key('member-scope-select'),
          label: '¿Qué puede ver o hacer?',
          required: true,
          value: _scope,
          options: SupportScope.values,
          optionLabel: (s) => s.label,
          onChanged: _saving
              ? null
              : (v) => setState(() => _scope = v ?? _scope),
        ),
        const SizedBox(height: 12),
        BsSelect<String>(
          key: const Key('member-until-select'),
          label: '¿Hasta cuándo tendrá acceso?',
          required: true,
          hint: 'Elige fecha dentro del permiso',
          value: _accessUntil,
          options: _dateOptions,
          optionLabel: (d) => d,
          error: _dateError,
          onChanged: _saving
              ? null
              : (v) => setState(() {
                  _accessUntil = v;
                  _dateError = null;
                }),
        ),
        const SizedBox(height: 8),
        BsCheckbox(
          value: _approved,
          label: 'La persona atendida aprueba este contacto y su alcance.',
          error: _approvedError,
          onChanged: _saving
              ? null
              : (v) => setState(() {
                  _approved = v;
                  _approvedError = null;
                }),
        ),
        const SizedBox(height: 8),
        const Text(
          'Revisa la persona, el alcance y la fecha antes de confirmar. '
          'El permiso no puede exceder la vigencia general.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Confirmar autorización',
          icon: Icons.check_rounded,
          loading: _saving,
          onPressed: _submit,
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Cancelar',
          onPressed: _saving ? null : () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}

class _WithdrawMemberSheet extends StatefulWidget {
  final SupportRecord record;
  final AuthorizedSupportMember member;

  const _WithdrawMemberSheet({required this.record, required this.member});

  @override
  State<_WithdrawMemberSheet> createState() => _WithdrawMemberSheetState();
}

class _WithdrawMemberSheetState extends State<_WithdrawMemberSheet> {
  bool _saving = false;
  bool _networkError = false;

  Future<void> _confirm() async {
    setState(() {
      _saving = true;
      _networkError = false;
    });
    try {
      final updated = await AppScope.of(context).cuidadoApoyo
          .withdrawMemberPermission(widget.record.code, widget.member.id);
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
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (_networkError) ...[
          const BsAlert(
            tone: BsTone.warning,
            title: 'No pudimos conectar',
            message: 'No se retiró el permiso. Intenta de nuevo.',
          ),
          const SizedBox(height: 12),
        ],
        BsAlert(
          tone: BsTone.warning,
          title: widget.member.name,
          message: 'Perderá acceso al confirmar. Los permisos de otras personas no cambian.',
        ),
        const SizedBox(height: 12),
        const Text(
          'Se registra quién retiró el permiso y cuándo.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Retirar permiso',
          icon: Icons.lock_outline_rounded,
          variant: BsButtonVariant.danger,
          loading: _saving,
          onPressed: _confirm,
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Cancelar',
          onPressed: _saving ? null : () => Navigator.of(context).pop(),
        ),
      ],
    );
  }
}
