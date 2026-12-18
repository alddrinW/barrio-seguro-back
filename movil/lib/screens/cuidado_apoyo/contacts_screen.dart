import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/cuidado_apoyo_models.dart';
import '../../navigation/app_routes.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';
import 'cuidado_apoyo_widgets.dart';

enum _LoadState { loading, error, ready }

/// ADM-CUID 08 · Contactos institucionales.
class ContactsScreen extends StatefulWidget {
  const ContactsScreen({super.key});

  @override
  State<ContactsScreen> createState() => _ContactsScreenState();
}

class _ContactsScreenState extends State<ContactsScreen> {
  final _search = TextEditingController();
  final _searchFocus = FocusNode();
  ContactFilter _filter = const ContactFilter();
  int _page = 1;
  _LoadState _state = _LoadState.loading;
  ContactCounts? _counts;
  ContactPage? _result;
  int _request = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_result == null && _state == _LoadState.loading) _load();
  }

  @override
  void dispose() {
    _search.dispose();
    _searchFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final request = ++_request;
    final repo = AppScope.of(context).cuidadoApoyo;
    setState(() => _state = _LoadState.loading);
    try {
      final counts = await repo.contactCounts();
      final page = await repo.listContacts(_filter, page: _page);
      if (!mounted || request != _request) return;
      setState(() {
        _counts = counts;
        _result = page;
        _page = page.page;
        _state = _LoadState.ready;
      });
    } on NetworkException {
      if (!mounted || request != _request) return;
      setState(() => _state = _LoadState.error);
    }
  }

  void _apply(ContactFilter next) {
    _filter = next;
    _page = 1;
    _load();
  }

  void _clear() {
    _search.clear();
    _apply(const ContactFilter());
  }

  Future<void> _openContact([String? code]) async {
    final changed = await AppNavigator.toContactEdit(context, code: code);
    if (changed == true && mounted) _load();
  }

  String _countsSubtitle(ContactCounts c) {
    final pub = c.publico == 1 ? '1 público' : '${c.publico} públicos';
    final bor = c.borrador == 1 ? '1 borrador' : '${c.borrador} borradores';
    final ocu = c.oculto == 1 ? '1 oculto' : '${c.oculto} ocultos';
    return '${c.total} contactos · $pub · $bor · $ocu';
  }

  @override
  Widget build(BuildContext context) {
    final counts = _counts;
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const BsTopBar(title: 'Contactos institucionales'),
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
                      title: 'Contactos institucionales',
                      subtitle: counts == null ? null : _countsSubtitle(counts),
                    ),
                    const SizedBox(height: 16),
                    BsTextField(
                      key: const Key('contacts-search'),
                      label: 'Buscar institución',
                      hint: 'Buscar por nombre o servicio',
                      controller: _search,
                      focusNode: _searchFocus,
                      textInputAction: TextInputAction.search,
                      onSubmitted: (q) => _apply(_filter.copyWith(query: q)),
                      action: BsFieldAction(
                        label: 'Buscar',
                        onPressed: () =>
                            _apply(_filter.copyWith(query: _search.text)),
                      ),
                    ),
                    const SizedBox(height: 12),
                    BsSelect<ContactVisibilityStatus?>(
                      key: const Key('contacts-visibility'),
                      label: 'Visibilidad',
                      value: _filter.visibility,
                      options: const [null, ...ContactVisibilityStatus.values],
                      optionLabel: (v) => v?.label ?? 'Todas',
                      onChanged: (v) =>
                          _apply(_filter.copyWith(visibility: () => v)),
                    ),
                    const SizedBox(height: 16),
                    BsButton(
                      label: 'Nuevo contacto',
                      onPressed: () => _openContact(),
                    ),
                    const SizedBox(height: 20),
                    Semantics(
                      header: true,
                      child: const Text(
                        'Canales institucionales',
                        style: AppTextStyles.section,
                      ),
                    ),
                    const SizedBox(height: 12),
                    ..._body(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _body() {
    switch (_state) {
      case _LoadState.loading:
        return const [
          BsStateView.loading(
            title: 'Cargando contactos',
            message:
                'Tus filtros se mantienen mientras se cargan los resultados.',
          ),
        ];
      case _LoadState.error:
        return [
          BsStateView.error(
            title: 'No pudimos cargar los contactos',
            message:
                'Revisa tu conexión. Los filtros se conservan. '
                'No se actualizó ningún registro.',
            onPrimary: _load,
            secondaryLabel: 'Volver',
            onSecondary: () => Navigator.of(context).maybePop(),
          ),
        ];
      case _LoadState.ready:
        final page = _result!;
        if (page.items.isEmpty) {
          return [
            BsStateView.empty(
              title: 'No hay contactos con estos filtros',
              message: 'Cambia la visibilidad o limpia los filtros para ampliar la búsqueda.',
              primaryLabel: 'Limpiar filtros',
              onPrimary: _clear,
              secondaryLabel: 'Cambiar búsqueda',
              onSecondary: () => _searchFocus.requestFocus(),
            ),
          ];
        }
        final from = (page.page - 1) * 5 + 1;
        final to = from + page.items.length - 1;
        return [
          for (final contact in page.items) ...[
            _ContactCard(
              contact: contact,
              onTap: () => _openContact(contact.code),
            ),
            const SizedBox(height: 12),
          ],
          Semantics(
            liveRegion: true,
            child: Text(
              'Mostrando $from–$to de ${page.total} · Página ${page.page} de ${page.pageCount}',
              style: AppTextStyles.secondary,
            ),
          ),
          const SizedBox(height: 12),
          CuidadoPagination(
            page: page.page,
            pageCount: page.pageCount,
            onPrevious: () {
              _page--;
              _load();
            },
            onNext: () {
              _page++;
              _load();
            },
          ),
          const SizedBox(height: 16),
          const BsNoteCard(
            title: 'Antes de publicar',
            message: 'Confirma un canal oficial con la institución. No publiques números personales.',
          ),
        ];
    }
  }
}

class _ContactCard extends StatelessWidget {
  final InstitutionalContact contact;
  final VoidCallback onTap;

  const _ContactCard({required this.contact, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final isPublic = contact.status == ContactVisibilityStatus.publico;
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Text(
                  contact.institution,
                  style: AppTextStyles.strong.copyWith(fontSize: 16),
                ),
              ),
              const SizedBox(width: 8),
              BsStatusChip(
                label: contact.status.label,
                tone: contactStatusTone(contact.status),
              ),
            ],
          ),
          const SizedBox(height: 4),
          Text(contact.channelsSummary, style: AppTextStyles.secondary),
          const SizedBox(height: 12),
          BsButton.outline(
            label: isPublic ? 'Ver contacto' : 'Editar contacto',
            onPressed: onTap,
          ),
        ],
      ),
    );
  }
}
