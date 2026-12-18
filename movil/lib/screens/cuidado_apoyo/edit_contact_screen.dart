import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/cuidado_apoyo_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import 'cuidado_apoyo_widgets.dart';

/// ADM-CUID 09 · Editar contacto (y crear nuevo contacto) con modales
/// "Publicar contacto" y "Ocultar contacto".
class EditContactScreen extends StatefulWidget {
  final String? code;

  const EditContactScreen({super.key, this.code});

  @override
  State<EditContactScreen> createState() => _EditContactScreenState();
}

class _EditContactScreenState extends State<EditContactScreen> {
  final _institution = TextEditingController();
  final _phone = TextEditingController();
  final _email = TextEditingController();
  final _schedule = TextEditingController();
  final _address = TextEditingController();
  final _source = TextEditingController();
  final _reviewedBy = TextEditingController();
  final _reviewDate = TextEditingController();

  final _institutionFocus = FocusNode();
  final _sourceFocus = FocusNode();

  ContactService _service = ContactService.comunitario;
  ContactAudience _audience = ContactAudience.soloDirectiva;
  ContactPriority _priority = ContactPriority.normal;
  ContactVisibilityStatus _status = ContactVisibilityStatus.borrador;

  bool _loading = true;
  bool _loadError = false;
  bool _saving = false;
  bool _networkError = false;
  String? _institutionError;
  String? _channelError;
  String? _verificationError;
  InstitutionalContact? _loaded;

  bool get _isNew => widget.code == null;

  @override
  void initState() {
    super.initState();
    for (final c in [
      _institution,
      _phone,
      _email,
      _source,
      _reviewedBy,
      _reviewDate,
    ]) {
      c.addListener(() => setState(() {}));
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_loading && _loaded == null && !_loadError) {
      if (_isNew) {
        _loading = false;
        _schedule.text =
            'Lunes a viernes · 08:00–17:00. Atención institucional.';
      } else {
        _load();
      }
    }
  }

