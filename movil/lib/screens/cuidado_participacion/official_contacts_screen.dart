import 'package:material_ui/material_ui.dart';

import '../../data/care_participation_data.dart';
import '../../models/care_participation_models.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/cuidado_participacion/cp_widgets.dart';
import 'ecu_911_screen.dart';

class OfficialContactsScreen extends StatelessWidget {
  const OfficialContactsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const CpTopBar(title: 'Contactos oficiales'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Encuentra ayuda oficial y canales verificados según lo que necesites.',
                      style: TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 13,
                        color: AppColors.textSecondary,
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 16),
                    _buildEcu911Banner(context),
                    const SizedBox(height: 20),
                    const SectionTitle('Instituciones y directiva'),
                    const SizedBox(height: 10),
                    SurfaceCard(
                      child: Column(
                        children: [
                          for (var i = 0;
                              i < CareParticipationStore.officialContacts.length;
                              i++) ...[
                            _OfficialContactRow(
                              item: CareParticipationStore.officialContacts[i],
                              onTap: () => _showChannelInfo(
                                context,
                                CareParticipationStore.officialContacts[i],
                              ),
                            ),
                            if (i <
                                CareParticipationStore.officialContacts.length -
                                    1)
                              const Divider(
                                height: 1,
                                thickness: 1,
                                indent: 16,
                                endIndent: 16,
                                color: AppColors.divider,
                              ),
                          ],
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),
                    const CpNoticeBanner(
                      tone: CpBannerTone.info,
                      title: '¿Necesitas orientación confidencial?',
                      message:
                          'Si no es una emergencia inmediata pero necesitas apoyo reservado, usa el canal privado.',
                    ),
                    const SizedBox(height: 12),
                    OutlinedActionButton(
                      label: 'Ir a Ayuda reservada',
                      onPressed: () => AppNavigator.toPrivateHelp(context),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildEcu911Banner(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.dangerSoft,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFFF3C5C0)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                decoration: BoxDecoration(
                  color: AppColors.danger,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Text(
                  'ECU 911',
                  style: TextStyle(
                    fontFamily: AppFonts.heading,
                    fontSize: 13,
                    fontWeight: FontWeight.w700,
                    color: AppColors.white,
                  ),
                ),
              ),
              const SizedBox(width: 10),
              const Expanded(
                child: Text(
                  'Peligro inmediato',
                  style: TextStyle(
                    fontFamily: AppFonts.heading,
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: AppColors.text,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          const Text(
            'Si estás en riesgo inmediato, llama al 911. Un aviso comunitario no reemplaza la llamada de emergencia.',
            style: TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 12,
              color: AppColors.text,
              height: 1.4,
            ),
          ),
          const SizedBox(height: 12),
          CpPrimaryButton.danger(
            label: 'Ver ECU 911',
            icon: Icons.call_rounded,
            onPressed: () => showEcu911Modal(context),
          ),
        ],
      ),
    );
  }

  void _showChannelInfo(BuildContext context, OfficialContactItem item) {
    showCpModalSheet<void>(
      context: context,
      title: item.name,
      subtitle: item.detail,
      builder: (sheetContext) => Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SurfaceCard(
            child: Column(
              children: [
                InfoRow(label: 'Entidad', value: item.name, showDivider: true),
                InfoRow(label: 'Cobertura', value: item.detail, showDivider: true),
                InfoRow(label: 'Canal', value: item.channel, showDivider: false),
              ],
            ),
          ),
          const SizedBox(height: 16),
          OutlinedActionButton(
            label: 'Cerrar',
            primary: false,
            onPressed: () => Navigator.of(sheetContext).pop(),
          ),
        ],
      ),
    );
  }
}

class _OfficialContactRow extends StatelessWidget {
  final OfficialContactItem item;
  final VoidCallback onTap;

  const _OfficialContactRow({
    required this.item,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: IconListTile(
        icon: item.icon,
        title: item.name,
        subtitle: item.detail,
        showDivider: false,
      ),
    );
  }
}
