import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../data/repositories/interbarrial_repository.dart';
import '../../models/interbarrial_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import 'interbarrial_widgets.dart';

/// ADM-INT 41 · Barrios vinculados, con 41A vínculo, 41B solicitud enviada
/// y 41C cancelar solicitud.
///
/// Mejora UX: los accesos inferiores (Compartir alerta, Mensajes,
/// Estadísticas) pasan a filas de 56 dp con ícono, en vez de tres botones
/// apretados en una fila.
class LinkedNeighborhoodsScreen extends StatefulWidget {
  const LinkedNeighborhoodsScreen({super.key});

  @override
  State<LinkedNeighborhoodsScreen> createState() =>
      _LinkedNeighborhoodsScreenState();
}

class _LinkedNeighborhoodsScreenState extends State<LinkedNeighborhoodsScreen> {
  final _search = TextEditingController();
  InterbarrialOverview? _overview;
  bool _loading = true;
  bool _error = false;

  @override
  void initState() {
    super.initState();
    _search.addListener(() => setState(() {}));
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_overview == null && _loading && !_error) _load();
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final repo = AppScope.of(context).interbarrial;
    if (!_loading) setState(() => _loading = true);
    try {
      final overview = await repo.overview();
      if (!mounted) return;
      setState(() {
        _overview = overview;
        _loading = false;
        _error = false;
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _error = true;
      });
    }
  }

  Future<void> _open(LinkedNeighborhood link) async {
    switch (link.status) {
      case LinkStatus.vinculado:
        final open = await showInterConfirmSheet(
          context,
          title: 'Vínculo con ${link.name}',
          body: const [
            Align(
              alignment: Alignment.centerLeft,
              child: BsStatusChip(label: 'Vinculado', tone: BsTone.success),
            ),
            SizedBox(height: 12),
            Text(
              'Alertas revisadas y mensajes entre presidencias',
              style: AppTextStyles.strong,
            ),
            SizedBox(height: 4),
            Text(
              'Los datos personales permanecen privados.',
              style: AppTextStyles.secondary,
            ),
          ],
          cancelLabel: 'Cerrar',
          confirmLabel: 'Abrir conversación',
          confirmIcon: Icons.chat_bubble_outline_rounded,
        );
        if (open && mounted) {
          await AppNavigator.toInterMessages(context, link.id);
        }
      case LinkStatus.esperando:
        final cancel = await showInterConfirmSheet(
          context,
          title: 'Solicitud enviada',
          body: [
            const Align(
              alignment: Alignment.centerLeft,
              child: BsStatusChip(
                label: 'Esperando respuesta',
                tone: BsTone.warning,
              ),
            ),
            const SizedBox(height: 12),
            Text('Jipiro → ${link.name}', style: AppTextStyles.strong),
            const SizedBox(height: 4),
            const Text(
              'Todavía no se comparten alertas ni mensajes. Puedes cancelar la solicitud '
              'mientras esté pendiente.',
              style: AppTextStyles.secondary,
            ),
          ],
          cancelLabel: 'Cerrar',
          confirmLabel: 'Cancelar solicitud',
          confirmIcon: Icons.close_rounded,
          destructive: true,
        );
        if (cancel && mounted) await _confirmCancel(link);
      case LinkStatus.porRevisar:
        final changed = await AppNavigator.toInterReview(context, link.id);
        if (changed == true) _load();
      case LinkStatus.rechazado:
        break;
    }
  }

  Future<void> _confirmCancel(LinkedNeighborhood link) async {
    final confirmed = await showInterConfirmSheet(
      context,
      title: 'Cancelar solicitud',
      body: [
        Text(
          'Se cancelará la solicitud pendiente a ${link.name}. No se creará un vínculo.',
          style: AppTextStyles.secondary.copyWith(color: AppColors.text),
        ),
        const SizedBox(height: 12),
        const BsAlert(
          tone: BsTone.warning,
          title: 'Confirmar cancelación',
          message: 'Si el barrio ya respondió, actualiza el estado antes de continuar.',
        ),
      ],
      confirmLabel: 'Confirmar cancelación',
    );
    if (!confirmed || !mounted) return;
    try {
      await AppScope.of(context).interbarrial.cancelRequest(link.id);
      if (!mounted) return;
      showInterSnack(context, 'Solicitud a ${link.name} cancelada.');
    } on AlreadyRespondedException {
      if (mounted) {
        showInterSnack(
          context,
          'La solicitud ya fue respondida. Actualizamos la lista.',
        );
      }
    } on NetworkException {
      if (mounted) {
        showInterSnack(
          context,
          'No pudimos conectar. La solicitud sigue pendiente.',
        );
      }
    }
    _load();
  }

  Future<void> _connect() async {
    final sent = await AppNavigator.toInterConnect(context);
    if (sent != null && mounted) {
      showInterSnack(
        context,
        'Solicitud enviada. Espera la respuesta de $sent.',
      );
      _load();
    }
  }

  Future<void> _openMessages() async {
    final active =
        _overview?.links
            .where((l) => l.status == LinkStatus.vinculado)
            .toList() ??
        [];
    if (active.isEmpty) {
      showInterSnack(
        context,
        'Aún no tienes barrios vinculados para conversar.',
      );
      return;
    }
    if (active.length == 1) {
      await AppNavigator.toInterMessages(context, active.first.id);
      return;
    }
    final chosen = await showBsFormSheet<LinkedNeighborhood>(
      context,
      title: 'Mensajes',
      subtitle: 'Elige la presidencia con la que quieres conversar.',
      builder: (ctx) => Column(
        children: [
          for (final l in active)
            BsSettingsRow(
              label: 'Presidencia de ${l.name}',
              onTap: () => Navigator.of(ctx).pop(l),
            ),
        ],
      ),
    );
    if (chosen != null && mounted) {
      await AppNavigator.toInterMessages(context, chosen.id);
    }
  }

  @override
  Widget build(BuildContext context) {
    final overview = _overview;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const BsTopBar(title: 'Red interbarrial'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const PresidencyTag(),
                    const SizedBox(height: 6),
                    const Text(
                      'Comparte solo información comunitaria',
                      style: AppTextStyles.helper,
                    ),
                    const SizedBox(height: 10),
                    const BsPageHeading(title: 'Barrios vinculados'),
                    const SizedBox(height: 16),
                    if (_loading)
                      const BsStateView.loading(
                        title: 'Cargando la red',
                        message: 'Estamos consultando los vínculos de tu presidencia.',
                      )
                    else if (_error)
                      BsStateView.error(
                        title: 'No pudimos cargar la red',
                        message: 'Revisa tu conexión e inténtalo de nuevo. No se cambió ningún vínculo.',
                        onPrimary: _load,
                      )
                    else
                      ..._content(overview!),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _content(InterbarrialOverview overview) {
    final q = _search.text.trim().toLowerCase();
    final links = overview.links
        .where((l) => l.name.toLowerCase().contains(q))
        .toList();
    return [
      _StatTiles(
        tiles: [
          (overview.active, 'Activos'),
          (overview.sent, 'Enviadas'),
          (overview.toReview, 'Por revisar'),
        ],
      ),
      const SizedBox(height: 16),
      BsButton(
        label: 'Conectar con otro barrio',
        icon: Icons.add_rounded,
        onPressed: _connect,
      ),
      const SizedBox(height: 16),
      if (overview.links.isEmpty)
        const BsStateView.empty(
          title: 'Aún no hay barrios vinculados',
          message:
              'Conecta con otro barrio para compartir alertas revisadas y mensajes entre '
              'presidencias.',
        )
      else ...[
        BsTextField(
          key: const Key('inter-search'),
          label: 'Buscar barrio',
          hint: 'Nombre del barrio',
          controller: _search,
        ),
        const SizedBox(height: 12),
        if (links.isEmpty)
          const BsStateView.empty(
            title: 'No encontramos ese barrio',
            message: 'Revisa el nombre o borra la búsqueda.',
          )
        else
          SurfaceCard(
            child: Column(
              children: [
                for (var i = 0; i < links.length; i++) ...[
                  if (i > 0)
                    const Divider(
                      height: 1,
                      indent: 16,
                      endIndent: 16,
                      color: AppColors.divider,
                    ),
                  _LinkRow(link: links[i], onTap: () => _open(links[i])),
                ],
              ],
            ),
          ),
      ],
      const SizedBox(height: 16),
      const BsAlert(
        tone: BsTone.info,
        title: 'Qué queda en privado',
        message:
            'Nunca se comparten ausencias, datos de cuidado, teléfonos personales ni '
            'direcciones exactas.',
      ),
      const SizedBox(height: 16),
      SurfaceCard(
        child: Material(
          color: Colors.transparent,
          child: Column(
            children: [
              _AccessRow(
                icon: Icons.campaign_outlined,
                label: 'Compartir alerta',
                onTap: () => AppNavigator.toInterShare(context),
              ),
              const Divider(
                height: 1,
                indent: 16,
                endIndent: 16,
                color: AppColors.divider,
              ),
              _AccessRow(
                icon: Icons.chat_bubble_outline_rounded,
                label: 'Mensajes',
                onTap: _openMessages,
              ),
              const Divider(
                height: 1,
                indent: 16,
                endIndent: 16,
                color: AppColors.divider,
              ),
              _AccessRow(
                icon: Icons.bar_chart_rounded,
                label: 'Estadísticas',
                onTap: () => AppNavigator.toInterStats(context),
              ),
            ],
          ),
        ),
      ),
    ];
  }
}

/// Tres contadores en fila; con texto grande se apilan para no partir
/// palabras.
class _StatTiles extends StatelessWidget {
  final List<(int, String)> tiles;

  const _StatTiles({required this.tiles});

  @override
  Widget build(BuildContext context) {
    final large = MediaQuery.textScalerOf(context).scale(14) > 18;
    final children = [
      for (final (value, label) in tiles) _StatTile(value: value, label: label),
    ];
    if (large) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (var i = 0; i < children.length; i++) ...[
            if (i > 0) const SizedBox(height: 8),
            children[i],
          ],
        ],
      );
    }
    return Row(
      children: [
        for (var i = 0; i < children.length; i++) ...[
          if (i > 0) const SizedBox(width: 8),
          Expanded(child: children[i]),
        ],
      ],
    );
  }
}

