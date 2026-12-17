import 'package:material_ui/material_ui.dart';

import '../../data/repositories/auth_repository.dart';
import '../../models/account_models.dart';
import '../../state/app_scope.dart';
import '../../theme/app_colors.dart';
import '../../theme/app_text_styles.dart';
import '../../utils/validators.dart';
import '../../widgets/common/common_cards.dart';
import '../../widgets/ui_kit/bs_button.dart';
import '../../widgets/ui_kit/bs_feedback.dart';
import '../../widgets/ui_kit/bs_form_controls.dart';
import '../../widgets/ui_kit/bs_layout.dart';
import '../../widgets/ui_kit/bs_text_field.dart';

/// ACC 24 · Aún no hay otros familiares (estado vacío) y
/// ACC 26 · Unidad familiar (listado y registro de integrante).
class FamilyUnitScreen extends StatefulWidget {
  const FamilyUnitScreen({super.key});

  @override
  State<FamilyUnitScreen> createState() => _FamilyUnitScreenState();
}

class _FamilyUnitScreenState extends State<FamilyUnitScreen> {
  final _firstName = TextEditingController();
  final _lastName = TextEditingController();
  final _firstNameFocus = FocusNode();
  final _lastNameFocus = FocusNode();

  List<FamilyMember> _members = const [];
  bool _initialized = false;
  bool _loading = true;
  bool _listNetworkError = false;
  bool _addingMember = false;
  bool _saving = false;
  bool _formNetworkError = false;
  String? _relation;
  Map<String, String?> _errors = {};

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_initialized) return;
    _initialized = true;
    _load();
  }

  @override
  void dispose() {
    _firstName.dispose();
    _lastName.dispose();
    _firstNameFocus.dispose();
    _lastNameFocus.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _listNetworkError = false;
    });
    try {
      final list = await AppScope.of(context).auth.familyMembers();
      if (!mounted) return;
      setState(() {
        _members = list;
        _loading = false;
      });
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _loading = false;
        _listNetworkError = true;
      });
    }
  }

  void _openAddForm() {
    setState(() {
      _addingMember = true;
      _errors = {};
      _formNetworkError = false;
    });
  }

  void _cancelAdd() {
    if (_saving) return;
    _firstName.clear();
    _lastName.clear();
    setState(() {
      _addingMember = false;
      _relation = null;
      _errors = {};
      _formNetworkError = false;
    });
  }

  Future<void> _saveMember() async {
    if (_saving) return;
    final errors = {
      'firstName': Validators.requiredText(
        _firstName.text,
        'Ingresa los nombres del familiar.',
      ),
      'lastName': Validators.requiredText(
        _lastName.text,
        'Ingresa los apellidos del familiar.',
      ),
      'relation': _relation == null
          ? 'Selecciona un parentesco o vínculo.'
          : null,
    };
    setState(() => _errors = errors);
    if (errors['firstName'] != null) {
      _firstNameFocus.requestFocus();
      return;
    }
    if (errors['lastName'] != null) {
      _lastNameFocus.requestFocus();
      return;
    }
    if (errors['relation'] != null) return;

    FocusScope.of(context).unfocus();
    final messenger = ScaffoldMessenger.of(context);
    setState(() {
      _saving = true;
      _formNetworkError = false;
    });
    try {
      final added = await AppScope.of(context).auth.addFamilyMember(
        firstName: _firstName.text,
        lastName: _lastName.text,
        relation: _relation!,
      );
      if (!mounted) return;
      _firstName.clear();
      _lastName.clear();
      setState(() {
        _members = [..._members, added];
        _relation = null;
        _addingMember = false;
        _saving = false;
        _errors = {};
      });
      messenger
        ..hideCurrentSnackBar()
        ..showSnackBar(
          const SnackBar(
            content: Text('Familiar agregado a tu unidad familiar.'),
          ),
        );
    } on NetworkException {
      if (!mounted) return;
      setState(() {
        _saving = false;
        _formNetworkError = true;
      });
    }
  }

  void _handleBack() {
    if (_saving) return;
    if (_addingMember) {
      _cancelAdd();
    } else {
      Navigator.of(context).maybePop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final profile = AppScope.of(context).session.profile;
    if (profile == null) {
      return BsFormScaffold(
        topBar: const BsTopBar(title: 'Unidad familiar'),
        body: const BsStateView.empty(
          title: 'No hay una sesión iniciada',
          message: 'Inicia sesión para gestionar tu unidad familiar.',
        ),
        actions: [
          BsButton(
            label: 'Volver',
            onPressed: () => Navigator.of(context).maybePop(),
          ),
        ],
      );
    }

    if (_loading) {
      return const BsFormScaffold(
        topBar: BsTopBar(title: 'Unidad familiar'),
        body: BsStateView.loading(
          title: 'Cargando unidad familiar',
          message: 'Estamos consultando los integrantes registrados.',
        ),
      );
    }

    if (_listNetworkError) {
      return BsFormScaffold(
        topBar: const BsTopBar(title: 'Unidad familiar'),
        body: BsStateView.error(
          title: 'No pudimos cargar la unidad familiar',
          message: 'Revisa tu conexión a internet e inténtalo de nuevo.',
          onPrimary: _load,
        ),
        actions: [
          BsButton.text(
            label: 'Volver a mi perfil',
            onPressed: () => Navigator.of(context).maybePop(),
          ),
        ],
      );
    }

    if (_addingMember) {
      return _buildAddForm(profile);
    }
    if (_members.isEmpty) {
      return _buildEmpty(profile);
    }
    return _buildWithMembers(profile);
  }

  Widget _buildEmpty(UserProfile profile) {
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Unidad familiar'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _TitularCard(profile: profile, chipLabel: 'Titular · 1 integrante'),
          const SizedBox(height: 40),
          const BsStatusIcon(kind: BsStatusKind.closed),
          const SizedBox(height: 16),
          Semantics(
            header: true,
            child: const Text(
              'Aún no hay otros familiares',
              textAlign: TextAlign.center,
              style: AppTextStyles.section,
            ),
          ),
          const SizedBox(height: 8),
          const Text(
            'Agrega solo a las personas que viven en tu hogar y con su autorización.',
            textAlign: TextAlign.center,
            style: AppTextStyles.secondary,
          ),
        ],
      ),
      actions: [
        BsButton(label: 'Agregar familiar', onPressed: _openAddForm),
        BsButton.text(
          label: 'Volver a mi perfil',
          onPressed: () => Navigator.of(context).maybePop(),
        ),
      ],
    );
  }

  Widget _buildWithMembers(UserProfile profile) {
    final total = _members.length + 1;
    return BsFormScaffold(
      topBar: const BsTopBar(title: 'Unidad familiar'),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            'Familia ${profile.lastName} · $total integrantes. ${profile.fullName} es la titular.',
            style: AppTextStyles.secondary,
          ),
          const SizedBox(height: 14),
          _TitularCard(profile: profile, chipLabel: 'Titular'),
          const SizedBox(height: 12),
          for (final member in _members) ...[
            _FamilyMemberCard(member: member),
            const SizedBox(height: 10),
          ],
          const SizedBox(height: 6),
          const BsAlert(
            tone: BsTone.info,
            title: 'Consentimiento y privacidad',
            message:
                'Registra solo los datos necesarios y con la autorización de cada persona.',
          ),
        ],
      ),
      actions: [
        BsButton(label: 'Agregar familiar', onPressed: _openAddForm),
        BsButton.text(
          label: 'Volver a mi perfil',
          onPressed: () => Navigator.of(context).maybePop(),
        ),
      ],
    );
  }

  Widget _buildAddForm(UserProfile profile) {
    final total = _members.length + 1;
    final countLabel = total == 1 ? '1 integrante' : '$total integrantes';
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _handleBack();
      },
      child: BsFormScaffold(
        topBar: BsTopBar(title: 'Unidad familiar', onBack: _handleBack),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              'Familia ${profile.lastName} · $countLabel. ${profile.fullName} es la titular.',
              style: AppTextStyles.secondary,
            ),
            const SizedBox(height: 14),
            _TitularCard(profile: profile, chipLabel: 'Titular'),
            const SizedBox(height: 20),
            if (_formNetworkError) ...[
              const BsAlert(
                tone: BsTone.warning,
                title: 'No pudimos conectar',
                message:
                    'Revisa tu conexión a internet. Los datos del familiar se conservan.',
              ),
              const SizedBox(height: 16),
            ],
            Semantics(
              header: true,
              child: const Text(
                'Agregar familiar',
                style: AppTextStyles.section,
              ),
            ),
            const SizedBox(height: 14),
            BsTextField(
              key: const Key('family-first-name'),
              label: 'Nombres del familiar',
              required: true,
              controller: _firstName,
              focusNode: _firstNameFocus,
              error: _errors['firstName'],
              enabled: !_saving,
              hint: 'Ingresa sus nombres',
              textInputAction: TextInputAction.next,
              onSubmitted: (_) => _lastNameFocus.requestFocus(),
            ),
            const SizedBox(height: 16),
            BsTextField(
              key: const Key('family-last-name'),
              label: 'Apellidos del familiar',
              required: true,
              controller: _lastName,
              focusNode: _lastNameFocus,
              error: _errors['lastName'],
              enabled: !_saving,
              hint: 'Ingresa sus apellidos',
              textInputAction: TextInputAction.done,
            ),
            const SizedBox(height: 16),
            BsSelect<String>(
              key: const Key('family-relation'),
              label: 'Parentesco o vínculo',
              required: true,
              hint: 'Selecciona un vínculo',
              value: _relation,
              options: familyRelations,
              optionLabel: (r) => r,
              error: _errors['relation'],
              onChanged: _saving
                  ? null
                  : (v) => setState(() => _relation = v),
            ),
            const SizedBox(height: 16),
            const BsAlert(
              tone: BsTone.info,
              title: 'Consentimiento y privacidad',
              message:
                  'Registra solo los datos necesarios y con la autorización de cada persona.',
            ),
          ],
        ),
        actions: [
          BsButton(
            label: _formNetworkError ? 'Reintentar' : 'Guardar familiar',
            loading: _saving,
            onPressed: _saveMember,
          ),
          BsButton.text(
            label: 'Cancelar',
            onPressed: _saving ? null : _cancelAdd,
          ),
        ],
      ),
    );
  }
}

class _TitularCard extends StatelessWidget {
  final UserProfile profile;
  final String chipLabel;

  const _TitularCard({required this.profile, required this.chipLabel});

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          ExcludeSemantics(
            child: CircleAvatar(
              radius: 22,
              backgroundColor: AppColors.primarySoft,
              child: Text(
                profile.initials,
                style: AppTextStyles.strong.copyWith(color: AppColors.primary),
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(profile.fullName, style: AppTextStyles.strong),
                const SizedBox(height: 6),
                BsStatusChip(label: chipLabel, tone: BsTone.info),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _FamilyMemberCard extends StatelessWidget {
  final FamilyMember member;

  const _FamilyMemberCard({required this.member});

  @override
  Widget build(BuildContext context) {
    return SurfaceCard(
      padding: const EdgeInsets.all(16),
      child: Row(
        children: [
          ExcludeSemantics(
            child: CircleAvatar(
              radius: 20,
              backgroundColor: AppColors.primarySoft,
              child: Text(
                member.initials,
                style: AppTextStyles.strong.copyWith(color: AppColors.primary),
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(member.fullName, style: AppTextStyles.strong),
                const SizedBox(height: 6),
                BsStatusChip(label: member.relation, tone: BsTone.info),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
