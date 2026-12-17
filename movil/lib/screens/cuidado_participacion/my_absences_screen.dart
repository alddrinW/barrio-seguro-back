import 'package:material_ui/material_ui.dart';

import '../../data/care_participation_data.dart';
import '../../models/care_participation_models.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/common/empty_state_card.dart';
import '../../widgets/cuidado_participacion/cp_widgets.dart';

class MyAbsencesScreen extends StatelessWidget {
  const MyAbsencesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = CareParticipationStore.instance;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const CpTopBar(title: 'Mis ausencias'),
            Expanded(
              child: AnimatedBuilder(
                animation: store,
                builder: (context, _) {
                  final requests = store.watchRequests;
                  return SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Si vas a salir de casa por varios días, solicita vigilancia privada a la directiva.',
                          style: TextStyle(
                            fontFamily: AppFonts.body,
                            fontSize: 13,
                            color: AppColors.textSecondary,
                            height: 1.4,
                          ),
                        ),
                        const SizedBox(height: 14),
                        CpPrimaryButton(
                          label: 'Registrar ausencia',
                          icon: Icons.add_home_work_outlined,
                          onPressed: () =>
                              AppNavigator.toRegisterAbsence(context),
                        ),
                        const SizedBox(height: 20),
                        const SectionTitle('Mis registros'),
                        const SizedBox(height: 10),
                        if (requests.isEmpty)
                          EmptyStateCard(
                            title: 'Aún no hay ausencias registradas',
                            message:
                                'Cuando registres una ausencia, podrás dar seguimiento aquí.',
                            actionLabel: 'Registrar ausencia',
                            onAction: () =>
                                AppNavigator.toRegisterAbsence(context),
                          )
                        else
                          for (var i = 0; i < requests.length; i++) ...[
                            _AbsenceCard(
                              request: requests[i],
                              onTap: () => AppNavigator.toWatchTracking(
                                context,
                                requestId: requests[i].id,
                              ),
                            ),
                            if (i < requests.length - 1)
                              const SizedBox(height: 10),
                          ],
                        const SizedBox(height: 18),
                        const CpNoticeBanner(
                          tone: CpBannerTone.info,
                          title: 'Tus datos son privados',
                          message:
                              'Solo tú y las personas autorizadas pueden verlos. Puedes retirar el permiso en cualquier momento.',
                        ),
                        const SizedBox(height: 12),
                        OutlinedActionButton(
                          label: 'Ir a Ayuda reservada',
                          onPressed: () => AppNavigator.toPrivateHelp(context),
                        ),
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

class _AbsenceCard extends StatelessWidget {
  final WatchRequest request;
  final VoidCallback onTap;

  const _AbsenceCard({required this.request, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final range = CareParticipationStore.formatDateRange(
      request.departure,
      request.returnDate,
    );
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: SurfaceCard(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Text(
                  request.id,
                  style: const TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textSecondary,
                  ),
                ),
                const Spacer(),
                StatusPill(
                  label: request.status.label,
                  background: request.status.backgroundColor,
                  foreground: request.status.foregroundColor,
                ),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              request.homeName,
              style: const TextStyle(
                fontFamily: AppFonts.heading,
                fontSize: 15,
                fontWeight: FontWeight.w700,
                color: AppColors.text,
              ),
            ),
            const SizedBox(height: 4),
            Text(
              '$range · ${request.sector}',
              style: const TextStyle(
                fontFamily: AppFonts.body,
                fontSize: 12,
                color: AppColors.textSecondary,
              ),
            ),
            const SizedBox(height: 10),
            const Row(
              children: [
                Text(
                  'Ver seguimiento de vigilancia',
                  style: TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: AppColors.primary,
                  ),
                ),
                SizedBox(width: 4),
                Icon(Icons.chevron_right, size: 18, color: AppColors.primary),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
