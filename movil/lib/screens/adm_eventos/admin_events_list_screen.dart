import 'package:material_ui/material_ui.dart';

import '../../data/admin_events_mock_data.dart';
import '../../models/admin_event_models.dart';
import '../../navigation/app_routes.dart';
import '../../theme/app_colors.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/common/empty_state_card.dart';

class AdminEventsListScreen extends StatefulWidget {
  const AdminEventsListScreen({super.key});

  @override
  State<AdminEventsListScreen> createState() => _AdminEventsListScreenState();
}

class _AdminEventsListScreenState extends State<AdminEventsListScreen> {
  final _searchController = TextEditingController();
  late final List<AdminEventItem> _allEvents;
  AdminEventType? _selectedType;
  AdminEventStatus? _selectedStatus;
  String? _selectedMonth;

  @override
  void initState() {
    super.initState();
    _allEvents = AdminEventsMockData.events();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  bool get _hasActiveFilters =>
      _searchController.text.trim().isNotEmpty ||
      _selectedType != null ||
      _selectedStatus != null ||
      _selectedMonth != null;

  List<AdminEventItem> get _filteredEvents {
    final query = _searchController.text.trim().toLowerCase();
    return _allEvents.where((event) {
      final matchesQuery = query.isEmpty ||
          event.id.toLowerCase().contains(query) ||
          event.title.toLowerCase().contains(query) ||
          event.address.toLowerCase().contains(query) ||
          event.organizer.toLowerCase().contains(query);
      final matchesType = _selectedType == null || event.type == _selectedType;
      final matchesStatus =
          _selectedStatus == null || event.status == _selectedStatus;
      final matchesMonth =
          _selectedMonth == null || event.monthKey == _selectedMonth;
      return matchesQuery && matchesType && matchesStatus && matchesMonth;
    }).toList();
  }

  void _clearFilters() {
    setState(() {
      _searchController.clear();
      _selectedType = null;
      _selectedStatus = null;
      _selectedMonth = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _filteredEvents;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            _buildTopBar(context),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Consulta y filtra las convocatorias, mingas y asambleas del barrio.',
                      style: TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 13,
                        color: AppColors.textSecondary,
                        height: 1.4,
                      ),
                    ),
                    const SizedBox(height: 14),
                    _buildSearchBar(),
                    const SizedBox(height: 14),
                    _buildFiltersCard(),
                    const SizedBox(height: 16),
                    Row(
                      children: [
                        Expanded(
                          child: SectionTitle(
                            '${filtered.length} ${filtered.length == 1 ? 'evento' : 'eventos'}',
                          ),
                        ),
                        if (_hasActiveFilters)
                          GestureDetector(
                            onTap: _clearFilters,
                            child: const Text(
                              'Limpiar filtros',
                              style: TextStyle(
                                fontFamily: AppFonts.body,
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                                color: AppColors.primary,
                              ),
                            ),
                          ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    if (filtered.isEmpty)
                      EmptyStateCard(
                        title: 'No encontramos eventos con estos filtros',
                        message:
                            'Prueba limpiando la búsqueda o seleccionando otro tipo, estado o mes.',
                        actionLabel: 'Limpiar filtros',
                        onAction: _clearFilters,
                      )
                    else
                      for (var i = 0; i < filtered.length; i++) ...[
                        _AdminEventCard(event: filtered[i]),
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

  Widget _buildTopBar(BuildContext context) {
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
            tooltip: 'Volver',
          ),
          const SizedBox(width: 4),
          const Expanded(
            child: Text(
              'Eventos administrativos',
              style: TextStyle(
                fontFamily: AppFonts.heading,
                fontSize: 16,
                fontWeight: FontWeight.w700,
                color: AppColors.text,
              ),
            ),
          ),
        ],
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
        hintText: 'Buscar por título, lugar u organizador',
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
                icon: const Icon(
                  Icons.close,
                  size: 18,
                  color: AppColors.textSecondary,
                ),
              )
            : null,
        filled: true,
        fillColor: AppColors.white,
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 14,
          vertical: 12,
        ),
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

  Widget _buildFiltersCard() {
    return SurfaceCard(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const FilterSectionLabel('Tipo de evento'),
          const SizedBox(height: 8),
          _buildTypeChips(),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: _FilterDropdown<AdminEventStatus?>(
                  label: 'Estado',
                  value: _selectedStatus,
                  options: [null, ...AdminEventStatus.values],
                  labelBuilder: (item) => item?.label ?? 'Todos',
                  onChanged: (value) => setState(() => _selectedStatus = value),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: _FilterDropdown<String?>(
                  label: 'Mes',
                  value: _selectedMonth,
                  options: [
                    for (final m in AdminEventsMockData.monthFilters) m.$1,
                  ],
                  labelBuilder: (value) {
                    for (final m in AdminEventsMockData.monthFilters) {
                      if (m.$1 == value) return m.$2;
                    }
                    return 'Todos los meses';
                  },
                  onChanged: (value) => setState(() => _selectedMonth = value),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildTypeChips() {
    final options = <(AdminEventType?, String)>[
      (null, 'Todos'),
      for (final type in AdminEventType.values) (type, type.label),
    ];

    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        children: [
          for (var i = 0; i < options.length; i++) ...[
            if (i > 0) const SizedBox(width: 8),
            GestureDetector(
              onTap: () => setState(() => _selectedType = options[i].$1),
              child: Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12,
                  vertical: 8,
                ),
                decoration: BoxDecoration(
                  color: _selectedType == options[i].$1
                      ? AppColors.primarySoft
                      : AppColors.white,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(
                    color: _selectedType == options[i].$1
                        ? AppColors.primary
                        : AppColors.border,
                    width: _selectedType == options[i].$1 ? 1.5 : 1,
                  ),
                ),
                child: Text(
                  options[i].$2,
                  style: TextStyle(
                    fontFamily: AppFonts.body,
                    fontSize: 12,
                    fontWeight: _selectedType == options[i].$1
                        ? FontWeight.w600
                        : FontWeight.w400,
                    color: _selectedType == options[i].$1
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

class _FilterDropdown<T> extends StatelessWidget {
  final String label;
  final T value;
  final List<T> options;
  final String Function(T) labelBuilder;
  final ValueChanged<T?> onChanged;

  const _FilterDropdown({
    required this.label,
    required this.value,
    required this.options,
    required this.labelBuilder,
    required this.onChanged,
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
            fontSize: 11,
            fontWeight: FontWeight.w600,
            color: AppColors.textSecondary,
          ),
        ),
        const SizedBox(height: 6),
        DropdownButtonFormField<T>(
          initialValue: value,
          isExpanded: true,
          icon: const Icon(
            Icons.keyboard_arrow_down_rounded,
            size: 18,
            color: AppColors.textSecondary,
          ),
          decoration: InputDecoration(
            filled: true,
            fillColor: AppColors.white,
            contentPadding: const EdgeInsets.symmetric(
              horizontal: 10,
              vertical: 10,
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: const BorderSide(color: AppColors.border),
            ),
            focusedBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(10),
              borderSide: const BorderSide(color: AppColors.primary, width: 1.5),
            ),
          ),
          style: const TextStyle(
            fontFamily: AppFonts.body,
            fontSize: 12,
            fontWeight: FontWeight.w500,
            color: AppColors.text,
          ),
          items: [
            for (final option in options)
              DropdownMenuItem<T>(
                value: option,
                child: Text(
                  labelBuilder(option),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
          ],
          onChanged: onChanged,
        ),
      ],
    );
  }
}

class _AdminEventCard extends StatelessWidget {
  final AdminEventItem event;

  const _AdminEventCard({required this.event});

  @override
  Widget build(BuildContext context) {
    final ratio = event.capacity > 0
        ? (event.attendeesCount / event.capacity).clamp(0.0, 1.0)
        : 0.0;

    return SurfaceCard(
      padding: const EdgeInsets.all(14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 52,
                padding: const EdgeInsets.symmetric(vertical: 8),
                decoration: BoxDecoration(
                  color: AppColors.primarySoft,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Column(
                  children: [
                    Text(
                      event.dayNumber,
                      style: const TextStyle(
                        fontFamily: AppFonts.heading,
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                        color: AppColors.primary,
                      ),
                    ),
                    Text(
                      event.monthShort,
                      style: const TextStyle(
                        fontFamily: AppFonts.body,
                        fontSize: 10,
                        fontWeight: FontWeight.w600,
                        color: AppColors.primary,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          event.id,
                          style: const TextStyle(
                            fontFamily: AppFonts.body,
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: AppColors.textSecondary,
                          ),
                        ),
                        const Spacer(),
                        StatusPill(
                          label: event.status.label,
                          background: event.status.backgroundColor,
                          foreground: event.status.foregroundColor,
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      event.title,
                      style: const TextStyle(
                        fontFamily: AppFonts.heading,
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: AppColors.text,
                        height: 1.25,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: [
                        StatusPill(
                          label: event.type.label,
                          background: AppColors.background,
                          foreground: AppColors.textSecondary,
                        ),
                        StatusPill(
                          label: event.visibility,
                          background: AppColors.primarySoft,
                          foreground: AppColors.primary,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          const Divider(height: 1, color: AppColors.divider),
          const SizedBox(height: 10),
          _MetaLine(
            icon: Icons.schedule_outlined,
            text: '${event.timeRange} · ${event.address}',
          ),
          const SizedBox(height: 6),
          _MetaLine(
            icon: Icons.groups_outlined,
            text: 'Organiza: ${event.organizer}',
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              const Text(
                'Asistencia estimada',
                style: TextStyle(
                  fontFamily: AppFonts.body,
                  fontSize: 11,
                  color: AppColors.textSecondary,
                ),
              ),
              const Spacer(),
              Text(
                '${event.attendeesCount} / ${event.capacity} inscritos',
                style: const TextStyle(
                  fontFamily: AppFonts.body,
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: AppColors.text,
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          ClipRRect(
            borderRadius: BorderRadius.circular(4),
            child: LinearProgressIndicator(
              value: ratio,
              minHeight: 6,
              backgroundColor: AppColors.background,
              valueColor: const AlwaysStoppedAnimation<Color>(AppColors.primary),
            ),
          ),
        ],
      ),
    );
  }
}

class _MetaLine extends StatelessWidget {
  final IconData icon;
  final String text;

  const _MetaLine({required this.icon, required this.text});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, size: 15, color: AppColors.textSecondary),
        const SizedBox(width: 6),
        Expanded(
          child: Text(
            text,
            style: const TextStyle(
              fontFamily: AppFonts.body,
              fontSize: 12,
              color: AppColors.textSecondary,
            ),
          ),
        ),
      ],
    );
  }
}
