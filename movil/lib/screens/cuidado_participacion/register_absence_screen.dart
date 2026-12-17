import 'package:material_ui/material_ui.dart';

import '../../data/care_participation_data.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/cuidado_participacion/cp_widgets.dart';

class RegisterAbsenceScreen extends StatefulWidget {
  const RegisterAbsenceScreen({super.key});

  @override
  State<RegisterAbsenceScreen> createState() => _RegisterAbsenceScreenState();
}

class _RegisterAbsenceScreenState extends State<RegisterAbsenceScreen> {
  int _step = 1;

  // Paso 1
  final _homeNameController = TextEditingController(text: 'Vivienda principal');
  final _addressController = TextEditingController();
  final _trustedPhoneController = TextEditingController();
  final _otherPhoneController = TextEditingController();
  final _notesController = TextEditingController();
  DateTime _departure = DateTime(2026, 12, 20);
  DateTime _returnDate = DateTime(2026, 12, 26);
  bool _homeConsent = false;

  String? _homeError;
  String? _addressError;
  String? _dateError;
  String? _trustedPhoneError;
  String? _otherPhoneError;
  String? _notesError;
  String? _homeConsentError;

  // Paso 2
  bool _includeCoordinator = true;
  String? _extraContactName;
  String? _extraContactPhone;
  bool _watchConsent = false;
  String? _selectionError;
  String? _watchConsentError;

