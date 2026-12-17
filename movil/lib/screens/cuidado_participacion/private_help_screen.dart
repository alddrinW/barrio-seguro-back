import 'package:material_ui/material_ui.dart';

import '../../data/care_participation_data.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/cuidado_participacion/cp_widgets.dart';

class PrivateHelpScreen extends StatefulWidget {
  const PrivateHelpScreen({super.key});

  @override
  State<PrivateHelpScreen> createState() => _PrivateHelpScreenState();
}

class _PrivateHelpScreenState extends State<PrivateHelpScreen> {
  final _scheduleController = TextEditingController();
  String? _selectedType;
  String? _selectedChannel;
  bool _consent = false;

  String? _typeError;
  String? _channelError;
  String? _consentError;

  ({CpBannerTone tone, String title, String message})? _notice;

  @override
  void dispose() {
    _scheduleController.dispose();
    super.dispose();
  }

  Future<void> _reviewRequest() async {
    setState(() {
      _typeError = _selectedType == null
          ? 'Selecciona el tipo de ayuda.'
          : null;
      _channelError = _selectedChannel == null
          ? 'Elige un canal de contacto seguro.'
          : null;
      _consentError = !_consent
          ? 'Autoriza el contacto para poder revisar la solicitud.'
          : null;
    });

    if (_typeError != null || _channelError != null || _consentError != null) {
      return;
    }

    final schedule = _scheduleController.text.trim().isEmpty
        ? 'Sin horario específico'
        : _scheduleController.text.trim();

    final confirmed = await showCpModalSheet<bool>(
      context: context,
      title: 'Revisar solicitud reservada',
      subtitle: 'Tu nombre, dirección y motivo no se publican ni aparecen en el mapa.',
      builder: (sheetContext) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SurfaceCard(
            child: Column(
              children: [
                InfoRow(
                  label: 'Tipo de ayuda',
                  value: _selectedType!,
                  showDivider: true,
                ),
                InfoRow(
                  label: 'Contacto seguro',
                  value: _selectedChannel!,
                  showDivider: true,
                ),
                InfoRow(label: 'Horario', value: schedule, showDivider: false),
              ],
            ),
          ),
          const SizedBox(height: 16),
          CpPrimaryButton(
            label: 'Enviar solicitud reservada',
            icon: Icons.lock_outline_rounded,
            onPressed: () => Navigator.of(sheetContext).pop(true),
          ),
          const SizedBox(height: 10),
          OutlinedActionButton(
            label: 'Volver a editar',
            primary: false,
            onPressed: () => Navigator.of(sheetContext).pop(false),
          ),
        ],
      ),
    );

    if (confirmed != true || !mounted) return;
    CareParticipationStore.instance.submitHelpRequest(
      typeLabel: _selectedType!,
      channelLabel: _selectedChannel!,
      schedule: schedule,
    );
    setState(() {
      _notice = (
        tone: CpBannerTone.success,
        title: 'Solicitud reservada registrada',
        message: 'Solo la persona autorizada podrá verla y contactarte por el canal elegido.',
      );
    });
  }

  Future<void> _confirmRevoke() async {
    final confirm = await showCpModalSheet<bool>(
      context: context,
      title: 'Retirar permiso',
      subtitle:
          'La solicitud dejará de compartir el permiso de contacto autorizado.',
      builder: (sheetContext) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          CpPrimaryButton.danger(
            label: 'Confirmar retiro de permiso',
            onPressed: () => Navigator.of(sheetContext).pop(true),
          ),
          const SizedBox(height: 10),
          OutlinedActionButton(
            label: 'Cancelar',
            primary: false,
            onPressed: () => Navigator.of(sheetContext).pop(false),
          ),
        ],
      ),
    );

    if (confirm != true || !mounted) return;
    CareParticipationStore.instance.revokeHelpPermission();
    setState(() {
      _notice = (
        tone: CpBannerTone.warning,
        title: 'Permiso retirado',
        message: 'Tu solicitud reservada ya no tiene permiso activo.',
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final store = CareParticipationStore.instance;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const CpTopBar(title: 'Ayuda reservada'),
            Expanded(
              child: AnimatedBuilder(
                animation: store,
                builder: (context, _) {
                  final record = store.lastHelpRecord;
                  return SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Cuéntanos qué ayuda necesitas y cómo es seguro contactarte.',
                          style: TextStyle(
                            fontFamily: AppFonts.body,
                            fontSize: 13,
                            color: AppColors.textSecondary,
                            height: 1.4,
                          ),
                        ),
                        const SizedBox(height: 14),
                        if (_notice != null) ...[
                          CpNoticeBanner(
                            tone: _notice!.tone,
                            title: _notice!.title,
                            message: _notice!.message,
                            onDismiss: () => setState(() => _notice = null),
                          ),
                          const SizedBox(height: 14),
                        ],
                        const CpNoticeBanner(
                          tone: CpBannerTone.info,
                          title: 'Tu solicitud no es pública',
                          message: 'No publicamos tu nombre, dirección ni motivo. Si hay peligro inmediato, llama al 911.',
                        ),
                        const SizedBox(height: 16),
                        SurfaceCard(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const SectionTitle('Datos para pedir ayuda'),
                              const SizedBox(height: 14),
                              CpSelectField<String>(
                                label: 'Tipo de ayuda *',
                                value: _selectedType,
                                hint: 'Elige un tipo de ayuda',
                                options: CareParticipationStore.helpTypes,
                                labelBuilder: (item) => item,
                                errorText: _typeError,
                                onChanged: (value) => setState(() {
                                  _selectedType = value;
                                  _typeError = null;
                                }),
                              ),
                              const SizedBox(height: 14),
                              CpSelectField<String>(
                                label: 'Contacto seguro *',
                                value: _selectedChannel,
                                hint: 'Elige un medio seguro',
                                options: CareParticipationStore.helpChannels,
                                labelBuilder: (item) => item,
                                errorText: _channelError,
                                onChanged: (value) => setState(() {
                                  _selectedChannel = value;
                                  _channelError = null;
                                }),
                              ),
                              const SizedBox(height: 14),
                              CpTextField(
                                label: 'Horario seguro (opcional)',
                                hint: 'Indica cuándo es seguro contactarte',
                                controller: _scheduleController,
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
                              const SectionTitle('Tu permiso'),
                              const SizedBox(height: 8),
                              Material(
                                color: Colors.transparent,
                                child: CheckboxListTile(
                                  value: _consent,
                                  onChanged: (v) => setState(() {
                                    _consent = v ?? false;
                                    _consentError = null;
                                  }),
                                  contentPadding: EdgeInsets.zero,
                                  controlAffinity:
                                      ListTileControlAffinity.leading,
                                  activeColor: AppColors.primary,
                                  title: const Text(
                                    'Permito que la persona asignada lea mi solicitud y me contacte por esta vía. Puedes retirar el permiso.',
                                    style: TextStyle(
                                      fontFamily: AppFonts.body,
                                      fontSize: 12,
                                      color: AppColors.text,
                                      height: 1.4,
                                    ),
                                  ),
                                ),
                              ),
                              if (_consentError != null)
                                Padding(
                                  padding: const EdgeInsets.only(top: 4),
                                  child: Text(
                                    _consentError!,
                                    style: const TextStyle(
                                      fontFamily: AppFonts.body,
                                      fontSize: 11,
                                      color: AppColors.danger,
                                    ),
                                  ),
                                ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 16),
                        CpPrimaryButton(
                          label: 'Revisar solicitud',
                          icon: Icons.verified_user_outlined,
                          onPressed: _reviewRequest,
                        ),
                        const SizedBox(height: 10),
                        OutlinedActionButton(
                          label: 'Ir a ECU 911',
                          onPressed: () => AppNavigator.toEcu911(context),
                        ),
                        if (record != null) ...[
                          const SizedBox(height: 18),
                          SurfaceCard(
                            padding: const EdgeInsets.all(16),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Text(
                                      record.id,
                                      style: const TextStyle(
                                        fontFamily: AppFonts.heading,
                                        fontSize: 15,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.text,
                                      ),
                                    ),
                                    const Spacer(),
                                    StatusPill(
                                      label: record.permissionActive
                                          ? 'Recibida'
                                          : 'Permiso retirado',
                                      background: record.permissionActive
                                          ? AppColors.successSoft
                                          : AppColors.warningSoft,
                                      foreground: record.permissionActive
                                          ? AppColors.success
                                          : AppColors.warningText,
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                Text(
                                  '${record.typeLabel} · ${record.channelLabel} · ${record.schedule}',
                                  style: const TextStyle(
                                    fontFamily: AppFonts.body,
                                    fontSize: 12,
                                    color: AppColors.textSecondary,
                                    height: 1.4,
                                  ),
                                ),
                                if (record.permissionActive) ...[
                                  const SizedBox(height: 12),
                                  OutlinedActionButton(
                                    label: 'Retirar permiso',
                                    primary: false,
                                    onPressed: _confirmRevoke,
                                  ),
                                ],
                              ],
                            ),
                          ),
                        ],
                      ],
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}