  @override
  void dispose() {
    _institution.dispose();
    _phone.dispose();
    _email.dispose();
    _schedule.dispose();
    _address.dispose();
    _source.dispose();
    _reviewedBy.dispose();
    _reviewDate.dispose();
    _institutionFocus.dispose();
    _sourceFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _loadError = false;
    });
    try {
      final c = await AppScope.of(context).cuidadoApoyo
          .contactDetail(widget.code!);
      if (!mounted) return;
      _loaded = c;
      _institution.text = c.institution;
      _service = c.service;
      _audience = c.audience;
      _phone.text = c.phone;
      _email.text = c.email;
      _schedule.text = c.scheduleAndHelp;
      _address.text = c.address;
      _priority = c.priority;
      _status = c.status;
      _source.text = c.officialSource;
      _reviewedBy.text = c.reviewedBy;
      _reviewDate.text = c.reviewDate;
      setState(() => _loading = false);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _loadError = true;
      });
    }
  }

  InstitutionalContact _buildDraft() {
    return InstitutionalContact(
      code: _loaded?.code ?? '',
      institution: _institution.text.trim(),
      service: _service,
      audience: _audience,
      phone: _phone.text.trim(),
      email: _email.text.trim(),
      scheduleAndHelp: _schedule.text.trim(),
      address: _address.text.trim(),
      priority: _priority,
      status: _status,
      officialSource: _source.text.trim(),
      reviewedBy: _reviewedBy.text.trim(),
      reviewDate: _reviewDate.text.trim(),
    );
  }

  bool _validateBasic() {
    final instErr = Validators.requiredText(
      _institution.text,
      'Ingresa el nombre de la institución.',
    );
    final draft = _buildDraft();
    String? chErr;
    if (_phone.text.trim().isEmpty && _email.text.trim().isEmpty) {
      chErr = 'Ingresa al menos un teléfono o correo institucional.';
    }
    setState(() {
      _institutionError = instErr;
      _channelError = chErr;
      _verificationError = null;
    });
    if (instErr != null) {
      _institutionFocus.requestFocus();
      return false;
    }
    if (!draft.hasConfirmedChannel &&
        _phone.text.trim().isEmpty &&
        _email.text.trim().isEmpty) {
      return false;
    }
    return chErr == null;
  }

  Future<void> _saveDraft() async {
    if (!_validateBasic()) return;
    if (_status == ContactVisibilityStatus.oculto &&
        !_isNew &&
        _loaded?.status != ContactVisibilityStatus.oculto) {
      await _openHideModal();
      return;
    }
    setState(() {
      _saving = true;
      _networkError = false;
    });
    try {
      await AppScope.of(context).cuidadoApoyo
          .saveContact(_buildDraft(), publish: false);
      if (!mounted) return;
      showCuidadoSnack(context, 'Borrador guardado.');
      Navigator.of(context).pop(true);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _networkError = true;
      });
    }
  }

  Future<void> _openPublishModal() async {
    if (!_validateBasic()) return;
    final draft = _buildDraft();
    if (!draft.canPublish) {
      setState(() {
        _verificationError = 'Completa fuente oficial, responsable, fecha y un canal confirmado.';
      });
      _sourceFocus.requestFocus();
      return;
    }
    final published = await showBsFormSheet<bool>(
      context,
      title: 'Publicar contacto',
      builder: (_) => _PublishContactSheet(contact: draft),
    );
    if (published == true && mounted) {
      showCuidadoSnack(context, 'Contacto publicado.');
      Navigator.of(context).pop(true);
    }
  }

  Future<void> _openHideModal() async {
    if (_loaded == null) return;
    final hidden = await showBsFormSheet<bool>(
      context,
      title: 'Ocultar contacto',
      builder: (_) => _HideContactSheet(code: _loaded!.code),
    );
    if (hidden == true && mounted) {
      showCuidadoSnack(context, 'Contacto ocultado de la vista pública.');
      Navigator.of(context).pop(true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final draft = _buildDraft();
    final canPublish = draft.canPublish;
    final subtitle = _isNew
        ? 'Nuevo canal institucional'
        : _loaded == null
        ? widget.code
        : '${_loaded!.code} · ${_loaded!.institution}';

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            BsTopBar(title: _isNew ? 'Nuevo contacto' : 'Editar contacto'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Align(
                      alignment: Alignment.centerLeft,
                      child: BsStatusChip(
                        label: 'Directiva · Jipiro',
                        tone: BsTone.info,
                      ),
                    ),
                    const SizedBox(height: 10),
                    BsPageHeading(
                      title: _isNew ? 'Nuevo contacto' : 'Editar contacto',
                      subtitle: subtitle,
                    ),
                    const SizedBox(height: 16),
                    if (_loading)
                      const BsStateView.loading(
                        title: 'Cargando contacto',
                        message: 'Estamos obteniendo los datos del canal.',
                      )
                    else if (_loadError)
                      BsStateView.error(
                        title: 'No pudimos cargar el contacto',
                        message: 'Revisa tu conexión e inténtalo de nuevo.',
                        onPrimary: _load,
                      )
                    else
                      ..._formBody(canPublish),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _formBody(bool canPublish) {
    return [
      if (_networkError) ...[
        const BsAlert(
          tone: BsTone.warning,
          title: 'No pudimos conectar',
          message:
              'Los cambios escritos se conservan. Intenta guardar de nuevo.',
        ),
        const SizedBox(height: 16),
      ],
      CuidadoSectionCard(
        title: 'Datos del contacto',
        children: [
          BsTextField(
            key: const Key('contact-institution'),
            label: 'Institución',
            required: true,
            controller: _institution,
            focusNode: _institutionFocus,
            error: _institutionError,
            enabled: !_saving,
            hint: 'Nombre de la institución',
          ),
          const SizedBox(height: 12),
          BsSelect<ContactService>(
            key: const Key('contact-service'),
            label: 'Servicio',
            required: true,
            value: _service,
            options: ContactService.values,
            optionLabel: (s) => s.label,
            onChanged: _saving
                ? null
                : (v) => setState(() => _service = v ?? _service),
          ),
          const SizedBox(height: 12),
          BsSelect<ContactAudience>(
            key: const Key('contact-audience'),
            label: 'Quién podrá verlo',
            required: true,
            value: _audience,
            options: ContactAudience.values,
            optionLabel: (a) => a.label,
            onChanged: _saving
                ? null
                : (v) => setState(() => _audience = v ?? _audience),
          ),
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('contact-phone'),
            label: 'Teléfono institucional',
            controller: _phone,
            enabled: !_saving,
            hint: 'Por confirmar',
            error: _channelError,
          ),
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('contact-email'),
            label: 'Correo institucional',
            controller: _email,
            enabled: !_saving,
            keyboardType: TextInputType.emailAddress,
            hint: 'contacto@institucion.gob.ec',
          ),
        ],
      ),
      const SizedBox(height: 16),
      CuidadoSectionCard(
        title: 'Horario y tipo de ayuda',
        children: [
          BsTextField(
            key: const Key('contact-schedule'),
            label: 'Detalle de atención',
            controller: _schedule,
            enabled: !_saving,
            minLines: 2,
            maxLines: 4,
            hint: 'Lunes a viernes · 08:00–17:00.',
          ),
        ],
      ),
      const SizedBox(height: 16),
      CuidadoSectionCard(
        title: 'Ubicación y visibilidad',
        children: [
          BsTextField(
            key: const Key('contact-address'),
            label: 'Dirección institucional',
            controller: _address,
            enabled: !_saving,
            hint: 'Sector o dirección oficial',
          ),
          const SizedBox(height: 12),
          BsSelect<ContactPriority>(
            key: const Key('contact-priority'),
            label: 'Prioridad',
            value: _priority,
            options: ContactPriority.values,
            optionLabel: (p) => p.label,
            onChanged: _saving
                ? null
                : (v) => setState(() => _priority = v ?? _priority),
          ),
          const SizedBox(height: 12),
          BsSelect<ContactVisibilityStatus>(
            key: const Key('contact-status'),
            label: 'Estado',
            value: _status,
            options: ContactVisibilityStatus.values,
            optionLabel: (s) => s.label,
            onChanged: _saving
                ? null
                : (v) => setState(() => _status = v ?? _status),
          ),
          if (!_isNew && _loaded?.status != ContactVisibilityStatus.oculto) ...[
            const SizedBox(height: 12),
            BsButton.outline(
              label: 'Ocultar contacto',
              onPressed: _saving ? null : _openHideModal,
            ),
          ],
        ],
      ),
      const SizedBox(height: 12),
      const Text(
        'Ocultar retira el contacto de la vista pública sin borrar el historial.',
        style: AppTextStyles.secondary,
      ),
      if (!canPublish) ...[
        const SizedBox(height: 16),
        const BsNoteCard(
          title: 'Aún no se puede publicar',
          message: 'Completa la revisión y confirma al menos un canal oficial.',
        ),
      ],
      const SizedBox(height: 16),
      CuidadoSectionCard(
        title: 'Verificación oficial',
        children: [
          BsTextField(
            key: const Key('contact-source'),
            label: 'Fuente oficial',
            required: true,
            controller: _source,
            focusNode: _sourceFocus,
            enabled: !_saving,
            error: _verificationError,
            hint: 'Añadir enlace o documento oficial',
          ),
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('contact-reviewer'),
            label: 'Quién revisó',
            required: true,
            controller: _reviewedBy,
            enabled: !_saving,
            hint: 'Pendiente de revisión',
          ),
          const SizedBox(height: 12),
          BsTextField(
            key: const Key('contact-review-date'),
            label: 'Fecha de revisión',
            required: true,
            controller: _reviewDate,
            enabled: !_saving,
            hint: 'Selecciona fecha',
          ),
        ],
      ),
      const SizedBox(height: 16),
      BsNoteCard(
        title: canPublish ? 'Listo para publicar' : 'Confirmación pendiente',
        message: canPublish
            ? 'El canal cuenta con verificación oficial y está listo para publicarse.'
            : 'Confirma que el canal es oficial antes de publicar. Si falta algún dato, guarda un borrador.',
      ),
      const SizedBox(height: 16),
      BsButton(
        label: 'Publicar contacto',
        onPressed: (!_saving && canPublish) ? _openPublishModal : null,
      ),
      const SizedBox(height: 8),
      BsButton(
        label: 'Guardar borrador',
        variant: canPublish ? BsButtonVariant.outline : BsButtonVariant.primary,
        loading: _saving,
        onPressed: _saving ? null : _saveDraft,
      ),
      const SizedBox(height: 8),
      BsButton.outline(
        label: 'Cancelar',
        onPressed: _saving ? null : () => Navigator.of(context).maybePop(),
      ),
    ];
  }
}

