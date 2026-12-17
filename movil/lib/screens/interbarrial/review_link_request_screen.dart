import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../data/repositories/interbarrial_repository.dart';
import '../../models/interbarrial_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/privacy_guard.dart';
import '../../utils/validators.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import 'interbarrial_widgets.dart';

/// ADM-INT 43 · Revisar vinculación, con 43A aprobar y 43B rechazar.
/// Devuelve `true` si se respondió.
class ReviewLinkRequestScreen extends StatefulWidget {
  final String linkId;

  const ReviewLinkRequestScreen({super.key, required this.linkId});

  @override
  State<ReviewLinkRequestScreen> createState() =>
      _ReviewLinkRequestScreenState();
}

class _ReviewLinkRequestScreenState extends State<ReviewLinkRequestScreen> {
  final _reason = TextEditingController();
  final _reasonFocus = FocusNode();
  LinkedNeighborhood? _link;
  bool _loadError = false;
  String? _reasonError;
  bool _saving = false;
  String? _failure;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_link == null && !_loadError) _load();
  }

  @override
  void dispose() {
    _reason.dispose();
    _reasonFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final overview = await AppScope.of(context).interbarrial.overview();
      final link = overview.links
          .where((l) => l.id == widget.linkId)
          .firstOrNull;
      if (!mounted) return;
      setState(() {
        _link = link;
        _loadError = link == null;
      });
    } on NetworkException {
      if (mounted) setState(() => _loadError = true);
    }
  }

  Future<void> _approve() async {
    final link = _link!;
    final ok = await showInterConfirmSheet(
      context,
      title: 'Aprobar vinculación',
      body: [
        Text(
          'Al aprobar la solicitud de ${link.name} se habilitarán alertas revisadas y '
          'mensajes entre ambas presidencias.',
          style: AppTextStyles.secondary,
        ),
        const SizedBox(height: 12),
        const BsAlert(
          tone: BsTone.warning,
          title: 'La decisión queda registrada',
          message: 'Se notificará a las dos presidencias.',
        ),
      ],
      cancelLabel: 'Cancelar',
      confirmLabel: 'Confirmar aprobación',
      confirmIcon: Icons.check_rounded,
    );
    if (ok && mounted) await _respond(approve: true);
  }

  Future<void> _reject() async {
    final error =
        Validators.requiredText(
          _reason.text,
          'Escribe el motivo del rechazo.',
        ) ??
        PrivacyGuard.check(_reason.text);
    setState(() => _reasonError = error);
    if (error != null) return _reasonFocus.requestFocus();

    final link = _link!;
    final ok = await showInterConfirmSheet(
      context,
      title: 'Rechazar vinculación',
      body: [
        Text('Solicitud de ${link.name}', style: AppTextStyles.strong),
        const SizedBox(height: 6),
        Text('Motivo: ${_reason.text.trim()}', style: AppTextStyles.secondary),
        const SizedBox(height: 8),
        const Text(
          'El motivo se enviará al barrio solicitante. No se creará un vínculo.',
          style: AppTextStyles.secondary,
        ),
      ],
      cancelLabel: 'Cancelar',
      confirmLabel: 'Confirmar rechazo',
      destructive: true,
    );
    if (ok && mounted) await _respond(approve: false);
  }

  Future<void> _respond({required bool approve}) async {
    setState(() {
      _saving = true;
      _failure = null;
    });
    try {
      await AppScope.of(context).interbarrial.respondRequest(
        widget.linkId,
        approve: approve,
        reason: approve ? null : _reason.text.trim(),
      );
      if (!mounted) return;
      showInterSnack(
        context,
        approve
            ? 'Vínculo con ${_link!.name} aprobado.'
            : 'Solicitud de ${_link!.name} rechazada.',
      );
      Navigator.of(context).pop(true);
    } on AlreadyRespondedException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _failure = 'answered';
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _failure = 'network';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final link = _link;
    final answered =
        _failure == 'answered' ||
        (link != null && link.status != LinkStatus.porRevisar);
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Revisar solicitud'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (_failure == 'network') ...[
            const BsAlert(
              tone: BsTone.warning,
              title: 'No pudimos conectar',
              message: 'Tu decisión no se registró. El motivo se conserva.',
            ),
            const SizedBox(height: 16),
          ],
          if (answered) ...[
            const BsAlert(
              tone: BsTone.info,
              title: 'La solicitud ya fue respondida',
              message: 'Actualiza la lista para consultar la decisión.',
            ),
            const SizedBox(height: 16),
          ],
          const PresidencyTag(note: 'Solo quien recibió puede responder'),
          const SizedBox(height: 10),
          if (_loadError && link == null)
            BsStateView.error(
              title: 'No pudimos cargar la solicitud',
              message: 'Revisa tu conexión e inténtalo de nuevo.',
              onPrimary: () {
                setState(() => _loadError = false);
                _load();
              },
            )
          else if (link == null)
            const BsStateView.loading(
              title: 'Cargando la solicitud',
              message: 'Un momento.',
            )
          else ...[
            const Align(
              alignment: Alignment.centerLeft,
              child: BsStatusChip(
                label: 'Solicitud recibida · Pendiente',
                tone: BsTone.warning,
              ),
            ),
            const SizedBox(height: 10),
            BsPageHeading(title: '${link.name} → Jipiro'),
            const SizedBox(height: 16),
            SurfaceCard(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  BsInfoItem(
                    label: 'Solicita',
                    value: 'Presidencia verificada de ${link.name}',
                  ),
                  BsInfoItem(label: 'Motivo', value: link.reason),
                ],
              ),
            ),
            const SizedBox(height: 16),
            const LockInfoCard(
              title: 'Qué se compartirá',
              items: [
                'Alertas del barrio ya revisadas',
                'Mensajes entre presidencias',
              ],
              message: 'Los datos personales quedan en privado.',
            ),
            const SizedBox(height: 16),
            BsTextField(
              key: const Key('review-reject-reason'),
              label: '¿Por qué la rechazas?',
              controller: _reason,
              focusNode: _reasonFocus,
              error: _reasonError,
              enabled: !_saving && !answered,
              hint: 'Escribe un motivo',
              helper:
                  'Obligatorio si rechazas. Se enviará al barrio solicitante.',
              minLines: 3,
              maxLines: 6,
            ),
            const SizedBox(height: 12),
            const Text(
              'Se avisa a ambas presidencias y se registra quién decidió, cuándo y por qué.',
              style: AppTextStyles.secondary,
            ),
          ],
        ],
      ),
      actions: [
        if (answered)
          BsButton(
            label: 'Volver a la lista',
            onPressed: () => Navigator.of(context).pop(true),
          )
        else ...[
          BsButton(
            label: 'Aprobar vínculo',
            loading: _saving,
            onPressed: link == null ? null : _approve,
          ),
          BsButton(
            label: 'Rechazar',
            variant: BsButtonVariant.danger,
            onPressed: link == null || _saving ? null : _reject,
          ),
        ],
      ],
    );
  }
}
