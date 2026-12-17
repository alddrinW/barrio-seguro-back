import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../data/repositories/interbarrial_repository.dart';
import '../../models/interbarrial_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/privacy_guard.dart';
import '../../utils/validators.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import 'interbarrial_widgets.dart';

/// ADM-INT 44 · Compartir alerta, con 44A revisar y compartir.
///
/// Mejora UX: el mensaje es multilínea (en Figma, una línea cortaba el texto).
class ShareAlertScreen extends StatefulWidget {
  const ShareAlertScreen({super.key});

  @override
  State<ShareAlertScreen> createState() => _ShareAlertScreenState();
}

class _ShareAlertScreenState extends State<ShareAlertScreen> {
  final _message = TextEditingController();
  final _messageFocus = FocusNode();
  List<ShareableAlert>? _alerts;
  List<LinkedNeighborhood> _links = const [];
  ShareableAlert? _alert;
  final Set<String> _targets = {};
  bool _noPersonalData = false;
  Map<String, String?> _errors = {};
  bool _loadError = false;
  bool _sending = false;
  String? _failure;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_alerts == null && !_loadError) _load();
  }

  @override
  void dispose() {
    _message.dispose();
    _messageFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final repo = AppScope.of(context).interbarrial;
    try {
      final alerts = await repo.shareableAlerts();
      final overview = await repo.overview();
      if (!mounted) return;
      setState(() {
        _alerts = alerts;
        _alert = alerts.isEmpty ? null : alerts.first;
        _links = overview.links;
        _targets
          ..clear()
          ..addAll(
            overview.links
                .where((l) => l.status == LinkStatus.vinculado)
                .map((l) => l.id),
          );
        if (_message.text.isEmpty && _alert != null) {
          _message.text =
              'Se reportó una ${_alert!.title.toLowerCase()} en el sector. ${_alert!.advice}';
        }
      });
    } on NetworkException {
      if (mounted) setState(() => _loadError = true);
    }
  }

  List<LinkedNeighborhood> get _active =>
      _links.where((l) => l.status == LinkStatus.vinculado).toList();

  Future<void> _review() async {
    final errors = {
      'alert': _alert == null
          ? 'Selecciona la alerta que quieres compartir.'
          : null,
      'targets': _targets.isEmpty ? 'Elige al menos un barrio.' : null,
      'message':
          Validators.requiredText(
            _message.text,
            'Escribe el mensaje para los barrios.',
          ) ??
          PrivacyGuard.check(_message.text),
      'privacy': _noPersonalData
          ? null
          : 'Confirma que la alerta no incluye datos personales.',
    };
    setState(() => _errors = errors);
    if (errors['message'] != null) _messageFocus.requestFocus();
    if (errors.values.any((e) => e != null)) return;

    final names = _active
        .where((l) => _targets.contains(l.id))
        .map((l) => l.name)
        .toList();
    final ok = await showInterConfirmSheet(
      context,
      title: 'Revisar y compartir alerta',
      body: [
        const Text('JIPIRO · ALERTA COMUNITARIA', style: AppTextStyles.eyebrow),
        const SizedBox(height: 8),
        BsNoteCard(title: _alert!.title, message: _message.text.trim()),
        const SizedBox(height: 12),
        Text(
          'Destinatarios: ${names.join(' y ')}',
          style: AppTextStyles.strong,
        ),
        const SizedBox(height: 12),
        BsAlert(
          tone: BsTone.warning,
          title:
              'Se enviará a ${names.length} ${names.length == 1 ? 'barrio vinculado' : 'barrios vinculados'}',
          message: 'La alerta no aparecerá en el mapa abierto. No incluye datos privados.',
        ),
      ],
      confirmLabel: 'Confirmar y compartir',
      confirmIcon: Icons.send_rounded,
    );
    if (ok && mounted) await _send(names);
  }

  Future<void> _send(List<String> names) async {
    setState(() {
      _sending = true;
      _failure = null;
    });
    try {
      await AppScope.of(context).interbarrial.shareAlert(
        alertCode: _alert!.code,
        linkIds: _targets.toList(),
        message: _message.text.trim(),
      );
      if (!mounted) return;
      showInterSnack(context, 'Alerta compartida con ${names.join(' y ')}.');
      Navigator.of(context).pop();
    } on AlreadyRespondedException {
      if (!mounted) return;
      setState(() {
        _sending = false;
        _failure = 'Retira los barrios que ya no estén vinculados y vuelve a intentarlo.';
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _sending = false;
        _failure =
            'Revisa tu conexión. El mensaje se conserva; no se envió nada.';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final alerts = _alerts;
    final enabled = !_sending;
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Compartir alerta'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_failure != null) ...[
            BsAlert(
              tone: BsTone.warning,
              title: 'No se pudo compartir la alerta',
              message: _failure,
            ),
            const SizedBox(height: 16),
          ],
          const PresidencyTag(note: 'Red interbarrial'),
          const SizedBox(height: 10),
          const BsPageHeading(
            title: 'Compartir una alerta',
            subtitle:
                'Elige una alerta revisada y los barrios que quieres avisar.',
          ),
          const SizedBox(height: 16),
          if (_loadError)
            BsStateView.error(
              title: 'No pudimos cargar las alertas',
              message: 'Revisa tu conexión e inténtalo de nuevo.',
              onPrimary: () {
                setState(() => _loadError = false);
                _load();
              },
            )
          else if (alerts == null)
            const BsStateView.loading(
              title: 'Cargando alertas',
              message: 'Un momento.',
            )
          else ...[
            BsSelect<ShareableAlert>(
              label: 'Alerta que quieres compartir',
              required: true,
              value: _alert,
              options: alerts,
              optionLabel: (a) => '${a.code} · ${a.category}',
              error: _errors['alert'],
              onChanged: enabled ? (v) => setState(() => _alert = v) : null,
            ),
            const SizedBox(height: 16),
            Semantics(
              header: true,
              child: const Text(
                '¿A qué barrios quieres avisar? *',
                style: AppTextStyles.label,
              ),
            ),
            const SizedBox(height: 4),
            for (final l in _active)
              BsCheckbox(
                value: _targets.contains(l.id),
                label: '${l.name} · Vínculo activo',
                onChanged: enabled
                    ? (v) => setState(
                        () => v ? _targets.add(l.id) : _targets.remove(l.id),
                      )
                    : null,
              ),
            for (final l in _links.where(
              (l) => l.status == LinkStatus.esperando,
            ))
              Padding(
                padding: const EdgeInsets.only(left: 12, top: 4),
                child: Text(
                  '${l.name}: no disponible · Vinculación pendiente',
                  style: AppTextStyles.helper,
                ),
              ),
            if (_errors['targets'] != null)
              BsFieldMessage(error: _errors['targets']),
            const SizedBox(height: 16),
            BsTextField(
              key: const Key('share-message'),
              label: 'Mensaje para los barrios',
              required: true,
              controller: _message,
              focusNode: _messageFocus,
              error: _errors['message'],
              enabled: enabled,
              helper: 'Sin nombres, teléfonos, direcciones exactas ni fotos privadas.',
              minLines: 3,
              maxLines: 6,
              inputFormatters: [LengthLimitingTextInputFormatter(400)],
              onChanged: (_) => setState(() {}),
            ),
            const SizedBox(height: 8),
            BsCheckbox(
              value: _noPersonalData,
              label: 'La alerta no incluye nombres, ausencias ni direcciones.',
              error: _errors['privacy'],
              onChanged: enabled
                  ? (v) => setState(() => _noPersonalData = v)
                  : null,
            ),
            const SizedBox(height: 12),
            const BsAlert(
              tone: BsTone.warning,
              title: 'Comparte únicamente alertas reales y revisadas',
              message: 'No incluyas ubicación exacta, fotos privadas, identidad ni datos de cuidado.',
            ),
            const SizedBox(height: 16),
            if (_alert != null)
              SurfaceCard(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('VISTA PREVIA', style: AppTextStyles.eyebrow),
                    const SizedBox(height: 4),
                    const Text(
                      'Jipiro · Alerta comunitaria',
                      style: AppTextStyles.helper,
                    ),
                    const SizedBox(height: 6),
                    Text(
                      _alert!.title,
                      style: AppTextStyles.strong.copyWith(fontSize: 16),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      _message.text.trim().isEmpty
                          ? _alert!.advice
                          : _message.text.trim(),
                      style: AppTextStyles.secondary.copyWith(
                        color: AppColors.text,
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ],
      ),
      actions: [
        BsButton(
          label: 'Revisar envío',
          loading: _sending,
          onPressed: alerts == null ? null : _review,
        ),
        BsButton.text(
          label: 'Cancelar',
          onPressed: enabled ? () => Navigator.of(context).maybePop() : null,
        ),
      ],
    );
  }
}
