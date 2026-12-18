import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/cuidado_apoyo_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import 'cuidado_apoyo_widgets.dart';

enum _LoadState { loading, error, ready }

const List<String> _expiryOptions = [
  '15 dic 2026',
  '31 dic 2026',
  '31 ene 2027',
];

const List<String> _grantedAtOptions = [
  '27 nov 2026 · 09:30',
  '27 nov 2026 · 14:00',
  '28 nov 2026 · 10:00',
];

/// ADM-CUID 55 · Registro reservado de apoyo con modales
/// "Registrar solicitud de apoyo" y "Revisar permiso de apoyo".
class SupportRecordsScreen extends StatefulWidget {
  const SupportRecordsScreen({super.key});

  @override
  State<SupportRecordsScreen> createState() => _SupportRecordsScreenState();
}

class _SupportRecordsScreenState extends State<SupportRecordsScreen> {
  final _search = TextEditingController();
  final _searchFocus = FocusNode();
  SupportFilter _filter = const SupportFilter();
  _LoadState _state = _LoadState.loading;
  List<SupportRecord> _records = const [];
  int _request = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_records.isEmpty && _state == _LoadState.loading) _load();
  }

  @override
  void dispose() {
    _search.dispose();
    _searchFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final request = ++_request;
    final repo = AppScope.of(context).cuidadoApoyo;
    setState(() => _state = _LoadState.loading);
    try {
      final list = await repo.listSupportRecords(_filter);
      if (!mounted || request != _request) return;
      setState(() {
        _records = list;
        _state = _LoadState.ready;
      });
    } on NetworkException {
      if (!mounted || request != _request) return;
      setState(() => _state = _LoadState.error);
    }
  }

  void _apply(SupportFilter next) {
    _filter = next;
    _load();
  }

  void _clear() {
    _search.clear();
    _apply(const SupportFilter());
  }

  Future<void> _openRegisterModal() async {
    final created = await showBsFormSheet<SupportRecord>(
      context,
      title: 'Registrar solicitud de apoyo',
      builder: (_) => const _RegisterSupportSheet(),
    );
    if (created != null && mounted) {
      showCuidadoSnack(
        context,
        created.canOpenNetwork
            ? 'Registro ${created.code} guardado con permiso válido.'
            : 'Registro ${created.code} guardado como pendiente.',
      );
      _load();
    }
  }

  Future<void> _openReviewPermissionModal(SupportRecord record) async {
    final updated = await showBsFormSheet<SupportRecord>(
      context,
      title: 'Revisar permiso de apoyo',
      builder: (_) => _ReviewPermissionSheet(record: record),
    );
    if (updated != null && mounted) {
      showCuidadoSnack(context, 'Permiso confirmado para ${updated.code}.');
      _load();
    }
  }

  Future<void> _openNetwork(SupportRecord record) async {
    final changed = await AppNavigator.toSupportNetwork(context, record.code);
    if (changed == true && mounted) _load();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const BsTopBar(title: 'Registro reservado de apoyo'),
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
                    const BsPageHeading(
                      title: 'Registro reservado de apoyo',
                      subtitle:
                          'Solo casos asignados con permiso de la persona.',
                    ),
                    const SizedBox(height: 16),
                    BsTextField(
                      key: const Key('support-search'),
                      label: 'Buscar registro',
                      hint: 'Buscar por código',
                      controller: _search,
                      focusNode: _searchFocus,
                      textInputAction: TextInputAction.search,
                      onSubmitted: (q) => _apply(_filter.copyWith(query: q)),
                      action: BsFieldAction(
                        label: 'Buscar',
                        onPressed: () =>
                            _apply(_filter.copyWith(query: _search.text)),
                      ),
                    ),
                    const SizedBox(height: 12),
                    BsSelect<SupportPermissionStatus?>(
                      key: const Key('support-permission-filter'),
                      label: 'Permiso',
                      value: _filter.permission,
                      options: const [null, ...SupportPermissionStatus.values],
                      optionLabel: (s) => s?.label ?? 'Todos',
                      onChanged: (v) =>
                          _apply(_filter.copyWith(permission: () => v)),
                    ),
                    const SizedBox(height: 16),
                    BsButton(
                      label: 'Registrar solicitud',
                      onPressed: _openRegisterModal,
                    ),
                    const SizedBox(height: 20),
                    Semantics(
                      header: true,
                      child: const Text(
                        'Registros asignados',
                        style: AppTextStyles.section,
                      ),
                    ),
                    const SizedBox(height: 12),
                    ..._body(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _body() {
    switch (_state) {
      case _LoadState.loading:
        return const [
          BsStateView.loading(
            title: 'Cargando registros',
            message: 'Verificando permisos de acceso asignados.',
          ),
        ];
      case _LoadState.error:
        return [
          BsStateView.error(
            title: 'No pudimos cargar los registros',
            message: 'Revisa tu conexión e inténtalo de nuevo. No se actualizó ningún registro.',
            onPrimary: _load,
            secondaryLabel: 'Volver',
            onSecondary: () => Navigator.of(context).maybePop(),
          ),
        ];
      case _LoadState.ready:
        if (_records.isEmpty) {
          return [
            BsStateView.empty(
              title: 'No hay registros con estos filtros',
              message: 'Cambia el filtro de permiso o limpia la búsqueda para ver tus casos asignados.',
              primaryLabel: 'Limpiar filtros',
              onPrimary: _clear,
              secondaryLabel: 'Cambiar búsqueda',
              onSecondary: () => _searchFocus.requestFocus(),
            ),
          ];
        }
        return [
          for (final r in _records) ...[
            _SupportCard(
              record: r,
              onAction: r.canOpenNetwork
                  ? () => _openNetwork(r)
                  : () => _openReviewPermissionModal(r),
            ),
            const SizedBox(height: 12),
          ],
          const SizedBox(height: 4),
          const BsNoteCard(
            title: 'Información reservada',
            message:
                'Sin un permiso válido, el registro queda pendiente y no se comparte. '
                'No anotes diagnósticos ni datos innecesarios.',
          ),
        ];
    }
  }
}

class _SupportCard extends StatelessWidget {
  final SupportRecord record;
  final VoidCallback onAction;

  const _SupportCard({required this.record, required this.onAction});

  @override
  Widget build(BuildContext context) {
    // Privacidad: nunca mostrar nombre ni detalles sensibles en el listado.
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  record.code,
                  style: AppTextStyles.strong.copyWith(fontSize: 16),
                ),
              ),
              BsStatusChip(
                label: record.status.label,
                tone: supportStatusTone(record.status),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(record.statusMeta, style: AppTextStyles.secondary),
          const SizedBox(height: 12),
          BsButton.outline(
            label: record.canOpenNetwork
                ? 'Ver red de apoyo'
                : 'Revisar permiso',
            onPressed: onAction,
          ),
        ],
      ),
    );
  }
}

