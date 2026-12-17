import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/emergencia_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/reglas_emergencias/emergencia_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// ADM-SEG 37 · Detalle de emergencia. Devuelve `true` al volver si la
/// emergencia cambió (para recargar la lista y el resumen).
class EmergenciaDetailScreen extends StatefulWidget {
  final String code;

  const EmergenciaDetailScreen({super.key, required this.code});

  @override
  State<EmergenciaDetailScreen> createState() => _EmergenciaDetailScreenState();
}

class _EmergenciaDetailScreenState extends State<EmergenciaDetailScreen> {
  Emergencia? _emergencia;
  bool _loading = true;
  bool _loadError = false;
  bool _changed = false;

  final _note = TextEditingController();
  final _noteFocus = FocusNode();
  String? _noteError;
  bool _saving = false;
  bool _saveNetworkError = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_emergencia == null && _loading && !_loadError) _load();
  }

  @override
  void dispose() {
    _note.dispose();
    _noteFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _loadError = false;
    });
    try {
      final e = await AppScope.of(context).emergencias.detail(widget.code);
      if (!mounted) return;
      setState(() {
        _emergencia = e;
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

  /// Sin acuse: confirma la recepción (la nota es opcional).
  /// En atención: guarda la nota (obligatoria).
  Future<void> _submit() async {
    final firstAck = _emergencia!.status == EmergenciaStatus.sinAcuse;
    final error = firstAck
        ? null
        : Validators.requiredText(
            _note.text,
            'Escribe la nota para el equipo responsable.',
          );
    setState(() => _noteError = error);
    if (error != null) return _noteFocus.requestFocus();

    setState(() {
      _saving = true;
      _saveNetworkError = false;
    });
    try {
      final updated = await AppScope.of(context).emergencias
          .acknowledge(widget.code, note: _note.text);
      if (!mounted) return;
      _note.clear();
      setState(() {
        _emergencia = updated;
        _changed = true;
        _saving = false;
      });
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(
          SnackBar(
            content: Text(
              firstAck
                  ? 'Recepción confirmada. La emergencia pasó a En atención.'
                  : 'Nota guardada en la actividad.',
            ),
          ),
        );
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _saveNetworkError = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final e = _emergencia;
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
                title: 'Detalle de emergencia',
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
                          label: 'Directiva · Jipiro',
                          tone: BsTone.info,
                        ),
                      ),
                      const SizedBox(height: 10),
                      BsPageHeading(
                        title: 'Detalle de emergencia',
                        subtitle: e == null
                            ? null
                            : '${e.code} · ${formatEmergenciaLong(e.createdAt)}'
                                  ' · Sector ${e.sector}',
                      ),
                      const SizedBox(height: 16),
                      if (_loading)
                        const BsStateView.loading(
                          title: 'Cargando la emergencia',
                          message:
                              'Estamos trayendo el detalle y su actividad.',
                        )
                      else if (_loadError)
                        BsStateView.error(
                          title: 'No pudimos cargar la emergencia',
                          message:
                              'Revisa tu conexión e inténtalo de nuevo. Si hay '
                              'peligro inmediato, llama al 911.',
                          onPrimary: _load,
                        )
                      else
                        ..._body(e!),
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

  List<Widget> _body(Emergencia e) {
    return [
      SurfaceCard(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            EmergenciaChips(emergencia: e),
            const SizedBox(height: 10),
            Semantics(
              header: true,
              child: Text(e.type, style: AppTextStyles.section),
            ),
            const SizedBox(height: 8),
            Text(e.description, style: AppTextStyles.body),
          ],
        ),
      ),
      const SizedBox(height: 16),
      const BsAlert(
        tone: BsTone.info,
        title: 'Acceso reservado',
        message: 'Ubicación y contacto: solo para el responsable asignado.',
      ),
      const SizedBox(height: 16),
      _ManagementCard(
        emergencia: e,
        note: _note,
        noteFocus: _noteFocus,
        noteError: _noteError,
        saving: _saving,
        networkError: _saveNetworkError,
        onSubmit: _submit,
      ),
      const SizedBox(height: 16),
      SurfaceCard(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Semantics(
              header: true,
              child: const Text(
                'Actividad de la emergencia',
                style: AppTextStyles.section,
              ),
            ),
            const SizedBox(height: 4),
            for (final event in e.activity)
              BsInfoItem(
                label: event.title,
                value: '${formatEmergenciaShort(event.at)} · ${event.author}',
              ),
          ],
        ),
      ),
      const SizedBox(height: 16),
      const BsAlert(
        tone: BsTone.warning,
        title: 'Canal institucional',
        message:
            'Este registro no sustituye a los servicios de emergencia. '
            'No publiques datos personales.',
      ),
    ];
  }
}

/// "Gestión de la atención": responsable, nota interna y acción.
class _ManagementCard extends StatelessWidget {
  final Emergencia emergencia;
  final TextEditingController note;
  final FocusNode noteFocus;
  final String? noteError;
  final bool saving;
  final bool networkError;
  final VoidCallback onSubmit;

  const _ManagementCard({
    required this.emergencia,
    required this.note,
    required this.noteFocus,
    required this.noteError,
    required this.saving,
    required this.networkError,
    required this.onSubmit,
  });

  @override
  Widget build(BuildContext context) {
    final status = emergencia.status;
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: const Text(
              'Gestión de la atención',
              style: AppTextStyles.section,
            ),
          ),
          BsInfoItem(label: 'Responsable', value: emergencia.responsible),
          if (status == EmergenciaStatus.cerrada)
            const BsAlert(
              tone: BsTone.success,
              title: 'Esta emergencia está cerrada',
              message:
                  'Ya no admite cambios. Su actividad queda como registro.',
            )
          else ...[
            BsTextField(
              key: const Key('emergencia-nota'),
              label: 'Nota interna',
              hint: 'Escribe una nota para el equipo responsable.',
              helper: status == EmergenciaStatus.sinAcuse
                  ? 'Opcional. No se publica.'
                  : 'No se publica.',
              controller: note,
              focusNode: noteFocus,
              error: noteError,
              minLines: 3,
              maxLines: 5,
              maxLength: 300,
              enabled: !saving,
            ),
            if (networkError) ...[
              const SizedBox(height: 12),
              const BsAlert(
                tone: BsTone.error,
                title: 'No pudimos guardar',
                message: 'Revisa tu conexión. Tu nota se conserva; inténtalo de nuevo.',
              ),
            ],
            const SizedBox(height: 12),
            BsButton(
              label: status == EmergenciaStatus.sinAcuse
                  ? 'Confirmar recepción'
                  : 'Guardar nota',
              loading: saving,
              onPressed: saving ? null : onSubmit,
            ),
          ],
        ],
      ),
    );
  }
}
