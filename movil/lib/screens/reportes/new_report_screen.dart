import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/aviso_models.dart';
import '../../models/map_models.dart';
import '../../models/reporte_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/privacy_guard.dart';
import '../../utils/validators.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/map/jipiro_map.dart';
import '../../widgets/reportes/report_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// MOR-REP 10, 11 y 12 · Nuevo aviso en tres pasos. Los datos viven en un
/// solo [ReportDraft], así que volver a un paso anterior no los pierde.
/// MOR-REP 26 · Corregir aviso usa los mismos pasos con los datos enviados.
class NewReportScreen extends StatefulWidget {
  /// Borrador que se sigue editando (desde "Aviso no enviado").
  final ReportDraft initial;

  /// Aviso ya enviado que se corrige; `null` si es uno nuevo.
  final MyReport? correcting;

  const NewReportScreen({super.key, this.initial = const ReportDraft()})
    : correcting = null;

  NewReportScreen.correct(MyReport report, {super.key})
    : initial = report.data,
      correcting = report;

  @override
  State<NewReportScreen> createState() => _NewReportScreenState();
}

class _NewReportScreenState extends State<NewReportScreen> {
  static const int _totalSteps = 3;
  static const int _maxFilesPerKind = 3;
  static const _stepNames = [
    'DATOS DEL AVISO',
    'LUGAR Y ARCHIVOS',
    'REVISAR Y ENVIAR',
  ];

  late ReportDraft _draft = widget.initial;
  late final _title = TextEditingController(text: widget.initial.title);
  late final _description = TextEditingController(
    text: widget.initial.description,
  );
  late final _place = TextEditingController(text: widget.initial.place);

  final _fieldKeys = <String, GlobalKey>{
    for (final k in ['category', 'title', 'description', 'urgency', 'place'])
      k: GlobalKey(),
  };
  Map<String, String?> _errors = {};

  int _step = 1;
  bool _touched = false;
  bool _sending = false;
  bool _saveFailed = false;

  bool get _correcting => widget.correcting != null;

  @override
  void dispose() {
    _title.dispose();
    _description.dispose();
    _place.dispose();
    super.dispose();
  }

  void _edit(ReportDraft next) => setState(() {
    _draft = next;
    _touched = true;
  });

  static String? _noPhone(String text) => PrivacyGuard.containsPhone(text)
      ? 'Quita el número de teléfono. No incluyas datos de otras personas.'
      : null;

  Map<String, String?> _validate() {
    if (_step == 1) {
      return {
        'category': _draft.category == null
            ? 'Selecciona una categoría.'
            : null,
        'title':
            Validators.requiredText(_draft.title, 'Escribe un título corto.') ??
            _noPhone(_draft.title),
        'description':
            Validators.requiredText(
              _draft.description,
              'Describe lo que ocurre.',
            ) ??
            _noPhone(_draft.description),
        'urgency': _draft.urgency == null ? 'Selecciona la urgencia.' : null,
      };
    }
    return {
      'place': Validators.requiredText(
        _draft.place,
        'Escribe dónde ocurrió o una referencia.',
      ),
    };
  }

  void _next() {
    final errors = _validate();
    final invalid = errors.keys.where((k) => errors[k] != null);
    if (invalid.isEmpty) return _goTo(_step + 1);
    setState(() => _errors = errors);
    final field = _fieldKeys[invalid.first]!.currentContext;
    if (field != null) Scrollable.ensureVisible(field, alignment: 0.1);
  }

  void _goTo(int step) {
    FocusScope.of(context).unfocus();
    setState(() {
      _step = step;
      _errors = {};
      _saveFailed = false;
    });
  }

  Future<void> _back() async {
    if (_sending) return;
    if (_step > 1) return _goTo(_step - 1);
    if (await _confirmLeave() && mounted) Navigator.of(context).pop();
  }

  Future<void> _toMyReports() async {
    if (await _confirmLeave() && mounted) AppNavigator.toMyReports(context);
  }

  Future<bool> _confirmLeave() async {
    if (!_touched) return true;
    return showBsSheet(
      context,
      title: _correcting ? '¿Salir sin guardar?' : '¿Salir sin enviar?',
      message: _correcting
          ? 'Tu aviso quedará como estaba.'
          : 'Se perderá lo que escribiste en este aviso.',
      primaryLabel: 'Seguir escribiendo',
      secondaryLabel: 'Salir',
    );
  }

  void _addFile(ReportFileKind kind) {
    final (name, ext, size) = switch (kind) {
      ReportFileKind.foto => ('foto', 'jpg', '1,2 MB'),
      ReportFileKind.audio => ('audio', 'm4a', '0,8 MB'),
      ReportFileKind.video => ('video', 'mp4', '6,4 MB'),
    };
    final used = _draft.files.map((f) => f.name).toSet();
    var n = 1;
    while (used.contains('$name-$n.$ext')) {
      n++;
    }
    _edit(
      _draft.copyWith(
        files: [
          ..._draft.files,
          ReportFile(kind: kind, name: '$name-$n.$ext', size: size),
        ],
      ),
    );
  }