  @override
  void dispose() {
    _homeNameController.dispose();
    _addressController.dispose();
    _trustedPhoneController.dispose();
    _otherPhoneController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _pickDate({required bool isDeparture}) async {
    final initial = isDeparture ? _departure : _returnDate;
    final first = isDeparture ? DateTime(2026, 12, 1) : _departure;
    final picked = await showDatePicker(
      context: context,
      initialDate: initial.isBefore(first) ? first : initial,
      firstDate: first,
      lastDate: DateTime(2027, 12, 31),
    );
    if (picked == null || !mounted) return;
    setState(() {
      if (isDeparture) {
        _departure = picked;
        if (_returnDate.isBefore(_departure)) {
          _returnDate = _departure.add(const Duration(days: 2));
        }
      } else {
        _returnDate = picked;
      }
      _dateError = null;
    });
  }

  bool _validateStep1() {
    final trustedDigits = _trustedPhoneController.text.replaceAll(
      RegExp(r'\D'),
      '',
    );
    final otherDigits = _otherPhoneController.text.replaceAll(
      RegExp(r'\D'),
      '',
    );
    final notesText = _notesController.text;

    setState(() {
      _homeError = _homeNameController.text.trim().isEmpty
          ? 'Escribe un nombre para identificar la vivienda.'
          : null;
      _addressError = _addressController.text.trim().isEmpty
          ? 'Indica la dirección privada (no se publica en el mapa).'
          : null;
      _dateError = _returnDate.isBefore(_departure)
          ? 'La fecha de regreso no puede ser anterior a la salida.'
          : null;
      _trustedPhoneError = trustedDigits.length < 9 || trustedDigits.length > 10
          ? 'Ingresa un teléfono de confianza de 9 o 10 dígitos.'
          : null;
      _otherPhoneError =
          otherDigits.isNotEmpty &&
              (otherDigits.length < 9 || otherDigits.length > 10)
          ? 'Usa entre 9 y 10 dígitos para el número adicional.'
          : null;
      _notesError =
          RegExp(
            r'llave|clave|c[oó]digo|password|pin',
            caseSensitive: false,
          ).hasMatch(notesText)
          ? 'Por seguridad, no incluyas llaves, claves ni códigos.'
          : null;
      _homeConsentError = !_homeConsent
          ? 'Confirma que tienes permiso para registrar la vivienda.'
          : null;
    });

    return _homeError == null &&
        _addressError == null &&
        _dateError == null &&
        _trustedPhoneError == null &&
        _otherPhoneError == null &&
        _notesError == null &&
        _homeConsentError == null;
  }

  void _continueToStep2() {
    if (!_validateStep1()) return;
    setState(() => _step = 2);
  }

  Future<void> _openAddTrustedContactModal() async {
    final nameCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    String? nameErr;
    String? phoneErr;

    final added = await showCpModalSheet<(String, String)>(
      context: context,
      title: 'Añadir contacto de confianza',
      subtitle:
          'Solo personas de confianza autorizadas para ver el seguimiento.',
      builder: (sheetContext) => StatefulBuilder(
        builder: (context, setModalState) => Column(
          children: [
            CpTextField(
              label: 'Nombre *',
              hint: 'Ejemplo: Roberto Mendoza',
              controller: nameCtrl,
              errorText: nameErr,
            ),
            const SizedBox(height: 12),
            CpTextField(
              label: 'Teléfono *',
              hint: '0991234567',
              controller: phoneCtrl,
              keyboardType: TextInputType.phone,
              errorText: phoneErr,
            ),
            const SizedBox(height: 16),
            CpPrimaryButton(
              label: 'Añadir contacto',
              onPressed: () {
                final name = nameCtrl.text.trim();
                final digits = phoneCtrl.text.replaceAll(RegExp(r'\D'), '');
                setModalState(() {
                  nameErr = name.isEmpty ? 'Ingresa el nombre.' : null;
                  phoneErr = digits.length < 9 || digits.length > 10
                      ? 'Ingresa 9 o 10 dígitos.'
                      : null;
                });
                if (nameErr != null || phoneErr != null) return;
                Navigator.of(sheetContext).pop((name, phoneCtrl.text.trim()));
              },
            ),
            const SizedBox(height: 10),
            OutlinedActionButton(
              label: 'Cancelar',
              primary: false,
              onPressed: () => Navigator.of(sheetContext).pop(),
            ),
          ],
        ),
      ),
    );

    nameCtrl.dispose();
    phoneCtrl.dispose();

    if (added == null || !mounted) return;
    setState(() {
      _extraContactName = added.$1;
      _extraContactPhone = added.$2;
      _selectionError = null;
    });
  }

  void _submitWatchRequest() {
    setState(() {
      _selectionError = !_includeCoordinator && _extraContactName == null
          ? 'Elige al menos a una persona con permiso para esta vigilancia.'
          : null;
      _watchConsentError = !_watchConsent
          ? 'Autoriza el seguimiento antes de enviar la solicitud.'
          : null;
    });

    if (_selectionError != null || _watchConsentError != null) return;

    final created = CareParticipationStore.instance.addWatchRequest(
      homeName: _homeNameController.text,
      address: _addressController.text,
      departure: _departure,
      returnDate: _returnDate,
      includeCoordinator: _includeCoordinator,
      extraContactName: _extraContactName,
    );

    AppNavigator.toWatchTrackingReplacement(
      context,
      requestId: created.id,
      justCreated: true,
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            CpTopBar(
              title: 'Registrar ausencia',
              onBack: () {
                if (_step == 2) {
                  setState(() => _step = 1);
                } else {
                  AppNavigator.back(context);
                }
              },
            ),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    CpStepIndicator(
                      current: _step,
                      total: 2,
                      label: _step == 1
                          ? 'Datos de la ausencia'
                          : 'Solicitar vigilancia',
                    ),
                    const SizedBox(height: 16),
                    if (_step == 1) _buildStep1() else _buildStep2(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStep1() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Indica dónde y cuándo estarás fuera. Tu dirección nunca aparece en el mapa público.',
          style: TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 13,
            color: AppColors.textSecondary,
            height: 1.4,
          ),
        ),
        const SizedBox(height: 14),
        SurfaceCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SectionTitle('Datos de la vivienda'),
              const SizedBox(height: 14),
              CpTextField(
                label: 'Nombre de la vivienda *',
                hint: 'Vivienda principal',
                controller: _homeNameController,
                errorText: _homeError,
              ),
              const SizedBox(height: 14),
              CpTextField(
                label: 'Dirección privada *',
                hint: 'Calle, número y sector',
                controller: _addressController,
                errorText: _addressError,
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  Expanded(
                    child: _DateFieldBox(
                      label: 'Fecha de salida *',
                      value: CareParticipationStore.formatShortDate(_departure),
                      onTap: () => _pickDate(isDeparture: true),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _DateFieldBox(
                      label: 'Fecha de regreso *',
                      value: CareParticipationStore.formatShortDate(
                        _returnDate,
                      ),
                      onTap: () => _pickDate(isDeparture: false),
                    ),
                  ),
                ],
              ),
              if (_dateError != null) ...[
                const SizedBox(height: 6),
                Text(
                  _dateError!,
                  style: const TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 11,
                    color: AppColors.danger,
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 14),
        SurfaceCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SectionTitle('Contactos de confianza'),
              const SizedBox(height: 14),
              CpTextField(
                label: 'Teléfono de confianza *',
                hint: '0991234567',
                controller: _trustedPhoneController,
                keyboardType: TextInputType.phone,
                errorText: _trustedPhoneError,
              ),
              const SizedBox(height: 14),
              CpTextField(
                label: 'Otro número (opcional)',
                hint: 'Número alternativo',
                controller: _otherPhoneController,
                keyboardType: TextInputType.phone,
                errorText: _otherPhoneError,
              ),
              const SizedBox(height: 14),
              CpTextField(
                label: 'Notas para la ronda (opcional)',
                hint: 'No incluyas llaves ni códigos',
                controller: _notesController,
                errorText: _notesError,
                minLines: 2,
                maxLines: 3,
                maxLength: 240,
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        SurfaceCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SectionTitle('Permiso de la vivienda'),
              const SizedBox(height: 8),
              Material(
                color: Colors.transparent,
                child: CheckboxListTile(
                  value: _homeConsent,
                  onChanged: (v) => setState(() {
                    _homeConsent = v ?? false;
                    _homeConsentError = null;
                  }),
                  contentPadding: EdgeInsets.zero,
                  controlAffinity: ListTileControlAffinity.leading,
                  activeColor: AppColors.primary,
                  title: const Text(
                    'La vivienda es mía o tengo autorización para registrarla.',
                    style: TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 12,
                      color: AppColors.text,
                      height: 1.4,
                    ),
                  ),
                ),
              ),
              if (_homeConsentError != null)
                Text(
                  _homeConsentError!,
                  style: const TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 11,
                    color: AppColors.danger,
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 18),
        CpPrimaryButton(
          label: 'Continuar al paso 2',
          icon: Icons.arrow_forward_rounded,
          onPressed: _continueToStep2,
        ),
        const SizedBox(height: 10),
        OutlinedActionButton(
          label: 'Cancelar',
          primary: false,
          onPressed: () => AppNavigator.back(context),
        ),
      ],
    );
  }