class _RegisterSupportSheet extends StatefulWidget {
  const _RegisterSupportSheet();

  @override
  State<_RegisterSupportSheet> createState() => _RegisterSupportSheetState();
}

class _RegisterSupportSheetState extends State<_RegisterSupportSheet> {
  final _personName = TextEditingController();
  final _supportNeeded = TextEditingController();
  final _preferredContact = TextEditingController();
  final _meetingPlace = TextEditingController();
  final _proof = TextEditingController();
  final _grantedBy = TextEditingController();

  final _nameFocus = FocusNode();
  final _needFocus = FocusNode();
  final _contactFocus = FocusNode();

  bool _permissionGranted = false;
  String? _expiresAt;
  String? _grantedAt;

  String? _nameError;
  String? _needError;
  String? _contactError;
  String? _permissionError;
  String? _proofError;
  String? _grantedByError;
  String? _expiresError;
  String? _grantedAtError;

  bool _saving = false;
  bool _networkError = false;

  @override
  void dispose() {
    _personName.dispose();
    _supportNeeded.dispose();
    _preferredContact.dispose();
    _meetingPlace.dispose();
    _proof.dispose();
    _grantedBy.dispose();
    _nameFocus.dispose();
    _needFocus.dispose();
    _contactFocus.dispose();
    super.dispose();
  }

