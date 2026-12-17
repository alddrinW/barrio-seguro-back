import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/seguridad_gestion_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/seguridad_gestion/moradores_widgets.dart';
import '../../widgets/seguridad_gestion/seguridad_gestion_modals.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// ADM-SEG · Revisar solicitud (pertenencia).
/// Devuelve `true` al salir si se aprobó o rechazó la solicitud.
class RevisarSolicitudScreen extends StatefulWidget {
  final String requestId;

  const RevisarSolicitudScreen({super.key, required this.requestId});

  @override
  State<RevisarSolicitudScreen> createState() => _RevisarSolicitudScreenState();
}

class _RevisarSolicitudScreenState extends State<RevisarSolicitudScreen> {
  ResidentRequest? _request;
  bool _loading = true;
  bool _loadError = false;
  bool _changed = false;

  ReviewOutcome _outcome = ReviewOutcome.pertenenciaConfirmada;
  final _reason = TextEditingController();
  final _reasonFocus = FocusNode();
  String? _reasonError;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_request == null && _loading && !_loadError) _load();
  }

  @override
  void dispose() {
    _reason.dispose();
    _reasonFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _loadError = false;
    });
    try {
      final detail = await AppScope.of(
        context,
      ).seguridadGestion.residentRequestDetail(widget.requestId);
      if (!mounted) return;
      setState(() {
        _request = detail;
        _loading = false;
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _loadError = true;
      });
    }
  }

  Future<void> _decide({required bool approve}) async {
    final error = Validators.requiredText(
      _reason.text,
      'Explica el motivo de la decisión.',
    );
    setState(() => _reasonError = error);
    if (error != null) return _reasonFocus.requestFocus();

    final updated = await showResidentDecisionConfirmSheet(
      context,
      request: _request!,
      approve: approve,
      outcome: _outcome,
      reason: _reason.text.trim(),
    );
    if (updated == null || !mounted) return;

    _reason.clear();
    setState(() {
      _request = updated;
      _changed = true;
    });
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text(
            approve
                ? '${updated.fullName} aprobado como Vecino Verificado.'
                : 'Solicitud de ${updated.fullName} rechazada.',
          ),
        ),
      );
  }

  @override
  Widget build(BuildContext context) {
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) Navigator.of(context).pop(_changed);
      },
      child: Scaffold(
        backgroundColor: AppColors.background,
        body: SafeArea(
          child: Column(
            children: [
              BsTopBar(
                title: 'Revisar solicitud',
                onBack: () => Navigator.of(context).pop(_changed),
              ),
              Expanded(
                child: SingleChildScrollView(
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
                        title: 'Revisar solicitud',
                        subtitle: _request == null
                            ? widget.requestId
                            : 'Solicitud de registro · ${_request!.fullName}',
                      ),
                      const SizedBox(height: 16),
                      if (_loading)
                        const BsStateView.loading(
                          title: 'Cargando solicitud',
                          message: 'Esto toma unos segundos.',
                        )
                      else if (_loadError)
                        BsStateView.error(
                          title: 'No pudimos cargar la solicitud',
                          message:
                              'Revisa tu conexión. No se actualizó ningún registro.',
                          onPrimary: _load,
                          secondaryLabel: 'Volver a la lista',
                          onSecondary: () =>
                              Navigator.of(context).pop(_changed),
                        )
                      else
                        ..._content(_request!),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  List<Widget> _content(ResidentRequest r) {
    return [
      _ApplicantSummaryCard(request: r),
      const SizedBox(height: 16),
      if (r.status == ResidentRequestStatus.pendiente)
        _verifyCard()
      else
        BsAlert(
          tone: r.status == ResidentRequestStatus.aprobado
              ? BsTone.success
              : BsTone.error,
          title: r.status == ResidentRequestStatus.aprobado
              ? 'Solicitud aprobada'
              : 'Solicitud rechazada',
          message: r.decisionReason ??
              'La decisión quedó registrada en el historial de pertenencia.',
        ),
      const SizedBox(height: 16),
      _HistoryCard(events: r.history),
      const SizedBox(height: 16),
      BsButton.text(
        label: 'Cancelar y volver',
        onPressed: () => Navigator.of(context).pop(_changed),
      ),
    ];
  }

  Widget _verifyCard() {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Semantics(
            header: true,
            child: const Text(
              'Verificar pertenencia',
              style: AppTextStyles.section,
            ),
          ),
          const SizedBox(height: 12),
          BsSelect<ReviewOutcome>(
            key: const Key('solicitud-outcome'),
            label: 'Resultado de revisión',
            value: _outcome,
            options: ReviewOutcome.values,
            optionLabel: (o) => o.label,
            onChanged: (v) {
              if (v != null) setState(() => _outcome = v);
            },
          ),
          const SizedBox(height: 16),
          BsTextField(
            key: const Key('solicitud-reason'),
            label: 'Motivo de la decisión',
            required: true,
            controller: _reason,
            focusNode: _reasonFocus,
            error: _reasonError,
            hint: 'Se confirmó la pertenencia con la directiva barrial.',
            helper:
                'Aprobar concede el rol Vecino Verificado. Rechazar no habilita el acceso.',
            minLines: 3,
            maxLines: 6,
          ),
          const SizedBox(height: 16),
          BsButton(
            label: 'Aprobar morador',
            onPressed: () => _decide(approve: true),
          ),
          const SizedBox(height: 8),
          BsButton(
            label: 'Rechazar',
            variant: BsButtonVariant.danger,
            onPressed: () => _decide(approve: false),
          ),
        ],
      ),
    );
  }
}

class _ApplicantSummaryCard extends StatelessWidget {
  final ResidentRequest request;

  const _ApplicantSummaryCard({required this.request});

  @override
  Widget build(BuildContext context) {
    final largeText = MediaQuery.textScalerOf(context).scale(1) > 1.3;
    final sectorItem = BsInfoItem(label: 'Sector', value: request.sector);
    final cupoItem = BsInfoItem(label: 'Cupo', value: request.sectorCapacity);

    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          BsStatusChip(
            label: request.status.detailLabel,
            tone: residentRequestTone(request.status),
          ),
          const SizedBox(height: 10),
          Semantics(
            header: true,
            child: Text(request.fullName, style: AppTextStyles.section),
          ),
          const SizedBox(height: 4),
          BsInfoItem(label: 'Correo electrónico', value: request.email),
          BsInfoItem(
            label: 'Comunidad solicitada',
            value:
                '${request.community} · ${formatMoradorDate(request.createdAt)}',
          ),
          BsInfoItem(
            label: 'Código comunitario declarado',
            value:
                '${request.declaredCode} · ${request.verification.codeDescription}',
          ),
          BsInfoItem(
            label: 'Familia asociada',
            value: request.familyLabel ?? 'Sin familia asignada',
          ),
          if (largeText) ...[
            sectorItem,
            cupoItem,
          ] else
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Expanded(child: sectorItem),
                const SizedBox(width: 12),
                Expanded(child: cupoItem),
              ],
            ),
        ],
      ),
    );
  }
}

class _HistoryCard extends StatelessWidget {
  final List<PertenenciaEvent> events;

  const _HistoryCard({required this.events});

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Semantics(
            header: true,
            child: const Text(
              'Historial de pertenencia',
              style: AppTextStyles.section,
            ),
          ),
          const SizedBox(height: 4),
          for (final e in events) BsInfoItem(label: e.title, value: e.detail),
        ],
      ),
    );
  }
}