  Widget _buildStep2() {
    final range = CareParticipationStore.formatDateRange(
      _departure,
      _returnDate,
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text(
          'Revisa los datos y elige quién puede ver el seguimiento privado.',
          style: TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 13,
            color: AppColors.textSecondary,
            height: 1.4,
          ),
        ),
        const SizedBox(height: 14),
        SurfaceCard(
          child: Column(
            children: [
              InfoRow(
                label: 'Vivienda',
                value: _homeNameController.text.trim(),
                showDivider: true,
              ),
              InfoRow(
                label: 'Dirección',
                value: _addressController.text.trim(),
                showDivider: true,
              ),
              InfoRow(label: 'Período', value: range, showDivider: false),
            ],
          ),
        ),
        const SizedBox(height: 14),
        SurfaceCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const SectionTitle('Personas con permiso'),
              const SizedBox(height: 10),
              if (_selectionError != null) ...[
                Text(
                  _selectionError!,
                  style: const TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 12,
                    color: AppColors.danger,
                  ),
                ),
                const SizedBox(height: 8),
              ],
              Material(
                color: Colors.transparent,
                child: CheckboxListTile(
                  value: _includeCoordinator,
                  onChanged: (v) => setState(() {
                    _includeCoordinator = v ?? false;
                    _selectionError = null;
                  }),
                  contentPadding: EdgeInsets.zero,
                  controlAffinity: ListTileControlAffinity.leading,
                  activeColor: AppColors.primary,
                  title: const Text(
                    'Lucía Vega · Coordinadora de vigilancia',
                    style: TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: AppColors.text,
                    ),
                  ),
                  subtitle: const Text(
                    'Responsable de asignar rondas en Sector Jipiro',
                    style: TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 11,
                      color: AppColors.textSecondary,
                    ),
                  ),
                ),
              ),
              const Divider(height: 16, color: AppColors.divider),
              if (_extraContactName == null)
                OutlinedActionButton(
                  label: 'Añadir contacto de confianza',
                  onPressed: _openAddTrustedContactModal,
                )
              else
                Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _extraContactName!,
                            style: const TextStyle(
                              fontFamily: AppFonts.heading,
                              fontSize: 13,
                              fontWeight: FontWeight.w700,
                              color: AppColors.text,
                            ),
                          ),
                          Text(
                            'Contacto de confianza · $_extraContactPhone',
                            style: const TextStyle(
                              fontFamily: AppFonts.body,
                              fontSize: 11,
                              color: AppColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    TextButton(
                      onPressed: () => setState(() {
                        _extraContactName = null;
                        _extraContactPhone = null;
                      }),
                      child: const Text(
                        'Quitar',
                        style: TextStyle(
                          fontFamily: AppFonts.body,
                          fontSize: 12,
                          color: AppColors.danger,
                        ),
                      ),
                    ),
                  ],
                ),
              const SizedBox(height: 10),
              Material(
                color: Colors.transparent,
                child: CheckboxListTile(
                  value: _watchConsent,
                  onChanged: (v) => setState(() {
                    _watchConsent = v ?? false;
                    _watchConsentError = null;
                  }),
                  contentPadding: EdgeInsets.zero,
                  controlAffinity: ListTileControlAffinity.leading,
                  activeColor: AppColors.primary,
                  title: const Text(
                    'Autorizo que las personas seleccionadas consulten este seguimiento.',
                    style: TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 12,
                      color: AppColors.text,
                    ),
                  ),
                ),
              ),
              if (_watchConsentError != null)
                Text(
                  _watchConsentError!,
                  style: const TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 11,
                    color: AppColors.danger,
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        const CpNoticeBanner(
          tone: CpBannerTone.info,
          title: 'Qué pasa al enviar',
          message: 'La solicitud quedará «En revisión». La vigilancia empieza cuando se confirme la asignación.',
        ),
        const SizedBox(height: 18),
        CpPrimaryButton(
          label: 'Enviar solicitud',
          icon: Icons.send_rounded,
          onPressed: _submitWatchRequest,
        ),
        const SizedBox(height: 10),
        OutlinedActionButton(
          label: 'Editar datos',
          primary: false,
          onPressed: () => setState(() => _step = 1),
        ),
      ],
    );
  }
}

class _DateFieldBox extends StatelessWidget {
  final String label;
  final String value;
  final VoidCallback onTap;

  const _DateFieldBox({
    required this.label,
    required this.value,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 12,
            fontWeight: FontWeight.w600,
            color: AppColors.text,
          ),
        ),
        const SizedBox(height: 6),
        GestureDetector(
          onTap: onTap,
          child: Container(
            height: 46,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            decoration: BoxDecoration(
              color: AppColors.white,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: AppColors.border),
            ),
            child: Row(
              children: [
                const Icon(
                  Icons.calendar_today_outlined,
                  size: 16,
                  color: AppColors.primary,
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    value,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontFamily: AppFonts.body,
                      fontSize: 12,
                      fontWeight: FontWeight.w500,
                      color: AppColors.text,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
