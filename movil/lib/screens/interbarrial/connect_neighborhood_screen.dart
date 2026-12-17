import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../state/app_scope.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/privacy_guard.dart';
import '../../utils/validators.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import 'interbarrial_widgets.dart';

/// ADM-INT 42 · Solicitar vinculación, con 42A confirmar solicitud.
/// Devuelve el nombre del barrio al enviar.
///
/// Mejora UX: el motivo es multilínea (en Figma, una línea cortaba el texto).
class ConnectNeighborhoodScreen extends StatefulWidget {
  const ConnectNeighborhoodScreen({super.key});

  @override
  State<ConnectNeighborhoodScreen> createState() =>
      _ConnectNeighborhoodScreenState();
}

class _ConnectNeighborhoodScreenState extends State<ConnectNeighborhoodScreen> {
  final _origin = TextEditingController(text: 'Jipiro · Tu presidencia');
  final _reason = TextEditingController();
  final _reasonFocus = FocusNode();
  List<String>? _destinations;
  String? _destination;
  bool _scope = false;
  Map<String, String?> _errors = {};
  bool _sending = false;
  bool _sendError = false;
  bool _loadError = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_destinations == null && !_loadError) _loadDestinations();
  }

  @override
  void dispose() {
    _origin.dispose();
    _reason.dispose();
    _reasonFocus.dispose();
    super.dispose();
  }

  Future<void> _loadDestinations() async {
    try {
      final list = await AppScope.of(context).interbarrial
          .availableNeighborhoods();
      if (mounted) setState(() => _destinations = list);
    } on NetworkException {
      if (mounted) setState(() => _loadError = true);
    }
  }

  Future<void> _review() async {
    final errors = {
      'destination': _destination == null
          ? 'Selecciona el barrio con el que quieres conectar.'
          : null,
      'reason':
          Validators.requiredText(
            _reason.text,
            'Explica por qué quieres conectar.',
          ) ??
          PrivacyGuard.check(_reason.text),
      'scope': _scope
          ? null
          : 'Confirma que solo compartirás alertas y mensajes del barrio.',
    };
    setState(() => _errors = errors);
    if (errors['reason'] != null) _reasonFocus.requestFocus();
    if (errors.values.any((e) => e != null)) return;

    final confirmed = await showInterConfirmSheet(
      context,
      title: 'Confirmar solicitud',
      body: [
        Text(
          'Jipiro → $_destination',
          style: AppTextStyles.strong.copyWith(fontSize: 16),
        ),
        const SizedBox(height: 6),
        const Text(
          'Alcance: alertas revisadas y mensajes.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 4),
        Text('Motivo: ${_reason.text.trim()}', style: AppTextStyles.secondary),
        const SizedBox(height: 12),
        const LockInfoCard(
          title: 'Esperar respuesta',
          message:
              'El otro barrio verá que la solicitud viene de tu presidencia.',
        ),
      ],
      confirmLabel: 'Confirmar y enviar',
      confirmIcon: Icons.send_rounded,
    );
    if (confirmed && mounted) await _send();
  }

  Future<void> _send() async {
    setState(() {
      _sending = true;
      _sendError = false;
    });
    try {
      await AppScope.of(context).interbarrial
          .requestLink(destination: _destination!, reason: _reason.text.trim());
      if (mounted) Navigator.of(context).pop(_destination);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _sending = false;
        _sendError = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final enabled = !_sending;
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Conectar barrio'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_sendError) ...[
            const BsAlert(
              tone: BsTone.warning,
              title: 'No pudimos enviar la solicitud',
              message: 'Revisa tu conexión. Tus datos se conservan; no se envió nada.',
            ),
            const SizedBox(height: 16),
          ],
          const PresidencyTag(note: 'Red interbarrial'),
          const SizedBox(height: 10),
          const BsPageHeading(
            title: 'Nueva solicitud',
            subtitle: 'Envía la solicitud a la presidencia del otro barrio.',
          ),
          const SizedBox(height: 16),
          BsTextField(
            label: 'Barrio de origen',
            locked: true,
            controller: _origin,
          ),
          const SizedBox(height: 16),
          if (_loadError)
            BsStateView.error(
              title: 'No pudimos cargar los barrios',
              message: 'Revisa tu conexión e inténtalo de nuevo.',
              onPrimary: () {
                setState(() => _loadError = false);
                _loadDestinations();
              },
            )
          else
            BsSelect<String>(
              label: 'Barrio de destino',
              required: true,
              value: _destination,
              options: _destinations ?? const [],
              optionLabel: (n) => n,
              error: _errors['destination'],
              onChanged: enabled && _destinations != null
                  ? (v) => setState(() => _destination = v)
                  : null,
            ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('connect-reason'),
            label: '¿Por qué quieres conectar con este barrio?',
            required: true,
            controller: _reason,
            focusNode: _reasonFocus,
            error: _errors['reason'],
            enabled: enabled,
            hint: 'Ejemplo: coordinar alertas preventivas y acciones de convivencia.',
            minLines: 3,
            maxLines: 6,
            inputFormatters: [LengthLimitingTextInputFormatter(300)],
          ),
          const SizedBox(height: 8),
          BsCheckbox(
            value: _scope,
            label: 'Solo compartiré alertas y mensajes del barrio.',
            error: _errors['scope'],
            onChanged: enabled ? (v) => setState(() => _scope = v) : null,
          ),
          const SizedBox(height: 16),
          BsNoteCard(
            tone: BsTone.info,
            title: 'Antes de confirmar',
            message:
                'De: Jipiro · Para: ${_destination ?? 'el barrio elegido'} · Alcance: alertas '
                'y mensajería. El otro barrio verá que viene de la presidencia de Jipiro.',
          ),
          const SizedBox(height: 12),
          const BsAlert(
            tone: BsTone.info,
            title: 'Mientras esperas, no se comparte nada',
            message: 'Puedes cancelar la solicitud en cualquier momento.',
          ),
        ],
      ),
      actions: [
        BsButton(
          label: _sendError ? 'Reintentar' : 'Revisar solicitud',
          loading: _sending,
          onPressed: _sendError ? _send : _review,
        ),
        BsButton.text(
          label: 'Cancelar',
          onPressed: enabled ? () => Navigator.of(context).maybePop() : null,
        ),
      ],
    );
  }
}