class _PublishContactSheet extends StatefulWidget {
  final InstitutionalContact contact;

  const _PublishContactSheet({required this.contact});

  @override
  State<_PublishContactSheet> createState() => _PublishContactSheetState();
}

class _PublishContactSheetState extends State<_PublishContactSheet> {
  bool _confirmed = false;
  String? _confirmError;
  bool _saving = false;
  bool _networkError = false;

  Future<void> _submit() async {
    if (!_confirmed) {
      setState(() {
        _confirmError = 'Confirma que revisaste el canal y su visibilidad antes de publicar.';
      });
      return;
    }
    setState(() {
      _saving = true;
      _networkError = false;
      _confirmError = null;
    });
    try {
      await AppScope.of(context).cuidadoApoyo
          .saveContact(widget.contact, publish: true);
      if (mounted) Navigator.of(context).pop(true);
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
            message: 'No se publicó el contacto. Intenta de nuevo.',
          ),
          const SizedBox(height: 12),
        ],
        const BsAlert(
          tone: BsTone.warning,
          title: 'Verificación obligatoria',
          message: 'Publica solo si hay fuente oficial, responsable, fecha y al menos un canal confirmado.',
        ),
        const SizedBox(height: 12),
        const Text(
          'Comprueba también quién podrá verlo. No publiques números personales.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 8),
        BsCheckbox(
          value: _confirmed,
          label: 'Confirmo que revisé el canal y su visibilidad.',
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
          label: 'Publicar contacto',
          icon: Icons.check_rounded,
          loading: _saving,
          onPressed: _submit,
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Cancelar',
          onPressed: _saving ? null : () => Navigator.of(context).pop(false),
        ),
      ],
    );
  }
}

