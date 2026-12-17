import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/interbarrial_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/privacy_guard.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// ADM-INT 45 · Mensajes entre presidencias.
class PresidencyMessagesScreen extends StatefulWidget {
  final String linkId;

  const PresidencyMessagesScreen({super.key, required this.linkId});

  @override
  State<PresidencyMessagesScreen> createState() =>
      _PresidencyMessagesScreenState();
}

class _PresidencyMessagesScreenState extends State<PresidencyMessagesScreen> {
  final _draft = TextEditingController();
  List<PresidencyMessage>? _messages;
  String? _name;
  bool _loadError = false;
  bool _sending = false;
  String? _draftError;
  bool _sendFailed = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_messages == null && !_loadError) _load();
  }

  @override
  void dispose() {
    _draft.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final repo = AppScope.of(context).interbarrial;
    try {
      final overview = await repo.overview();
      final messages = await repo.messages(widget.linkId);
      if (!mounted) return;
      setState(() {
        _name = overview.links
            .where((l) => l.id == widget.linkId)
            .firstOrNull
            ?.name;
        _messages = messages;
      });
    } on NetworkException {
      if (mounted) setState(() => _loadError = true);
    }
  }

  Future<void> _send() async {
    final text = _draft.text.trim();
    if (text.isEmpty || _sending) return;
    final error = PrivacyGuard.check(text);
    setState(() {
      _draftError = error;
      _sendFailed = false;
    });
    if (error != null) return;
    setState(() => _sending = true);
    try {
      final sent = await AppScope.of(context).interbarrial
          .sendMessage(widget.linkId, text);
      if (!mounted) return;
      _draft.clear();
      setState(() {
        _sending = false;
        _messages = [...?_messages, sent];
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _sending = false;
        _sendFailed = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final title = _name == null ? 'Mensajes' : '$_name · Presidencia';
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            BsTopBar(title: title),
            Expanded(
              child: _loadError
                  ? Padding(
                      padding: const EdgeInsets.all(16),
                      child: BsStateView.error(
                        title: 'No pudimos cargar la conversación',
                        message: 'Revisa tu conexión e inténtalo de nuevo.',
                        onPrimary: () {
                          setState(() => _loadError = false);
                          _load();
                        },
                      ),
                    )
                  : _messages == null
                  ? const Padding(
                      padding: EdgeInsets.all(16),
                      child: BsStateView.loading(
                        title: 'Cargando mensajes',
                        message: 'Un momento.',
                      ),
                    )
                  : ListView(
                      padding: const EdgeInsets.fromLTRB(16, 16, 16, 16),
                      children: [
                        const BsAlert(
                          tone: BsTone.info,
                          title: 'Vínculo activo',
                          message:
                              'Solo ambas presidencias ven los mensajes. En una emergencia, '
                              'llama al 911.',
                        ),
                        const SizedBox(height: 16),
                        if (_messages!.isEmpty)
                          const BsStateView.empty(
                            title: 'Aún no hay mensajes',
                            message: 'Escribe el primero para coordinar con la otra presidencia.',
                          )
                        else ...[
                          const Center(
                            child: Text('Hoy', style: AppTextStyles.helper),
                          ),
                          const SizedBox(height: 12),
                          for (final m in _messages!) _Bubble(message: m),
                        ],
                      ],
                    ),
            ),
            _Composer(
              controller: _draft,
              error: _draftError,
              failed: _sendFailed,
              sending: _sending,
              enabled: _messages != null,
              onSend: _send,
            ),
          ],
        ),
      ),
    );
  }
}

class _Bubble extends StatelessWidget {
  final PresidencyMessage message;

  const _Bubble({required this.message});

  @override
  Widget build(BuildContext context) {
    final mine = message.fromMe;
    final meta = mine
        ? 'Tú · ${message.time}${message.read ? ' · Leído' : ''}'
        : '${message.presidency} · ${message.time}';
    return Semantics(
      label:
          '${mine ? 'Tú' : message.presidency} dijo: ${message.text}. ${message.time}'
          '${message.read ? '. Leído' : ''}',
      excludeSemantics: true,
      child: Align(
        alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
        child: Container(
          constraints: const BoxConstraints(maxWidth: 290),
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.fromLTRB(14, 12, 14, 10),
          decoration: BoxDecoration(
            color: mine ? AppColors.primary : AppColors.white,
            borderRadius: BorderRadius.circular(14),
            border: mine ? null : Border.all(color: AppColors.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                message.text,
                style: AppTextStyles.body.copyWith(
                  fontSize: 15,
                  color: mine ? AppColors.white : AppColors.text,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                meta,
                style: AppTextStyles.helper.copyWith(
                  color: mine ? AppColors.primarySoft : AppColors.textMuted,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Composer extends StatelessWidget {
  final TextEditingController controller;
  final String? error;
  final bool failed;
  final bool sending;
  final bool enabled;
  final VoidCallback onSend;

  const _Composer({
    required this.controller,
    required this.error,
    required this.failed,
    required this.sending,
    required this.enabled,
    required this.onSend,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
      decoration: const BoxDecoration(
        color: AppColors.background,
        border: Border(top: BorderSide(color: AppColors.border)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (failed) ...[
            const BsAlert(
              tone: BsTone.warning,
              title: 'Mensaje sin enviar',
              message:
                  'Tu mensaje se conserva como borrador. Puedes reintentar.',
            ),
            const SizedBox(height: 8),
          ],
          Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(
                child: BsTextField(
                  key: const Key('message-draft'),
                  label: 'Mensaje',
                  hint: 'Escribe tu mensaje…',
                  controller: controller,
                  enabled: enabled && !sending,
                  error: error,
                  minLines: 1,
                  maxLines: 4,
                ),
              ),
              const SizedBox(width: 8),
              Padding(
                padding: EdgeInsets.only(bottom: error == null ? 0 : 22),
                child: IconButton.filled(
                  tooltip: 'Enviar mensaje',
                  constraints: const BoxConstraints(
                    minWidth: 52,
                    minHeight: 52,
                  ),
                  style: IconButton.styleFrom(
                    backgroundColor: AppColors.primary,
                  ),
                  onPressed: enabled && !sending ? onSend : null,
                  icon: sending
                      ? const SizedBox(
                          width: 18,
                          height: 18,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: AppColors.white,
                          ),
                        )
                      : const Icon(Icons.send_rounded, color: AppColors.white),
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          const Text(
            'No envíes fechas de ausencia, datos de cuidado ni teléfonos personales.',
            style: AppTextStyles.helper,
          ),
        ],
      ),
    );
  }
}