  Future<void> _submit({required bool activateNow}) async {
    final nameErr = Validators.requiredText(
      _personName.text,
      'Ingresa nombres y apellidos.',
    );
    final needErr = Validators.requiredText(
      _supportNeeded.text,
      'Describe solo la ayuda que necesita.',
    );
    final contactErr = Validators.requiredText(
      _preferredContact.text,
      'Elige un medio de contacto seguro.',
    );

    String? permErr;
    String? proofErr;
    String? byErr;
    String? expErr;
    String? atErr;

    if (activateNow) {
      if (!_permissionGranted) {
        permErr = 'Marca el permiso para guardar y compartir los datos.';
      }
      proofErr = Validators.requiredText(
        _proof.text,
        'Indica el comprobante del permiso.',
      );
      byErr = Validators.requiredText(
        _grantedBy.text,
        'Indica quién dio el permiso.',
      );
      if (_expiresAt == null) {
        expErr = 'Selecciona la fecha de vencimiento.';
      }
      if (_grantedAt == null) {
        atErr = 'Indica cuándo dio el permiso.';
      }
    }

    setState(() {
      _nameError = nameErr;
      _needError = needErr;
      _contactError = contactErr;
      _permissionError = permErr;
      _proofError = proofErr;
      _grantedByError = byErr;
      _expiresError = expErr;
      _grantedAtError = atErr;
    });

    if (nameErr != null) return _nameFocus.requestFocus();
    if (needErr != null) return _needFocus.requestFocus();
    if (contactErr != null) return _contactFocus.requestFocus();
    if (permErr != null ||
        proofErr != null ||
        byErr != null ||
        expErr != null ||
        atErr != null) {
      return;
    }

    setState(() {
      _saving = true;
      _networkError = false;
    });
    try {
      final created = await AppScope.of(context).cuidadoApoyo
          .registerSupportRequest(
            personName: _personName.text,
            supportNeeded: _supportNeeded.text,
            preferredContact: _preferredContact.text,
            meetingPlace: _meetingPlace.text,
            permissionGranted: _permissionGranted,
            permissionProof: _proof.text,
            permissionGrantedBy: _grantedBy.text,
            permissionExpiresAt: _expiresAt ?? '',
            permissionGrantedAt: _grantedAt ?? '',
            activateNow: activateNow,
          );
      if (mounted) Navigator.of(context).pop(created);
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
            message: 'Lo que escribiste se conserva. Intenta de nuevo.',
          ),
          const SizedBox(height: 12),
        ],
        BsTextField(
          key: const Key('support-person-name'),
          label: 'Nombre de la persona',
          required: true,
          controller: _personName,
          focusNode: _nameFocus,
          error: _nameError,
          enabled: !_saving,
          hint: 'Ingresa nombres y apellidos',
        ),
        const SizedBox(height: 12),
        BsTextField(
          key: const Key('support-needed'),
          label: '¿Qué apoyo necesita?',
          required: true,
          controller: _supportNeeded,
          focusNode: _needFocus,
          error: _needError,
          enabled: !_saving,
          hint: 'Describe solo la ayuda que necesita',
          minLines: 2,
          maxLines: 4,
        ),
        const SizedBox(height: 12),
        BsTextField(
          key: const Key('support-contact'),
          label: 'Cómo prefiere que la contacten',
          required: true,
          controller: _preferredContact,
          focusNode: _contactFocus,
          error: _contactError,
          enabled: !_saving,
          hint: 'Elige un medio de contacto seguro',
        ),
        const SizedBox(height: 12),
        BsTextField(
          key: const Key('support-place'),
          label: 'Lugar de encuentro (opcional)',
          controller: _meetingPlace,
          enabled: !_saving,
          hint: 'Solo si hace falta para brindar el apoyo',
          minLines: 2,
          maxLines: 3,
        ),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: AppColors.primarySoft,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Permiso para guardar los datos *',
                style: AppTextStyles.label,
              ),
              const SizedBox(height: 4),
              BsCheckbox(
                value: _permissionGranted,
                label: 'La persona o su representante permite al equipo asignado usar estos datos para ayudarle. Puede retirar el permiso cuando quiera.',
                error: _permissionError,
                onChanged: _saving
                    ? null
                    : (v) => setState(() {
                        _permissionGranted = v;
                        _permissionError = null;
                      }),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        BsTextField(
          key: const Key('support-proof'),
          label: 'Comprobante del permiso',
          required: true,
          controller: _proof,
          error: _proofError,
          enabled: !_saving,
          hint: 'Elige cómo se dio o adjunta comprobante',
        ),
        const SizedBox(height: 12),
        BsTextField(
          key: const Key('support-granted-by'),
          label: 'Quién dio el permiso',
          required: true,
          controller: _grantedBy,
          error: _grantedByError,
          enabled: !_saving,
          hint: 'Persona o representante',
        ),
        const SizedBox(height: 12),
        BsSelect<String>(
          key: const Key('support-expires-at'),
          label: '¿Hasta cuándo vale el permiso?',
          required: true,
          hint: 'Selecciona fecha de vencimiento',
          value: _expiresAt,
          options: _expiryOptions,
          optionLabel: (d) => d,
          error: _expiresError,
          onChanged: _saving
              ? null
              : (v) => setState(() {
                  _expiresAt = v;
                  _expiresError = null;
                }),
        ),
        const SizedBox(height: 12),
        BsSelect<String>(
          key: const Key('support-granted-at'),
          label: 'Cuándo dio el permiso',
          required: true,
          hint: 'Indica fecha y hora',
          value: _grantedAt,
          options: _grantedAtOptions,
          optionLabel: (d) => d,
          error: _grantedAtError,
          onChanged: _saving
              ? null
              : (v) => setState(() {
                  _grantedAt = v;
                  _grantedAtError = null;
                }),
        ),
        const SizedBox(height: 12),
        const BsAlert(
          tone: BsTone.warning,
          title: 'Si falta el permiso',
          message: 'El registro queda pendiente y no se comparte. No anotes diagnósticos ni datos que no hagan falta.',
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Revisar y confirmar',
          loading: _saving,
          onPressed: () => _submit(activateNow: true),
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Guardar pendiente',
          onPressed: _saving ? null : () => _submit(activateNow: false),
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

class _ReviewPermissionSheet extends StatefulWidget {
  final SupportRecord record;

  const _ReviewPermissionSheet({required this.record});

  @override
  State<_ReviewPermissionSheet> createState() => _ReviewPermissionSheetState();
}

class _ReviewPermissionSheetState extends State<_ReviewPermissionSheet> {
  late final _proof = TextEditingController(
    text: widget.record.permissionProof,
  );
  late final _grantedBy = TextEditingController(
    text: widget.record.permissionGrantedBy,
  );
  String? _expiresAt;
  String? _grantedAt;
  bool _showDetailsForm = false;
  bool _confirmed = false;
  String? _confirmError;
  bool _saving = false;
  bool _networkError = false;

  @override
  void initState() {
    super.initState();
    _expiresAt = _expiryOptions.contains(widget.record.permissionExpiresAt)
        ? widget.record.permissionExpiresAt
        : null;
    _grantedAt = _grantedAtOptions.contains(widget.record.permissionGrantedAt)
        ? widget.record.permissionGrantedAt
        : null;
  }

  @override
  void dispose() {
    _proof.dispose();
    _grantedBy.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_confirmed) {
      setState(() {
        _confirmError = 'Confirma que el permiso está vigente y documentado.';
      });
      return;
    }
    setState(() {
      _saving = true;
      _networkError = false;
      _confirmError = null;
    });
    try {
      final updated = await AppScope.of(context).cuidadoApoyo
          .confirmSupportPermission(
            widget.record.code,
            permissionProof: _proof.text.trim().isEmpty
                ? null
                : _proof.text.trim(),
            permissionGrantedBy: _grantedBy.text.trim().isEmpty
                ? null
                : _grantedBy.text.trim(),
            permissionExpiresAt: _expiresAt,
            permissionGrantedAt: _grantedAt,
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
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (_networkError) ...[
          const BsAlert(
            tone: BsTone.warning,
            title: 'No pudimos conectar',
            message: 'No se activó el permiso. Intenta de nuevo.',
          ),
          const SizedBox(height: 12),
        ],
        BsAlert(
          tone: BsTone.warning,
          title: '${widget.record.code} · Pendiente',
          message: 'Verifica quién dio el permiso, fecha, vigencia y comprobante antes de activar o compartir el registro.',
        ),
        const SizedBox(height: 12),
        BsButton.outline(
          label: 'Completar datos y comprobante',
          icon: Icons.edit_outlined,
          onPressed: _saving
              ? null
              : () => setState(() => _showDetailsForm = !_showDetailsForm),
        ),
        if (_showDetailsForm) ...[
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('review-perm-proof'),
            label: 'Comprobante del permiso',
            controller: _proof,
            enabled: !_saving,
            hint: 'Acta firmada en visita',
          ),
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('review-perm-by'),
            label: 'Quién dio el permiso',
            controller: _grantedBy,
            enabled: !_saving,
            hint: 'Persona o representante',
          ),
          const SizedBox(height: 12),
          BsSelect<String>(
            label: 'Vigencia',
            hint: 'Selecciona fecha',
            value: _expiresAt,
            options: _expiryOptions,
            optionLabel: (d) => d,
            onChanged: _saving ? null : (v) => setState(() => _expiresAt = v),
          ),
          const SizedBox(height: 12),
          BsSelect<String>(
            label: 'Fecha de autorización',
            hint: 'Indica fecha y hora',
            value: _grantedAt,
            options: _grantedAtOptions,
            optionLabel: (d) => d,
            onChanged: _saving ? null : (v) => setState(() => _grantedAt = v),
          ),
        ],
        const SizedBox(height: 8),
        BsCheckbox(
          value: _confirmed,
          label: 'Confirmo que el permiso está vigente y documentado.',
          error: _confirmError,
          onChanged: _saving
              ? null
              : (v) => setState(() {
                  _confirmed = v;
                  _confirmError = null;
                }),
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Confirmar permiso',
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