class _HideContactSheet extends StatefulWidget {
  final String code;

  const _HideContactSheet({required this.code});

  @override
  State<_HideContactSheet> createState() => _HideContactSheetState();
}

class _HideContactSheetState extends State<_HideContactSheet> {
  bool _saving = false;
  bool _networkError = false;

  Future<void> _confirm() async {
    setState(() {
      _saving = true;
      _networkError = false;
    });
    try {
      await AppScope.of(context).cuidadoApoyo.hideContact(widget.code);
      if (mounted) Navigator.of(context).pop(true);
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
            message: 'No se ocultó el contacto. Intenta de nuevo.',
          ),
          const SizedBox(height: 12),
        ],
        const BsAlert(
          tone: BsTone.warning,
          title: 'Retirar de la vista pública',
          message: 'El contacto dejará de mostrarse al público. Se conserva su historial y su registro interno.',
        ),
        const SizedBox(height: 12),
        const Text(
          'Esta acción no elimina los datos del contacto.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 16),
        BsButton(
          label: 'Confirmar y ocultar',
          icon: Icons.lock_outline_rounded,
          loading: _saving,
          onPressed: _confirm,
        ),
        const SizedBox(height: 8),
        BsButton.outline(
          label: 'Cancelar',
          onPressed: _saving ? null : () => Navigator.of(context).pop(false),
        ),
      ],
    );
  }
}
