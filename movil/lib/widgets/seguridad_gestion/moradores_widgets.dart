import 'package:material_ui/material_ui.dart';

import '../../models/seguridad_gestion_models.dart';
import '../../theme/app_text_styles.dart';
import '../common/common_cards.dart';
import '../ui_kit/bs_button.dart';
import '../ui_kit/bs_feedback.dart';
import '../ui_kit/bs_form_controls.dart';

BsTone residentRequestTone(ResidentRequestStatus status) {
  switch (status) {
    case ResidentRequestStatus.pendiente:
      return BsTone.warning;
    case ResidentRequestStatus.aprobado:
      return BsTone.success;
    case ResidentRequestStatus.rechazado:
      return BsTone.error;
  }
}

String formatMoradorDate(DateTime d) {
  const months = [
    'ene',
    'feb',
    'mar',
    'abr',
    'may',
    'jun',
    'jul',
    'ago',
    'sep',
    'oct',
    'nov',
    'dic',
  ];
  return '${d.day} ${months[d.month - 1]} ${d.year}';
}

/// Tarjeta de filtros de "Validar moradores" (Estado, Verificación, Sector, Familia).
class ResidentFiltersCard extends StatelessWidget {
  final ResidentRequestStatus? status;
  final VerificationState? verification;
  final String? sector;
  final bool? hasFamily;
  final ValueChanged<ResidentRequestStatus?> onStatusChanged;
  final ValueChanged<VerificationState?> onVerificationChanged;
  final ValueChanged<String?> onSectorChanged;
  final ValueChanged<bool?> onFamilyChanged;
  final VoidCallback onApply;
  final VoidCallback onClear;

  const ResidentFiltersCard({
    super.key,
    required this.status,
    required this.verification,
    required this.sector,
    required this.hasFamily,
    required this.onStatusChanged,
    required this.onVerificationChanged,
    required this.onSectorChanged,
    required this.onFamilyChanged,
    required this.onApply,
    required this.onClear,
  });

  @override
  Widget build(BuildContext context) {
    final largeText = MediaQuery.textScalerOf(context).scale(1) > 1.3;
    final statusField = BsSelect<ResidentRequestStatus?>(
      key: const Key('moradores-filter-status'),
      label: 'Estado',
      value: status,
      options: const [null, ...ResidentRequestStatus.values],
      optionLabel: (s) => s?.filterLabel ?? 'Todos',
      onChanged: onStatusChanged,
    );
    final verificationField = BsSelect<VerificationState?>(
      key: const Key('moradores-filter-verification'),
      label: 'Verificación',
      value: verification,
      options: const [null, ...VerificationState.values],
      optionLabel: (v) => v?.label ?? 'Todas',
      onChanged: onVerificationChanged,
    );
    final sectorField = BsSelect<String?>(
      key: const Key('moradores-filter-sector'),
      label: 'Sector',
      value: sector,
      options: const [null, ...residentSectors],
      optionLabel: (s) => s ?? 'Todos',
      onChanged: onSectorChanged,
    );
    final familyField = BsSelect<bool?>(
      key: const Key('moradores-filter-family'),
      label: 'Familia',
      value: hasFamily,
      options: const [null, true, false],
      optionLabel: (f) => switch (f) {
        null => 'Todas',
        true => 'Con familia',
        false => 'Sin familia',
      },
      onChanged: onFamilyChanged,
    );

    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: const Text('Filtros', style: AppTextStyles.section),
          ),
          const SizedBox(height: 12),
          if (largeText) ...[
            statusField,
            const SizedBox(height: 12),
            verificationField,
            const SizedBox(height: 12),
            sectorField,
            const SizedBox(height: 12),
            familyField,
          ] else ...[
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(child: statusField),
                const SizedBox(width: 12),
                Expanded(child: verificationField),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(child: sectorField),
                const SizedBox(width: 12),
                Expanded(child: familyField),
              ],
            ),
          ],
          const SizedBox(height: 16),
          BsButton(label: 'Aplicar filtros', onPressed: onApply),
          const SizedBox(height: 6),
          BsButton.text(label: 'Limpiar filtros', onPressed: onClear),
        ],
      ),
    );
  }
}

/// Tarjeta de solicitud de morador en "Validar moradores".
class ResidentRequestCard extends StatelessWidget {
  final ResidentRequest request;
  final VoidCallback onReview;

  const ResidentRequestCard({
    super.key,
    required this.request,
    required this.onReview,
  });

  @override
  Widget build(BuildContext context) {
    final meta = '${request.email} · ${formatMoradorDate(request.createdAt)}';
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            request.fullName,
            style: AppTextStyles.strong.copyWith(fontSize: 15),
          ),
          const SizedBox(height: 4),
          Text(meta, style: AppTextStyles.secondary),
          const SizedBox(height: 8),
          Align(
            alignment: Alignment.centerLeft,
            child: BsStatusChip(
              label: request.status.cardLabel,
              tone: residentRequestTone(request.status),
            ),
          ),
          const SizedBox(height: 12),
          BsButton.outline(
            label: 'Revisar solicitud',
            semanticLabel: 'Revisar solicitud de ${request.fullName}',
            onPressed: onReview,
          ),
        ],
      ),
    );
  }
}

/// Tarjeta de paginación inferior de "Validar moradores".
class MoradoresPaginationCard extends StatelessWidget {
  final int from;
  final int to;
  final int total;
  final int page;
  final int pageCount;
  final VoidCallback? onPrevious;
  final VoidCallback? onNext;

  const MoradoresPaginationCard({
    super.key,
    required this.from,
    required this.to,
    required this.total,
    required this.page,
    required this.pageCount,
    required this.onPrevious,
    required this.onNext,
  });

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            liveRegion: true,
            child: Text(
              'Mostrando $from–$to de $total solicitudes',
              style: AppTextStyles.secondary,
            ),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Text('$page de $pageCount', style: AppTextStyles.strong),
              const SizedBox(width: 12),
              if (onPrevious != null) ...[
                Expanded(
                  child: BsButton.outline(
                    label: 'Anterior',
                    onPressed: onPrevious,
                  ),
                ),
                const SizedBox(width: 8),
              ],
              Expanded(
                child: BsButton.outline(label: 'Siguiente', onPressed: onNext),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
