import 'package:material_ui/material_ui.dart';

import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import 'common_cards.dart';

/// Estado vacío usado por MOR-MAP-13.
class EmptyStateCard extends StatelessWidget {
  final String title;
  final String message;
  final String actionLabel;
  final VoidCallback? onAction;

  const EmptyStateCard({
    super.key,
    required this.title,
    required this.message,
    required this.actionLabel,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          const Icon(
            Icons.search_off_outlined,
            size: 40,
            color: AppColors.textSecondary,
          ),
          const SizedBox(height: 12),
          Text(title, style: AppTextStyles.strong, textAlign: TextAlign.center),
          const SizedBox(height: 6),
          Text(
            message,
            style: AppTextStyles.helper,
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 12),
          OutlinedActionButton(
            label: actionLabel,
            onPressed: onAction ?? () {},
          ),
        ],
      ),
    );
  }
}
