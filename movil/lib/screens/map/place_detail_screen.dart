import 'package:material_ui/material_ui.dart';

import '../../data/place_details.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/layout/app_bottom_nav.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/map/jipiro_map.dart';

/// Pantalla de detalle compartida por MOR-MAP-06 a MOR-MAP-11.
/// El SVG decide los datos; la estructura es idÃ©ntica en los seis casos.
class PlaceDetailScreen extends StatelessWidget {
  final String placeId;

  const PlaceDetailScreen({super.key, required this.placeId});

  @override
  Widget build(BuildContext context) {
    final place = PlaceDetails.byId(placeId);

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            _buildTopBar(context, place.appBarTitle),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const JipiroMap(
                      height: 170,
                      greenTop: 70,
                      markers: [JipiroMarker.place(top: 70)],
                    ),
                    const SizedBox(height: 16),
                    _buildTitleBlock(place),
                    const SizedBox(height: 12),
                    _buildNotice(place),
                    const SizedBox(height: 16),
                    InfoSection(
                      rows: [
                        for (final entry in place.info.asMap().entries)
                          InfoRow(
                            label: entry.value.label,
                            value: entry.value.value,
                            showDivider: entry.key < place.info.length - 1,
                          ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    OutlinedActionButton(
                      label: place.actionLabel,
                      onPressed: () => UiFeedback.showInDevelopment(context, place.actionLabel),
                    ),
                  ],
                ),
              ),
            ),
            const AppBottomNav(active: AppNavItem.map),
          ],
        ),
      ),
    );
  }

  Widget _buildTopBar(BuildContext context, String title) {
    return Container(
      height: 56,
      padding: const EdgeInsets.symmetric(horizontal: 8),
      decoration: const BoxDecoration(
        color: AppColors.white,
        border: Border(bottom: BorderSide(color: AppColors.border, width: 1)),
      ),
      child: Row(
        children: [
          IconButton(
            onPressed: () => AppNavigator.back(context),
            icon: const Icon(Icons.arrow_back, color: AppColors.text, size: 22),
            padding: EdgeInsets.zero,
            constraints: const BoxConstraints(minWidth: 40, minHeight: 40),
          ),
          const SizedBox(width: 4),
          Expanded(
            child: Text(
              title,
              style: const TextStyle(
                fontFamily: AppFonts.heading,
                fontSize: 16,
                fontWeight: FontWeight.w700,
                color: AppColors.text,
                height: 1.2,
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTitleBlock(PlaceDetailData place) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Text(
                place.title,
                style: const TextStyle(
                  fontFamily: AppFonts.heading,
                  fontSize: 22,
                  fontWeight: FontWeight.w700,
                  color: AppColors.text,
                  height: 1.2,
                ),
              ),
            ),
            for (final badge in place.badges) ...[
              SizedBox(width: badge.gapBefore),
              StatusPill(
                label: badge.label,
                background: badge.background,
                foreground: badge.foreground,
              ),
            ],
          ],
        ),
        const SizedBox(height: 6),
        Text(
          place.subtitle,
          style: const TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 13,
            fontWeight: FontWeight.w400,
            color: AppColors.textSecondary,
            height: 1.3,
          ),
        ),
      ],
    );
  }

  Widget _buildNotice(PlaceDetailData place) {
    final warning = place.noticeStyle == PlaceNoticeStyle.warning;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: warning ? AppColors.warningSoft : AppColors.primarySoft,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: warning ? AppColors.warningBorder : AppColors.border,
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 24,
            height: 24,
            decoration: BoxDecoration(
              color: warning ? AppColors.warningText : AppColors.primary,
              shape: BoxShape.circle,
            ),
            alignment: Alignment.center,
            child: Text(
              warning ? '!' : 'i',
              style: const TextStyle(
                fontFamily: AppFonts.body,
                fontSize: 13,
                fontWeight: FontWeight.w700,
                color: AppColors.white,
                height: 1,
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              place.notice,
              style: TextStyle(
                fontFamily: AppFonts.body,
                fontSize: 12,
                fontWeight: FontWeight.w400,
                color: warning ? AppColors.warningText : AppColors.text,
                height: 1.4,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
