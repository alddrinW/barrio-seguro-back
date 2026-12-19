import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/mi_emergencia_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// MOR-REP 35 · Confirmar emergencia: lugar y revisión antes de enviar.
class ConfirmEmergencyScreen extends StatefulWidget {
  const ConfirmEmergencyScreen({super.key});

  @override
  State<ConfirmEmergencyScreen> createState() => _ConfirmEmergencyScreenState();
}

class _ConfirmEmergencyScreenState extends State<ConfirmEmergencyScreen> {
  static const _examplePlace = 'Acceso norte del parque';

  final _place = TextEditingController();
  final _placeFocus = FocusNode();
  String? _error;
  bool _sending = false;

  @override
  void dispose() {
    _place.dispose();
    _placeFocus.dispose();
    super.dispose();
  }

  Future<void> _send() async {
    final place = _place.text.trim();
    final error = Validators.requiredText(place, 'Escribe dónde ocurrió.');
    setState(() => _error = error);
    if (error != null) {
      _placeFocus.requestFocus();
      return;
    }
    setState(() => _sending = true);
    try {
      final emergency = await AppScope.of(context).reportes
          .registerEmergency(place);
      if (mounted) AppNavigator.toEmergencyRegistered(context, emergency);
    } on NetworkException {
      if (mounted) AppNavigator.toEmergencyUnconfirmed(context, place);
    }
  }

  @override
  Widget build(BuildContext context) {
    final place = _place.text.trim();
    return PopScope(
      canPop: !_sending,
      child: BsFormScaffold(
        topBar: const BsTopBar(title: 'Confirmar emergencia'),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const BsPageHeading(
              title: 'Confirma la emergencia',
              subtitle:
                  'Comprueba dónde ocurrió. Puedes cancelar antes de enviar.',
            ),
            const SizedBox(height: 16),
            const _Heading('1. ¿Dónde ocurrió?'),
            const SizedBox(height: 16),
            BsTextField(
              label: 'Lugar de la emergencia',
              required: true,
              controller: _place,
              focusNode: _placeFocus,
              enabled: !_sending,
              error: _error,
              onChanged: (_) => setState(() => _error = null),
            ),
            const SizedBox(height: 16),
            BsButton.outline(
              label: 'Usar mi ubicación (ejemplo)',
              onPressed: _sending
                  ? null
                  : () => setState(() {
                      _place.text = _examplePlace;
                      _error = null;
                    }),
            ),
            const SizedBox(height: 16),
            const _Heading('2. Revisa lo que vas a enviar'),
            const SizedBox(height: 16),
            SurfaceCard(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 4),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    place.isEmpty
                        ? 'Primero indica el lugar.'
                        : MyEmergency.describe(place),
                    style: AppTextStyles.secondary.copyWith(
                      color: AppColors.text,
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'No hace falta adjuntar fotos ni archivos.',
                    style: AppTextStyles.helper,
                  ),
                  const Divider(height: 17, color: AppColors.border),
                  const BsInfoItem(
                    label: 'Quién puede verlo',
                    value: 'Solo las autoridades',
                    note: 'No se publica en el barrio.',
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          BsButton(
            label: 'Registrar emergencia',
            loading: _sending,
            onPressed: _send,
          ),
          BsButton(
            label: 'Llamar al 911',
            variant: BsButtonVariant.danger,
            onPressed: _sending ? null : () => AppNavigator.toEcu911(context),
          ),
          BsButton.text(
            label: 'Cancelar',
            onPressed: _sending ? null : () => Navigator.of(context).pop(),
          ),
        ],
      ),
    );
  }
}

class _Heading extends StatelessWidget {
  final String text;

  const _Heading(this.text);

  @override
  Widget build(BuildContext context) => Semantics(
    header: true,
    child: Text(text, style: AppTextStyles.strong.copyWith(fontSize: 16)),
  );
}
