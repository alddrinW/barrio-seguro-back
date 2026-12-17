import 'package:material_ui/material_ui.dart';

import '../../data/security_mock_data.dart';
import '../../models/security_models.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/common/empty_state_card.dart';
import '../../widgets/seguridad/security_widgets.dart';
import 'security_modals.dart';

class PendingReportsScreen extends StatefulWidget {
  const PendingReportsScreen({super.key});

  @override
  State<PendingReportsScreen> createState() => _PendingReportsScreenState();
}

class _PendingReportsScreenState extends State<PendingReportsScreen> {
  final _searchController = TextEditingController();
  late List<PendingReport> _reports;
  ReportValidationStatus? _selectedStatus;
  ({SecurityBannerTone tone, String title, String message})? _feedback;

  static const _filterChips = <(ReportValidationStatus?, String)>[
    (null, 'Todos'),
    (ReportValidationStatus.porValidar, 'Por validar'),
    (ReportValidationStatus.enRevision, 'En revisión'),
    (ReportValidationStatus.validado, 'Validados'),
    (ReportValidationStatus.derivado, 'Derivados'),
  ];

  @override
  void initState() {
    super.initState();
    _reports = SecurityMockData.initialReports();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  List<PendingReport> get _filteredReports {
    final query = _searchController.text.trim().toLowerCase();
    return _reports.where((report) {
      final matchesStatus =
          _selectedStatus == null || report.status == _selectedStatus;
      final matchesQuery = query.isEmpty ||
          report.id.toLowerCase().contains(query) ||
          report.title.toLowerCase().contains(query) ||
          report.sector.toLowerCase().contains(query) ||
          report.category.toLowerCase().contains(query);
      return matchesStatus && matchesQuery;
    }).toList();
  }

  Future<void> _openReview(PendingReport report) async {
    final result = await showReviewReportModal(
      context: context,
      report: report,
    );
    if (result == null || !mounted) return;

    if (result.openDerive) {
      await _openDerive(report);
      return;
    }

    final updated = report.copyWith(
      status: result.decision,
      validationNote: result.observation.isEmpty ? null : result.observation,
    );
    _replaceReport(
      updated,
      tone: result.decision == ReportValidationStatus.descartado
          ? SecurityBannerTone.warning
          : SecurityBannerTone.success,
      title: 'Reporte actualizado',
      message: '${updated.id} pasó a estado «${updated.status.label}».',
    );
  }

  Future<void> _openDerive(PendingReport report) async {
    final result = await showDeriveReportModal(
      context: context,
      report: report,
    );
    if (result == null || !mounted) return;

    final updated = report.copyWith(
      status: ReportValidationStatus.derivado,
      priority: result.priority,
      derivedInstitution: result.institution,
      validationNote: result.reason,
    );
    _replaceReport(
      updated,
      tone: SecurityBannerTone.info,
      title: 'Reporte derivado',
      message:
          '${updated.id} fue enviado a ${result.institution} con prioridad ${result.priority}.',
    );
  }

  void _replaceReport(
    PendingReport updated, {
    required SecurityBannerTone tone,
    required String title,
    required String message,
  }) {
    setState(() {
      _reports = [
        for (final item in _reports) item.id == updated.id ? updated : item,
      ];
      _feedback = (tone: tone, title: title, message: message);
    });
  }

  void _clearFilters() {
    setState(() {
      _searchController.clear();
      _selectedStatus = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _filteredReports;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const ModuleTopBar(title: 'Reportes por validar'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Prioriza reportes comunitarios antes de publicarlos como avisos o derivarlos.',
                      style: TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 13,
                        color: AppColors.textSecondary,
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 14),
                    _buildSearchBar(),
                    const SizedBox(height: 12),
                    _buildFilterChips(),
                    const SizedBox(height: 14),
                    if (_feedback != null) ...[
                      SecurityNoticeBanner(
                        tone: _feedback!.tone,
                        title: _feedback!.title,
                        message: _feedback!.message,
                        onDismiss: () => setState(() => _feedback = null),
                      ),
                      const SizedBox(height: 14),
                    ],
                    SectionTitle(
                      '${filtered.length} ${filtered.length == 1 ? 'reporte' : 'reportes'}',
                    ),
                    const SizedBox(height: 10),
                    if (filtered.isEmpty)
                      EmptyStateCard(
                        title: 'Sin reportes coincidentes',
                        message:
                            'No encontramos reportes con el criterio o estado seleccionado.',
                        actionLabel: 'Limpiar filtros',
                        onAction: _clearFilters,
                      )
                    else
                      for (var i = 0; i < filtered.length; i++) ...[
                        _ReportValidationCard(
                          report: filtered[i],
                          onReview: () => _openReview(filtered[i]),
                          onDerive: () => _openDerive(filtered[i]),
                        ),
                        if (i < filtered.length - 1) const SizedBox(height: 12),
                      ],
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSearchBar() {
    return TextField(
      controller: _searchController,
      onChanged: (_) => setState(() {}),
      style: const TextStyle(
        fontFamily: AppFonts.body,
        fontSize: 13,
        color: AppColors.text,
      ),
      decoration: InputDecoration(
        hintText: 'Buscar por código, reporte o sector',
        hintStyle: const TextStyle(
          fontFamily: AppFonts.body,
          fontSize: 12,
          color: AppColors.textSecondary,
        ),
        prefixIcon: const Icon(Icons.search, color: AppColors.textSecondary),
        suffixIcon: _searchController.text.isNotEmpty
            ? IconButton(
                onPressed: () {
                  _searchController.clear();
                  setState(() {});
                },
                icon: const Icon(Icons.close, size: 18, color: AppColors.textSecondary),
              )
            : null,
        filled: true,
        fillColor: AppColors.white,
        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: AppColors.border),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(10),
          borderSide: const BorderSide(color: AppColors.primary, width: 1.5),
        ),
      ),
    );
  }

  Widget _buildFilterChips() {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        children: [
          for (var i = 0; i < _filterChips.length; i++) ...[
            if (i > 0) const SizedBox(width: 8),
            GestureDetector(
              onTap: () => setState(() => _selectedStatus = _filterChips[i].$1),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 9),
                decoration: BoxDecoration(
                  color: _selectedStatus == _filterChips[i].$1
                      ? AppColors.primarySoft
                      : AppColors.white,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(
                    color: _selectedStatus == _filterChips[i].$1
                        ? AppColors.primary
                        : AppColors.border,
                    width: _selectedStatus == _filterChips[i].$1 ? 1.5 : 1,
                  ),
                ),
                child: Text(
                  _filterChips[i].$2,
                  style: TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 12,
                    fontWeight: _selectedStatus == _filterChips[i].$1
                        ? FontWeight.w600
                        : FontWeight.w400,
                    color: _selectedStatus == _filterChips[i].$1
                        ? AppColors.primary
                        : AppColors.text,
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _ReportValidationCard extends StatelessWidget {
  final PendingReport report;
  final VoidCallback onReview;
  final VoidCallback onDerive;

  const _ReportValidationCard({
    required this.report,
    required this.onReview,
    required this.onDerive,
  });

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Text(
                '${report.id} · ${report.category}',
                style: const TextStyle(
                  fontFamily: AppFonts.body,
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textSecondary,
                ),
              ),
              const Spacer(),
              StatusPill(
                label: report.status.label,
                background: report.status.backgroundColor,
                foreground: report.status.foregroundColor,
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            report.title,
            style: const TextStyle(
              fontFamily: AppFonts.heading,
              fontSize: 15,
              fontWeight: FontWeight.w700,
              color: AppColors.text,
              height: 1.25,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            '${report.sector} · ${report.dateLabel}',
            style: const TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 12,
              color: AppColors.textSecondary,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            report.description,
            style: const TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 12,
              color: AppColors.text,
              height: 1.4,
            ),
          ),
          if (report.derivedInstitution != null) ...[
            const SizedBox(height: 10),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
              decoration: BoxDecoration(
                color: AppColors.primarySoft,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text(
                'Derivado a: ${report.derivedInstitution} · Prioridad ${report.priority}',
                style: const TextStyle(
                  fontFamily: AppFonts.body,
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: AppColors.primary,
                ),
              ),
            ),
          ] else if (report.validationNote != null) ...[
            const SizedBox(height: 10),
            Text(
              'Nota: ${report.validationNote}',
              style: const TextStyle(
                fontFamily: AppFonts.body,
                fontSize: 11,
                fontWeight: FontWeight.w500,
                color: AppColors.textSecondary,
              ),
            ),
          ],
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: SizedBox(
                  height: 42,
                  child: ElevatedButton(
                    onPressed: onReview,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.primary,
                      foregroundColor: AppColors.white,
                      elevation: 0,
                      shadowColor: Colors.transparent,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                      textStyle: const TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    child: const Text('Revisar reporte'),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: SizedBox(
                  height: 42,
                  child: OutlinedButton(
                    onPressed: onDerive,
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.primary,
                      side: const BorderSide(color: AppColors.primary, width: 1.5),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                      textStyle: const TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    child: const Text('Derivar reporte'),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