  Future<void> _send() async {
    final reportes = AppScope.of(context).reportes;
    setState(() => _sending = true);
    try {
      final report = await reportes.submit(_draft);
      reportes.discardDraft();
      if (mounted) AppNavigator.toReportSent(context, report);
    } on NetworkException {
      final saved = reportes.saveDraft(_draft);
      if (mounted) AppNavigator.toReportOffline(context, saved);
    }
  }

  Future<void> _saveCorrection() async {
    final reportes = AppScope.of(context).reportes;
    setState(() {
      _sending = true;
      _saveFailed = false;
    });
    try {
      final report = await reportes.correct(widget.correcting!.code, _draft);
      if (mounted) Navigator.of(context).pop(report);
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _sending = false;
        _saveFailed = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: _step == 1 && !_touched && !_sending,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _back();
      },
      child: BsFormScaffold(
        // Cada paso empieza desde arriba.
        key: ValueKey(_step),
        topBar: BsTopBar(
          title: _correcting ? 'Corregir aviso' : 'Nuevo aviso',
          onBack: _back,
        ),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            BsStepIndicator(current: _step, total: _totalSteps),
            const SizedBox(height: 16),
            Text(
              'PASO $_step DE $_totalSteps · ${_stepNames[_step - 1]}',
              style: AppTextStyles.eyebrow,
            ),
            const SizedBox(height: 16),
            ...switch (_step) {
              1 => _stepOne(),
              2 => _stepTwo(),
              _ => _stepThree(),
            },
          ],
        ),
        actions: _actions(),
      ),
    );
  }

  List<Widget> _actions() => switch (_step) {
    1 => [
      BsButton(label: 'Siguiente: indicar el lugar', onPressed: _next),
      _correcting
          ? BsButton.text(label: 'Volver al aviso', onPressed: _back)
          : BsButton.text(
              label: 'Volver a mis avisos',
              onPressed: _toMyReports,
            ),
    ],
    2 => [
      BsButton(label: 'Revisar aviso', onPressed: _next),
      BsButton.text(label: 'Volver al paso 1', onPressed: () => _goTo(1)),
    ],
    _ => [
      if (_saveFailed)
        const BsAlert(
          tone: BsTone.error,
          title: 'No se guardaron los cambios',
          message: 'Revisa tu conexión e inténtalo de nuevo.',
        ),
      BsButton(
        label: _correcting ? 'Guardar cambios' : 'Enviar aviso',
        loading: _sending,
        onPressed: _correcting ? _saveCorrection : _send,
      ),
      const Text(
        'Si hay peligro inmediato, llama al 911.',
        textAlign: TextAlign.center,
        style: AppTextStyles.helper,
      ),
    ],
  };

  List<Widget> _stepOne() => [
    BsPageHeading(
      title: _correcting
          ? 'Corrige la descripción del aviso'
          : 'Cuéntanos qué ocurre',
      subtitle:
          'Completa los campos con *. No incluyas datos de otras personas.',
    ),
    const SizedBox(height: 16),
    BsSelect<IncidentCategory>(
      key: _fieldKeys['category'],
      label: 'Categoría',
      required: true,
      value: _draft.category,
      options: reportCategories,
      optionLabel: (c) => c.residentLabel,
      error: _errors['category'],
      onChanged: (c) => _edit(_draft.copyWith(category: c)),
    ),
    const SizedBox(height: 16),
    BsTextField(
      key: _fieldKeys['title'],
      label: 'Título',
      required: true,
      controller: _title,
      helper: 'Escribe un título corto que diga qué pasó.',
      error: _errors['title'],
      textInputAction: TextInputAction.next,
      onChanged: (v) => _edit(_draft.copyWith(title: v)),
    ),
    const SizedBox(height: 16),
    BsTextField(
      key: _fieldKeys['description'],
      label: 'Descripción',
      required: true,
      controller: _description,
      helper: 'Describe lo que viste sin identificar a nadie.',
      error: _errors['description'],
      minLines: 2,
      maxLines: 5,
      onChanged: (v) => _edit(_draft.copyWith(description: v)),
    ),
    const SizedBox(height: 16),
    BsSelect<AvisoUrgency>(
      key: _fieldKeys['urgency'],
      label: 'Urgencia',
      required: true,
      value: _draft.urgency,
      options: AvisoUrgency.values,
      optionLabel: (u) => u.residentLabel,
      error: _errors['urgency'],
      onChanged: (u) => _edit(_draft.copyWith(urgency: u)),
    ),
    const SizedBox(height: 16),
    const BsAlert(
      tone: BsTone.error,
      title: '¿Hay peligro inmediato?',
      message: 'Llama al 911. No esperes una respuesta a tu aviso.',
    ),
  ];

  List<Widget> _stepTwo() => [
    const BsPageHeading(
      title: 'Lugar y archivos',
      subtitle: 'Indica dónde ocurrió. Añadir archivos es opcional.',
    ),
    const SizedBox(height: 16),
    BsTextField(
      key: _fieldKeys['place'],
      label: '¿Dónde ocurrió?',
      required: true,
      controller: _place,
      helper: 'Puedes escribir el lugar sin activar tu ubicación.',
      error: _errors['place'],
      onChanged: (v) => _edit(_draft.copyWith(place: v)),
    ),
    const SizedBox(height: 16),
    const ExcludeSemantics(
      child: JipiroMap(
        height: 150,
        greenTop: 50,
        markers: [JipiroMarker.incident(left: 170, top: 60)],
      ),
    ),
    const SizedBox(height: 20),
    const _Heading('Fotos, audio o video (opcional)'),
    const SizedBox(height: 12),
    for (final file in _draft.files) ...[
      ReportFileTile(
        file: file,
        onRemove: () => _edit(
          _draft.copyWith(
            files: _draft.files.where((f) => f.name != file.name).toList(),
          ),
        ),
      ),
      const SizedBox(height: 12),
    ],
    Wrap(
      spacing: 8,
      runSpacing: 8,
      children: [
        for (final kind in ReportFileKind.values)
          BsButton.outline(
            label: '+ ${kind.label}',
            semanticLabel: 'Agregar ${kind.label.toLowerCase()} de ejemplo',
            expand: false,
            onPressed:
                _draft.files.where((f) => f.kind == kind).length <
                    _maxFilesPerKind
                ? () => _addFile(kind)
                : null,
          ),
      ],
    ),
    const SizedBox(height: 16),
    const BsAlert(
      tone: BsTone.warning,
      title: 'Antes de añadir archivos',
      message: 'No incluyas rostros, placas, documentos ni datos de menores.',
    ),
    const SizedBox(height: 20),
    const _Heading('¿Quién puede leer el aviso?'),
    const SizedBox(height: 12),
    for (final audience in ReportAudience.values) ...[
      ReportRadioTile(
        label: audience.label,
        selected: _draft.audience == audience,
        onTap: () => _edit(_draft.copyWith(audience: audience)),
      ),
      const SizedBox(height: 12),
    ],
    BsCheckbox(
      value: _draft.hideName,
      label: 'Ocultar mi nombre a los vecinos',
      onChanged: (v) => _edit(_draft.copyWith(hideName: v)),
    ),
    const SizedBox(height: 8),
    const Text(
      'El lugar exacto y los archivos solo los ve el personal autorizado.',
      style: AppTextStyles.helper,
    ),
  ];

  List<Widget> _stepThree() {
    final d = _draft;
    return [
      BsPageHeading(
        title: _correcting
            ? 'Revisa antes de guardar'
            : 'Revisa antes de enviar',
        subtitle: 'Si algo no está bien, toca «Editar datos».',
      ),
      const SizedBox(height: 16),
      SurfaceCard(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(child: _Heading(d.title)),
                const SizedBox(width: 8),
                BsStatusChip(label: _correcting ? 'Sin guardar' : 'Borrador'),
              ],
            ),
            const SizedBox(height: 6),
            for (final (label, value) in [
              ('Categoría', d.category!.residentLabel),
              ('Descripción', d.description),
              ('Urgencia', d.urgency!.residentLabel),
              ('Ubicación', d.place),
              (
                'Mi nombre',
                d.hideName
                    ? 'Oculto para los vecinos'
                    : 'Visible para los vecinos',
              ),
              (
                'Archivos',
                d.files.isEmpty
                    ? 'Sin archivos'
                    : d.files
                          .map((f) => '${f.kind.label}: ${f.name} · ${f.size}')
                          .join('\n'),
              ),
              (
                'Quién puede leer el aviso',
                '${d.audience.label}. Solo el personal autorizado ve el lugar '
                    'exacto y los archivos.',
              ),
            ]) ...[
              const Divider(height: 1, color: AppColors.border),
              BsInfoItem(label: label, value: value),
            ],
            const SizedBox(height: 8),
            BsButton.outline(
              label: 'Editar datos',
              onPressed: _sending ? null : () => _goTo(1),
            ),
          ],
        ),
      ),
      const SizedBox(height: 16),
      BsAlert(
        tone: BsTone.info,
        title: _correcting ? 'Al guardar' : 'Al enviar',
        message:
            'Confirmas que cuentas lo ocurrido de buena fe y que sabes quién '
            'puede ver tus datos.',
      ),
    ];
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
