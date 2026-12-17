import 'package:material_ui/material_ui.dart';

import '../../models/aviso_models.dart';
import '../../models/emergencia_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/layout/app_header.dart';
import '../../widgets/reglas_emergencias/emergencia_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';

/// ADM-SEG 01 · Resumen de la directiva.
class DirectivaSummaryScreen extends StatefulWidget {
  const DirectivaSummaryScreen({super.key});

  @override
  State<DirectivaSummaryScreen> createState() => _DirectivaSummaryScreenState();
}

/// Totales de avisos y emergencias activas, cada uno desde su repositorio.
typedef _SummaryData = (DirectivaSummary, EmergenciaList);

class _DirectivaSummaryScreenState extends State<DirectivaSummaryScreen> {
  Future<_SummaryData>? _future;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _future ??= _fetch();
  }

  Future<_SummaryData> _fetch() {
    final scope = AppScope.of(context);
    return (
      scope.avisos.summary(),
      scope.emergencias.list(const EmergenciaFilter()),
    ).wait;
  }

  void _reload() {
    final next = _fetch();
    setState(() {
      _future = next;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const AppHeader(),
            Expanded(
              child: FutureBuilder<_SummaryData>(
                future: _future,
                builder: (context, snap) {
                  return SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        const Align(
                          alignment: Alignment.centerLeft,
                          child: BsStatusChip(
                            label: 'Directiva · Jipiro',
                            tone: BsTone.info,
                          ),
                        ),
                        const SizedBox(height: 10),
                        BsPageHeading(
                          title: 'Resumen de la directiva',
                          subtitle: snap.hasData
                              ? '${snap.data!.$1.period} · Acceso autorizado'
                              : null,
                        ),
                        const SizedBox(height: 16),
                        if (snap.connectionState != ConnectionState.done)
                          const BsStateView.loading(
                            title: 'Cargando el resumen',
                            message:
                                'Estamos reuniendo los totales del barrio.',
                          )
                        else if (snap.hasError)
                          BsStateView.error(
                            title: 'No pudimos cargar el resumen',
                            message: 'Revisa tu conexión e inténtalo de nuevo.',
                            onPrimary: _reload,
                          )
                        else
                          _SummaryBody(
                            summary: snap.data!.$1,
                            emergencias: snap.data!.$2,
                            onChanged: _reload,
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

class _SummaryBody extends StatelessWidget {
  final DirectivaSummary summary;
  final EmergenciaList emergencias;

  /// Recarga el resumen al volver de una pantalla que pudo cambiar totales.
  final VoidCallback onChanged;

  const _SummaryBody({
    required this.summary,
    required this.emergencias,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    final a = summary.avisos;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _EmergenciasCard(
          emergencias: emergencias,
          onOpen: () async {
            await AppNavigator.toEmergencias(context);
            onChanged();
          },
        ),
        const SizedBox(height: 16),
        _SummaryCard(
          title: 'Avisos · ${a.porValidar} por validar',
          detail:
              '${a.enGestion} en gestión · ${a.atendidos} atendidos · ${a.total} avisos este mes',
          action: 'Ver todos los avisos',
          onAction: () async {
            await AppNavigator.toAvisos(context);
            onChanged();
          },
        ),
        const SizedBox(height: 16),
        _SummaryCard(
          title: 'Moradores · ${summary.residentsToVerify} por verificar',
          detail:
              'Solicitudes pendientes: ${summary.pendingResidentNames.join(' · ')}',
          action: 'Revisar moradores',
          onAction: () =>
              UiFeedback.showInDevelopment(context, 'Validación de moradores'),
        ),
        const SizedBox(height: 16),
        _SummaryCard(
          title: 'Vigilancia · ${summary.activeWatchHouses} casas activas',
          detail:
              '${summary.watchToAssign} por asignar · Solo totales para la directiva',
          action: 'Ir a vigilancia',
          onAction: () => UiFeedback.showInDevelopment(context, 'Vigilancia'),
        ),
        const SizedBox(height: 16),
        SurfaceCard(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Semantics(
                header: true,
                child: const Text(
                  'Otros datos del barrio',
                  style: AppTextStyles.section,
                ),
              ),
              const SizedBox(height: 8),
              for (final (label, value) in summary.otherData)
                MergeSemantics(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(vertical: 4),
                    child: Row(
                      children: [
                        Expanded(
                          child: Text(label, style: AppTextStyles.secondary),
                        ),
                        Text(value, style: AppTextStyles.strong),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ),
      ],
    );
  }
}

/// Tarjeta "Emergencias" con los totales de [EmergenciaList] (solo activas).
class _EmergenciasCard extends StatelessWidget {
  final EmergenciaList emergencias;
  final VoidCallback onOpen;

  const _EmergenciasCard({required this.emergencias, required this.onOpen});

  @override
  Widget build(BuildContext context) {
    final counts = emergencias.counts;
    final items = emergencias.items;
    final breakdown = [
      for (final u in EmergenciaUrgency.values)
        if (items.any((e) => e.urgency == u))
          '${items.where((e) => e.urgency == u).length} '
              '${u.label.toLowerCase()}',
    ].join(' · ');
    final latest = items.isEmpty
        ? null
        : items.reduce((a, b) => a.createdAt.isAfter(b.createdAt) ? a : b);
    final hasCritical = items.any(
      (e) => e.urgency == EmergenciaUrgency.critica,
    );

    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Semantics(
            header: true,
            child: const Text('Emergencias', style: AppTextStyles.section),
          ),
          const SizedBox(height: 8),
          Text(
            '${counts.activas} ${counts.activas == 1 ? 'activa' : 'activas'}',
            style: AppTextStyles.section.copyWith(color: AppColors.primary),
          ),
          const SizedBox(height: 6),
          Text(
            breakdown.isEmpty ? 'Sin emergencias activas' : breakdown,
            style: AppTextStyles.secondary,
          ),
          if (hasCritical || counts.sinAcuse > 0) ...[
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                if (hasCritical)
                  BsStatusChip(
                    label: EmergenciaUrgency.critica.label,
                    tone: emergenciaUrgencyTone(EmergenciaUrgency.critica),
                  ),
                if (counts.sinAcuse > 0)
                  BsStatusChip(
                    label: EmergenciaStatus.sinAcuse.label,
                    tone: emergenciaStatusTone(EmergenciaStatus.sinAcuse),
                  ),
              ],
            ),
          ],
          if (latest != null) ...[
            const SizedBox(height: 8),
            Text(
              '${latest.code} · ${latest.sector}',
              style: AppTextStyles.secondary,
            ),
          ],
          const SizedBox(height: 12),
          BsButton(label: 'Atender emergencias', onPressed: onOpen),
        ],
      ),
    );
  }
}

class _SummaryCard extends StatelessWidget {
  final String title;
  final String detail;
  final String action;
  final VoidCallback onAction;

  const _SummaryCard({
    required this.title,
    required this.detail,
    required this.action,
    required this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: Text(
              title,
              style: AppTextStyles.strong.copyWith(fontSize: 16),
            ),
          ),
          const SizedBox(height: 6),
          Text(detail, style: AppTextStyles.secondary),
          const SizedBox(height: 12),
          BsButton.outline(label: action, onPressed: onAction),
        ],
      ),
    );
  }
}
