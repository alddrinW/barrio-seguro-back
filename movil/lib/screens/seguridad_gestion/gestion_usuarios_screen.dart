import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/seguridad_gestion_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/ui_feedback.dart';
import '../../widgets/seguridad_gestion/seguridad_gestion_modals.dart';
import '../../widgets/seguridad_gestion/usuarios_widgets.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

enum _LoadState { loading, error, ready }

/// ADM-SEG · Gestión de usuarios (Superadmin).
class GestionUsuariosScreen extends StatefulWidget {
  const GestionUsuariosScreen({super.key});

  @override
  State<GestionUsuariosScreen> createState() => _GestionUsuariosScreenState();
}

class _GestionUsuariosScreenState extends State<GestionUsuariosScreen> {
  final _search = TextEditingController();
  final _searchFocus = FocusNode();
  UserFilter _filter = const UserFilter();
  _LoadState _state = _LoadState.loading;
  UsersOverview? _overview;
  int _requestToken = 0;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_overview == null && _state == _LoadState.loading) _load();
  }

  @override
  void dispose() {
    _search.dispose();
    _searchFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final token = ++_requestToken;
    final repo = AppScope.of(context).seguridadGestion;
    setState(() => _state = _LoadState.loading);
    try {
      final overview = await repo.listUsers(_filter);
      if (!mounted || token != _requestToken) return;
      setState(() {
        _overview = overview;
        _state = _LoadState.ready;
      });
    } on NetworkException {
      if (!mounted || token != _requestToken) return;
      setState(() => _state = _LoadState.error);
    }
  }

  void _apply(UserFilter next) {
    _filter = next;
    _load();
  }

  void _clear() {
    _search.clear();
    _apply(const UserFilter());
  }

  Future<void> _editUser(ManagedUser user) async {
    final updated = await showUserEditActionsSheet(context, user);
    if (updated == null || !mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(content: Text('Cuenta ${updated.id} actualizada.')),
      );
    _load();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: Column(
          children: [
            const BsTopBar(title: 'Gestión de usuarios'),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Align(
                      alignment: Alignment.centerLeft,
                      child: BsStatusChip(
                        label: 'Superadmin',
                        tone: BsTone.info,
                      ),
                    ),
                    const SizedBox(height: 10),
                    const BsPageHeading(
                      title: 'Gestión de usuarios',
                      subtitle:
                          'Administración del sistema · Acceso autorizado',
                    ),
                    if (_overview != null) ...[
                      const SizedBox(height: 16),
                      UserMetricsRow(overview: _overview!),
                    ],
                    const SizedBox(height: 16),
                    BsTextField(
                      key: const Key('usuarios-search'),
                      label: 'Buscar usuario',
                      hint: 'Buscar por nombre o correo',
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
                    const SizedBox(height: 16),
                    UserFiltersCard(
                      role: _filter.role,
                      status: _filter.status,
                      onRoleChanged: (r) =>
                          _apply(_filter.copyWith(role: () => r)),
                      onStatusChanged: (s) =>
                          _apply(_filter.copyWith(status: () => s)),
                      onClear: _clear,
                    ),
                    const SizedBox(height: 16),
                    BsButton(
                      label: 'Invitar usuario',
                      onPressed: () => UiFeedback.showInDevelopment(
                        context,
                        'Invitar usuario',
                      ),
                    ),
                    const SizedBox(height: 8),
                    BsButton.outline(
                      label: 'Roles y permisos',
                      onPressed: () => UiFeedback.showInDevelopment(
                        context,
                        'Roles y permisos',
                      ),
                    ),
                    const SizedBox(height: 20),
                    ..._results(),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  List<Widget> _results() {
    switch (_state) {
      case _LoadState.loading:
        return const [
          BsStateView.loading(
            title: 'Cargando usuarios',
            message:
                'Tus filtros se mantienen mientras se cargan los resultados.',
          ),
        ];
      case _LoadState.error:
        return [
          BsStateView.error(
            title: 'No pudimos cargar los usuarios',
            message:
                'Revisa tu conexión. Los filtros y cambios sin enviar se conservan. '
                'No se actualizó ningún registro.',
            onPrimary: _load,
            secondaryLabel: 'Volver',
            onSecondary: () => Navigator.of(context).maybePop(),
          ),
        ];
      case _LoadState.ready:
        final items = _overview!.items;
        if (items.isEmpty) {
          return [
            BsStateView.empty(
              title: 'No hay usuarios con estos filtros',
              message:
                  'Cambia el rol o limpia los filtros para ampliar la búsqueda.',
              primaryLabel: 'Limpiar filtros',
              onPrimary: _clear,
              secondaryLabel: 'Cambiar búsqueda',
              onSecondary: () => _searchFocus.requestFocus(),
            ),
          ];
        }
        return [
          Semantics(
            header: true,
            child: const Text('Usuarios', style: AppTextStyles.section),
          ),
          const SizedBox(height: 12),
          for (final user in items) ...[
            ManagedUserCard(user: user, onEdit: () => _editUser(user)),
            const SizedBox(height: 12),
          ],
          const SizedBox(height: 4),
          const BsAlert(
            tone: BsTone.warning,
            title: 'Protección de cuentas',
            message:
                'Cambiar un rol, suspender o bloquear requiere motivo y confirmación. '
                'No puedes desactivar al último Superadmin activo.',
          ),
        ];
    }
  }
}