class _StatTile extends StatelessWidget {
  final int value;
  final String label;

  const _StatTile({required this.value, required this.label});

  @override
  Widget build(BuildContext context) {
    return MergeSemantics(
      child: SurfaceCard(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('$value', style: AppTextStyles.section),
            const SizedBox(height: 2),
            Text(label, style: AppTextStyles.secondary),
          ],
        ),
      ),
    );
  }
}

class _LinkRow extends StatelessWidget {
  final LinkedNeighborhood link;
  final VoidCallback onTap;

  const _LinkRow({required this.link, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      label: '${link.name}. ${link.summary}. ${link.status.label}',
      excludeSemantics: true,
      child: InkWell(
        onTap: link.status == LinkStatus.rechazado ? null : onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 64),
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 8, 12),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        link.name,
                        style: AppTextStyles.strong.copyWith(fontSize: 15),
                      ),
                      const SizedBox(height: 2),
                      Text(link.summary, style: AppTextStyles.secondary),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                BsStatusChip(
                  label: link.status.label,
                  tone: linkStatusTone(link.status),
                ),
                const Icon(
                  Icons.chevron_right_rounded,
                  color: AppColors.textMuted,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _AccessRow extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const _AccessRow({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Semantics(
      button: true,
      label: label,
      excludeSemantics: true,
      child: InkWell(
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 56),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            child: Row(
              children: [
                Container(
                  width: 36,
                  height: 36,
                  decoration: const BoxDecoration(
                    color: AppColors.primarySoft,
                    shape: BoxShape.circle,
                  ),
                  child: Icon(icon, size: 20, color: AppColors.primary),
                ),
                const SizedBox(width: 12),
                Expanded(child: Text(label, style: AppTextStyles.body)),
                const Icon(
                  Icons.chevron_right_rounded,
                  color: AppColors.textMuted,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
