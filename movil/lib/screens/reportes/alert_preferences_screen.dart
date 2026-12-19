import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/alerta_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// MOR-REP 40 · Configurar alertas, con la elección de canales.
class AlertPreferencesScreen extends StatefulWidget {
  const AlertPreferencesScreen({super.key});

  @override
  State<AlertPreferencesScreen> createState() => _AlertPreferencesScreenState();
}

class _AlertPreferencesScreenState extends State<AlertPreferencesScreen> {
  /// `null` mientras carga o si falló.
  AlertPreferences? _prefs;
  bool _loading = true;
  bool _started = false;
  bool _touched = false;
  bool _saving = false;
  bool _saveFailed = false;
  bool _channelMissing = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    AlertPreferences? prefs;
    try {
      prefs = await AppScope.of(context).reportes.alertPreferences();
    } on NetworkException {
      prefs = null;
    }
    if (!mounted) return;
    setState(() {
      _prefs = prefs;
      _loading = false;
    });
  }

  void _edit(AlertPreferences next) => setState(() {
    _prefs = next;
    _touched = true;
    if (next.channels.isNotEmpty) _channelMissing = false;
  });

  static Set<T> _with<T>(Set<T> values, T value, bool on) =>
      on ? {...values, value} : ({...values}..remove(value));

  Future<void> _save() async {
    if (_prefs!.channels.isEmpty) {
      setState(() => _channelMissing = true);
      return;
    }
    setState(() {
      _saving = true;
      _saveFailed = false;
    });
    try {
      await AppScope.of(context).reportes.saveAlertPreferences(_prefs!);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _saveFailed = true;
      });
      return;
    }
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(const SnackBar(content: Text('Preferencias guardadas.')));
    Navigator.of(context).pop();
  }

  Future<void> _back() async {
    if (_saving) return;
    if (_touched) {
      final leave = await showBsSheet(
        context,
        title: '¿Salir sin guardar?',
        message: 'Tus alertas quedarán como estaban.',
        primaryLabel: 'Seguir editando',
        secondaryLabel: 'Salir',
      );
      if (!leave || !mounted) return;
    }
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final prefs = _prefs;
    return PopScope(
      canPop: !_touched && !_saving,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _back();
      },
      child: BsFormScaffold(
        topBar: BsTopBar(title: 'Configurar alertas', onBack: _back),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const BsPageHeading(
              title: 'Configurar alertas',
              subtitle:
                  'Elige qué alertas quieres recibir y dónde. Al terminar, '
                  'guarda los cambios.',
            ),
            const SizedBox(height: 16),
            if (_loading)
              const BsStateView.loading(
                title: 'Cargando tus preferencias',
                message: 'Esto puede tardar unos segundos.',
              )
            else if (prefs == null)
              BsStateView.error(
                title: 'No pudimos cargar tus preferencias',
                message: 'Revisa tu conexión e inténtalo de nuevo.',
                onPrimary: _load,
              )
            else
              ..._form(prefs),
          ],
        ),
        actions: [
          if (_saveFailed)
            const BsAlert(
              tone: BsTone.error,
              title: 'No se guardaron los cambios',
              message: 'Revisa tu conexión e inténtalo de nuevo.',
            ),
          if (prefs != null)
            BsButton(
              label: 'Guardar cambios',
              loading: _saving,
              onPressed: _save,
            ),
          BsButton.text(label: 'Volver a alertas', onPressed: _back),
        ],
      ),
    );
  }

  List<Widget> _form(AlertPreferences prefs) => [
    const _Heading('Qué quieres recibir'),
    const SizedBox(height: 16),
    SurfaceCard(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      child: Material(
        type: MaterialType.transparency,
        child: Column(
          children: [
            for (final topic in AlertTopic.values) ...[
              if (topic != AlertTopic.values.first)
                const Divider(height: 1, color: AppColors.border),
              SwitchListTile(
                value: prefs.topics.contains(topic),
                onChanged: (on) => _edit(
                  prefs.copyWith(topics: _with(prefs.topics, topic, on)),
                ),
                contentPadding: EdgeInsets.zero,
                activeTrackColor: AppColors.primary,
                title: Text(topic.label, style: AppTextStyles.strong),
              ),
            ],
          ],
        ),
      ),
    ),
    const SizedBox(height: 16),
    BsSelect<AlertFrequency>(
      label: 'Cuándo avisarte',
      value: prefs.frequency,
      options: AlertFrequency.values,
      optionLabel: (f) => f.label,
      onChanged: (f) => _edit(prefs.copyWith(frequency: f)),
    ),
    const SizedBox(height: 16),
    const _Heading('Dónde recibir alertas'),
    const SizedBox(height: 12),
    const Text('Puedes elegir más de una opción.', style: AppTextStyles.helper),
    const SizedBox(height: 8),
    for (final channel in AlertChannel.values)
      BsCheckbox(
        value: prefs.channels.contains(channel),
        label: channel.label,
        error: _channelMissing && channel == AlertChannel.values.last
            ? 'Elige al menos una opción.'
            : null,
        onChanged: (on) =>
            _edit(prefs.copyWith(channels: _with(prefs.channels, channel, on))),
      ),
    const SizedBox(height: 16),
    SurfaceCard(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          BsInfoItem(
            label: AlertChannel.app.label,
            value: prefs.channels.contains(AlertChannel.app)
                ? 'Activadas'
                : 'Desactivadas',
          ),
          const Divider(height: 1, color: AppColors.border),
          BsInfoItem(
            label: AlertChannel.telefono.label,
            value: prefs.phoneAllowed
                ? 'Con permiso (ejemplo)'
                : 'Sin permiso (ejemplo)',
            note:
                'Para recibirlas, también debes dar permiso a la app en tu '
                'teléfono.',
          ),
          BsButton.outline(
            label: prefs.phoneAllowed ? 'Quitar permiso' : 'Dar permiso',
            onPressed: () =>
                _edit(prefs.copyWith(phoneAllowed: !prefs.phoneAllowed)),
          ),
        ],
      ),
    ),
    const SizedBox(height: 16),
    const BsAlert(
      tone: BsTone.warning,
      title: 'Las alertas no piden ayuda',
      message: 'Si hay peligro inmediato, llama al 911.',
    ),
  ];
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
