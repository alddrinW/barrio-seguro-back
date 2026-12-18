import '../../models/cuidado_apoyo_models.dart';
import '../repositories/auth_repository.dart';
import '../repositories/cuidado_apoyo_repository.dart';
import 'demo_settings.dart';

/// Implementación simulada de [CuidadoApoyoRepository] para ADM-CUID.
class FakeCuidadoApoyoRepository implements CuidadoApoyoRepository {
  final DemoSettings settings;
  final List<InstitutionalContact> _contacts = List.of(_seedContacts());
  final List<WatchRequest> _watchRequests = List.of(_seedWatchRequests());
  final List<SupportRecord> _supportRecords = List.of(_seedSupportRecords());
  final Map<String, WatchInspection> _inspectionDrafts = {};
  int _nextInspectionNumber = 43;

  FakeCuidadoApoyoRepository({required this.settings});

  Future<void> _respond() async {
    final latency = settings.latency;
    if (latency > Duration.zero) await Future<void>.delayed(latency);
    if (settings.scenario == DemoScenario.networkError) {
      throw const NetworkException();
    }
  }

  // -------------------------------------------------------------------------
  // Contactos institucionales
  // -------------------------------------------------------------------------

  ContactCounts get _contactCounts => ContactCounts(
    total: _contacts.length,
    publico: _contacts
        .where((c) => c.status == ContactVisibilityStatus.publico)
        .length,
    borrador: _contacts
        .where((c) => c.status == ContactVisibilityStatus.borrador)
        .length,
    oculto: _contacts
        .where((c) => c.status == ContactVisibilityStatus.oculto)
        .length,
  );

  @override
  Future<ContactCounts> contactCounts() async {
    await _respond();
    return _contactCounts;
  }

  @override
  Future<ContactPage> listContacts(
    ContactFilter filter, {
    int page = 1,
    int pageSize = 5,
  }) async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) {
      return const ContactPage(items: [], total: 0, page: 1, pageCount: 1);
    }
    final q = filter.query.trim().toLowerCase();
    final matches = _contacts.where((c) {
      if (q.isNotEmpty &&
          !c.institution.toLowerCase().contains(q) &&
          !c.service.label.toLowerCase().contains(q) &&
          !c.code.toLowerCase().contains(q)) {
        return false;
      }
      if (filter.visibility != null && c.status != filter.visibility) {
        return false;
      }
      return true;
    }).toList();

    final pageCount = matches.isEmpty ? 1 : (matches.length / pageSize).ceil();
    final current = page.clamp(1, pageCount);
    final start = (current - 1) * pageSize;
    return ContactPage(
      items: matches.skip(start).take(pageSize).toList(),
      total: matches.length,
      page: current,
      pageCount: pageCount,
    );
  }

  @override
  Future<InstitutionalContact> contactDetail(String code) async {
    await _respond();
    return _contacts.firstWhere((c) => c.code == code);
  }

  @override
  Future<InstitutionalContact> saveContact(
    InstitutionalContact contact, {
    required bool publish,
  }) async {
    await _respond();
    final nextStatus = publish
        ? ContactVisibilityStatus.publico
        : contact.status == ContactVisibilityStatus.publico
        ? ContactVisibilityStatus.borrador
        : contact.status;
    final existingIdx = _contacts.indexWhere((c) => c.code == contact.code);
    if (existingIdx >= 0) {
      final updated = contact.copyWith(status: nextStatus);
      _contacts[existingIdx] = updated;
      return updated;
    }
    final nextNumber = _contacts.length + 1;
    final created = InstitutionalContact(
      code: 'CT-${nextNumber.toString().padLeft(3, '0')}',
      institution: contact.institution,
      service: contact.service,
      audience: contact.audience,
      phone: contact.phone,
      email: contact.email,
      scheduleAndHelp: contact.scheduleAndHelp,
      address: contact.address,
      priority: contact.priority,
      status: nextStatus,
      officialSource: contact.officialSource,
      reviewedBy: contact.reviewedBy,
      reviewDate: contact.reviewDate,
    );
    _contacts.insert(0, created);
    return created;
  }

  @override
  Future<InstitutionalContact> hideContact(String code) async {
    await _respond();
    final i = _contacts.indexWhere((c) => c.code == code);
    final updated = _contacts[i].copyWith(
      status: ContactVisibilityStatus.oculto,
    );
    _contacts[i] = updated;
    return updated;
  }

  // -------------------------------------------------------------------------
  // Vigilancia e inspecciones
  // -------------------------------------------------------------------------

  WatchCounts get _watchCounts => WatchCounts(
    total: _watchRequests.length,
    activas: _watchRequests.where((w) => w.status == WatchStatus.activa).length,
    porAsignar: _watchRequests
        .where((w) => w.status == WatchStatus.pendiente)
        .length,
    finalizadas: _watchRequests
        .where((w) => w.status == WatchStatus.finalizada)
        .length,
  );

  @override
  Future<WatchCounts> watchCounts() async {
    await _respond();
    return _watchCounts;
  }

  @override
  Future<WatchPage> listWatchRequests(
    WatchFilter filter, {
    int page = 1,
    int pageSize = 4,
  }) async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) {
      return const WatchPage(items: [], total: 0, page: 1, pageCount: 1);
    }
    final q = filter.query.trim().toLowerCase();
    final matches = _watchRequests.where((w) {
      if (q.isNotEmpty &&
          !w.code.toLowerCase().contains(q) &&
          !(w.assignedAgentCode ?? '').toLowerCase().contains(q)) {
        return false;
      }
      if (filter.status != null && w.status != filter.status) return false;
      if (filter.agentFilter != null) {
        if (filter.agentFilter == 'Sin asignar') {
          if (w.assignedAgentCode != null) return false;
        } else if (w.assignedAgentCode != filter.agentFilter) {
          return false;
        }
      }
      return true;
    }).toList();

    final pageCount = matches.isEmpty ? 1 : (matches.length / pageSize).ceil();
    final current = page.clamp(1, pageCount);
    final start = (current - 1) * pageSize;
    return WatchPage(
      items: matches.skip(start).take(pageSize).toList(),
      total: matches.length,
      page: current,
      pageCount: pageCount,
    );
  }

  @override
  Future<WatchRequest> watchDetail(String code) async {
    await _respond();
    return _watchRequests.firstWhere((w) => w.code == code);
  }

  @override
  Future<WatchRequest> assignWatch(
    String code, {
    required String agentCode,
    required String fromDateTime,
    required String toDateTime,
    required WatchFrequency frequency,
    required ContactPriority priority,
    required String visitNote,
  }) async {
    await _respond();
    final agent = watchAgentOptions.firstWhere(
      (a) => a.code == agentCode,
      orElse: () =>
          const WatchAgentOption(code: '', label: '', authorized: false),
    );
    if (!agent.authorized) {
      throw const ExpiredPermissionException(
        'El permiso ya no está vigente. Solicita una nueva autorización al titular.',
      );
    }
    final i = _watchRequests.indexWhere((w) => w.code == code);
    final current = _watchRequests[i];
    if (!current.holderAuthActive) {
      throw const ExpiredPermissionException(
        'El permiso del titular ya no está vigente. No se guardó la asignación.',
      );
    }
    final updated = current.copyWith(
      assignedAgentCode: () => agentCode,
      status: WatchStatus.activa,
      fromDateTime: fromDateTime,
      toDateTime: toDateTime,
      frequency: frequency,
      priority: priority,
      visitNote: visitNote,
      history: [
        ...current.history,
        CareEvent(
          '27 nov · 18:00 · Coordinación',
          'Asignado a $agentCode (${frequency.label})',
        ),
      ],
    );
    _watchRequests[i] = updated;
    return updated;
  }

  @override
  Future<WatchRequest> reviewWatchDecision(
    String code, {
    required bool reject,
    required String reason,
  }) async {
    await _respond();
    final i = _watchRequests.indexWhere((w) => w.code == code);
    final current = _watchRequests[i];
    final nextStatus = reject ? WatchStatus.rechazada : WatchStatus.correccion;
    final updated = current.copyWith(
      status: nextStatus,
      history: [
        ...current.history,
        CareEvent(
          '27 nov · 08:30 · Coordinación',
          '${reject ? 'Solicitud rechazada' : 'Corrección solicitada'}: $reason',
        ),
      ],
    );
    _watchRequests[i] = updated;
    return updated;
  }

  @override
  Future<WatchInspection?> inspectionDraft(String watchCode) async {
    await _respond();
    return _inspectionDrafts[watchCode];
  }

  @override
  Future<WatchInspection> saveInspectionDraft(WatchInspection draft) async {
    await _respond();
    final saved = draft.copyWith(isDraft: true);
    _inspectionDrafts[draft.watchCode] = saved;
    return saved;
  }

  @override
  Future<WatchInspection> registerInspection(WatchInspection inspection) async {
    await _respond();
    final i = _watchRequests.indexWhere((w) => w.code == inspection.watchCode);
    final current = _watchRequests[i];
    if (!current.holderAuthActive || current.status != WatchStatus.activa) {
      throw const ExpiredPermissionException(
        'Solo puedes registrar visitas asignadas mientras tu permiso esté vigente.',
      );
    }
    final code = 'IN-${(_nextInspectionNumber++).toString().padLeft(3, '0')}';
    final saved = WatchInspection(
      code: code,
      watchCode: inspection.watchCode,
      inspectorCode: inspection.inspectorCode,
      visitedAt: inspection.visitedAt,
      result: inspection.result,
      reviewedArea: inspection.reviewedArea,
      findings: inspection.findings,
      evidencePhotoLabel: inspection.evidencePhotoLabel,
      nextReview: inspection.nextReview,
      isDraft: false,
    );
    _inspectionDrafts.remove(inspection.watchCode);
    _watchRequests[i] = current.copyWith(
      inspections: [saved, ...current.inspections],
      history: [
        ...current.history,
        CareEvent(
          '${inspection.visitedAt} · ${inspection.inspectorCode}',
          'Inspección $code · ${inspection.result.label}',
        ),
      ],
    );
    return saved;
  }

  // -------------------------------------------------------------------------
  // Registro reservado de apoyo y Red de apoyo autorizada
  // -------------------------------------------------------------------------

  @override
  Future<List<SupportRecord>> listSupportRecords(SupportFilter filter) async {
    await _respond();
    if (settings.scenario == DemoScenario.empty) return const [];
    final q = filter.query.trim().toLowerCase();
    return _supportRecords.where((r) {
      if (q.isNotEmpty && !r.code.toLowerCase().contains(q)) {
        return false;
      }
      if (filter.permission != null && r.status != filter.permission) {
        return false;
      }
      return true;
    }).toList();
  }

  @override
  Future<SupportRecord> supportDetail(String code) async {
    await _respond();
    return _supportRecords.firstWhere((r) => r.code == code);
  }

  @override
  Future<SupportRecord> registerSupportRequest({
    required String personName,
    required String supportNeeded,
    required String preferredContact,
    required String meetingPlace,
    required bool permissionGranted,
    required String permissionProof,
    required String permissionGrantedBy,
    required String permissionExpiresAt,
    required String permissionGrantedAt,
    required bool activateNow,
  }) async {
    await _respond();
    final nextNum = 14 + _supportRecords.length;
    final code = 'R-${nextNum.toString().padLeft(3, '0')}';
    final hasCompletePermission =
        permissionGranted &&
        permissionProof.trim().isNotEmpty &&
        permissionGrantedBy.trim().isNotEmpty &&
        permissionExpiresAt.trim().isNotEmpty &&
        permissionGrantedAt.trim().isNotEmpty;
    final status = activateNow && hasCompletePermission
        ? SupportPermissionStatus.valido
        : SupportPermissionStatus.pendiente;
    final record = SupportRecord(
      code: code,
      personName: personName.trim(),
      supportNeeded: supportNeeded.trim(),
      preferredContact: preferredContact.trim(),
      meetingPlace: meetingPlace.trim(),
      permissionGranted: permissionGranted,
      permissionProof: permissionProof.trim(),
      permissionGrantedBy: permissionGrantedBy.trim(),
      permissionExpiresAt: permissionExpiresAt.trim(),
      permissionGrantedAt: permissionGrantedAt.trim(),
      status: status,
      members: [
        AuthorizedSupportMember(
          id: 'mem-$code-1',
          name: 'Lucía Vega',
          scope: SupportScope.coordinacion,
          accessUntil: permissionExpiresAt.trim().isEmpty
              ? '30 dic 2026'
              : permissionExpiresAt.trim(),
        ),
      ],
      permissionLog: [
        CareEvent(
          status == SupportPermissionStatus.valido
              ? 'Autorización registrada'
              : 'Registro pendiente de permiso',
          status == SupportPermissionStatus.valido
              ? 'Fecha y responsable disponibles en la bitácora'
              : 'Sin permiso válido: el registro no se comparte',
        ),
      ],
    );
    _supportRecords.insert(0, record);
    return record;
  }

  @override
  Future<SupportRecord> confirmSupportPermission(
    String code, {
    String? permissionProof,
    String? permissionGrantedBy,
    String? permissionExpiresAt,
    String? permissionGrantedAt,
  }) async {
    await _respond();
    final i = _supportRecords.indexWhere((r) => r.code == code);
    final current = _supportRecords[i];
    final proof = permissionProof ?? current.permissionProof;
    final grantedBy = permissionGrantedBy ?? current.permissionGrantedBy;
    final expiresAt = permissionExpiresAt ?? current.permissionExpiresAt;
    final grantedAt = permissionGrantedAt ?? current.permissionGrantedAt;
    final updated = current.copyWith(
      permissionGranted: true,
      permissionProof: proof.isEmpty ? 'Acta firmada en visita' : proof,
      permissionGrantedBy: grantedBy.isEmpty
          ? 'Representante autorizado'
          : grantedBy,
      permissionExpiresAt: expiresAt.isEmpty ? '30 dic 2026' : expiresAt,
      permissionGrantedAt: grantedAt.isEmpty
          ? '27 nov 2026 · 09:30'
          : grantedAt,
      status: SupportPermissionStatus.valido,
      permissionLog: [
        ...current.permissionLog,
        const CareEvent(
          'Permiso verificado y activado',
          'Equipo asignado · Fecha y responsable registrados en bitácora',
        ),
      ],
    );
    _supportRecords[i] = updated;
    return updated;
  }

  @override
  Future<SupportRecord> addAuthorizedMember(
    String recordCode, {
    required String name,
    required SupportScope scope,
    required String accessUntil,
  }) async {
    await _respond();
    final i = _supportRecords.indexWhere((r) => r.code == recordCode);
    final current = _supportRecords[i];
    if (!current.canOpenNetwork) {
      throw const ExpiredPermissionException(
        'El registro no tiene un permiso general vigente.',
      );
    }
    final member = AuthorizedSupportMember(
      id: 'mem-${DateTime.now().microsecondsSinceEpoch}',
      name: name,
      scope: scope,
      accessUntil: accessUntil,
    );
    final updated = current.copyWith(
      members: [...current.members, member],
      permissionLog: [
        ...current.permissionLog,
        CareEvent(
          'Autorización añadida · $name',
          '${scope.label} · Vigente hasta $accessUntil',
        ),
      ],
    );
    _supportRecords[i] = updated;
    return updated;
  }

  @override
  Future<SupportRecord> withdrawMemberPermission(
    String recordCode,
    String memberId,
  ) async {
    await _respond();
    final i = _supportRecords.indexWhere((r) => r.code == recordCode);
    final current = _supportRecords[i];
    final target = current.members.firstWhere((m) => m.id == memberId);
    final updatedMembers = current.members
        .where((m) => m.id != memberId)
        .toList();
    final updated = current.copyWith(
      members: updatedMembers,
      permissionLog: [
        ...current.permissionLog,
        CareEvent(
          'Permiso retirado · ${target.name}',
          'Retirado por Equipo de apoyo · 27 nov 2026, 11:15',
        ),
      ],
    );
    _supportRecords[i] = updated;
    return updated;
  }

  // -------------------------------------------------------------------------
  // Seed data matching ADM-CUID wireframes
  // -------------------------------------------------------------------------

  static List<InstitutionalContact> _seedContacts() => const [
    InstitutionalContact(
      code: 'CT-009',
      institution: 'ECU 911',
      service: ContactService.emergencias,
      audience: ContactAudience.publico,
      phone: '911',
      email: 'ecu911.gob.ec',
      scheduleAndHelp:
          'Atención continua · 24/7. Emergencias y despacho integrado.',
      address: 'Av. Orillas del Zamora · Loja',
      priority: ContactPriority.urgente,
      status: ContactVisibilityStatus.publico,
      officialSource: 'https://www.ecu911.gob.ec',
      reviewedBy: 'Directiva · Ana Torres',
      reviewDate: '15 nov 2026',
    ),
    InstitutionalContact(
      code: 'CT-001',
      institution: 'Directiva barrial',
      service: ContactService.comunitario,
      audience: ContactAudience.soloDirectiva,
      phone: 'Por confirmar',
      email: 'directiva@example.com',
      scheduleAndHelp: 'Lunes a viernes · 09:00–17:00. Consultas comunitarias.',
      address: 'Casa comunal · Jipiro',
      priority: ContactPriority.normal,
      status: ContactVisibilityStatus.borrador,
      officialSource: '',
      reviewedBy: 'Pendiente de revisión',
      reviewDate: '',
    ),
    InstitutionalContact(
      code: 'CT-002',
      institution: 'Centro de salud',
      service: ContactService.salud,
      audience: ContactAudience.publico,
      phone: 'Por confirmar',
      email: '',
      scheduleAndHelp: 'Lunes a viernes · 08:00–16:30. Atención primaria.',
      address: 'Sector Jipiro Alto',
      priority: ContactPriority.alta,
      status: ContactVisibilityStatus.borrador,
      officialSource: '',
      reviewedBy: 'Pendiente de revisión',
      reviewDate: '',
    ),
    InstitutionalContact(
      code: 'CT-003',
      institution: 'Policía Nacional',
      service: ContactService.seguridad,
      audience: ContactAudience.publico,
      phone: 'Por confirmar',
      email: '',
      scheduleAndHelp: 'Atención 24/7 · UPC Jipiro.',
      address: 'UPC Jipiro Norte',
      priority: ContactPriority.alta,
      status: ContactVisibilityStatus.borrador,
      officialSource: '',
      reviewedBy: 'Pendiente de revisión',
      reviewDate: '',
    ),
    InstitutionalContact(
      code: 'CT-004',
      institution: 'Municipio de Loja',
      service: ContactService.servicios,
      audience: ContactAudience.soloDirectiva,
      phone: 'Por confirmar',
      email: '',
      scheduleAndHelp: 'Lunes a viernes · 08:00–17:00. Servicios públicos.',
      address: 'Bolívar y José Antonio Eguiguren',
      priority: ContactPriority.normal,
      status: ContactVisibilityStatus.oculto,
      officialSource: '',
      reviewedBy: 'Pendiente de revisión',
      reviewDate: '',
    ),
    InstitutionalContact(
      code: 'CT-005',
      institution: 'Cuerpo de Bomberos',
      service: ContactService.emergencias,
      audience: ContactAudience.publico,
      phone: 'Por confirmar',
      email: '',
      scheduleAndHelp: 'Atención continua · 24/7. Rescate e incendios.',
      address: 'Estación Norte · Loja',
      priority: ContactPriority.urgente,
      status: ContactVisibilityStatus.borrador,
      officialSource: '',
      reviewedBy: 'Pendiente de revisión',
      reviewDate: '',
    ),
    InstitutionalContact(
      code: 'CT-006',
      institution: 'Cruz Roja Loja',
      service: ContactService.salud,
      audience: ContactAudience.publico,
      phone: 'Por confirmar',
      email: '',
      scheduleAndHelp: 'Lunes a sábado · 08:00–18:00. Primeros auxilios.',
      address: 'Av. Universitaria · Loja',
      priority: ContactPriority.normal,
      status: ContactVisibilityStatus.borrador,
      officialSource: '',
      reviewedBy: 'Pendiente de revisión',
      reviewDate: '',
    ),
    InstitutionalContact(
      code: 'CT-007',
      institution: 'Fiscalía Provincial',
      service: ContactService.seguridad,
      audience: ContactAudience.soloDirectiva,
      phone: 'Por confirmar',
      email: '',
      scheduleAndHelp: 'Lunes a viernes · 08:00–17:00. Denuncias.',
      address: 'Centro · Loja',
      priority: ContactPriority.normal,
      status: ContactVisibilityStatus.borrador,
      officialSource: '',
      reviewedBy: 'Pendiente de revisión',
      reviewDate: '',
    ),
    InstitutionalContact(
      code: 'CT-008',
      institution: 'Defensoría del Pueblo',
      service: ContactService.servicios,
      audience: ContactAudience.equipoApoyo,
      phone: 'Por confirmar',
      email: '',
      scheduleAndHelp: 'Lunes a viernes · 08:30–17:00. Orientación ciudadana.',
      address: 'Centro · Loja',
      priority: ContactPriority.normal,
      status: ContactVisibilityStatus.borrador,
      officialSource: '',
      reviewedBy: 'Pendiente de revisión',
      reviewDate: '',
    ),
  ];

  static List<WatchRequest> _seedWatchRequests() => [
    const WatchRequest(
      code: 'VG-008',
      sectorLabel: 'Sector Norte · Vivienda autorizada',
      assignedAgentCode: null,
      status: WatchStatus.pendiente,
      fromDateTime: '27 nov 2026 · 18:00',
      toDateTime: '30 nov 2026 · 18:00',
      frequency: WatchFrequency.porTurno,
      priority: ContactPriority.normal,
      visitNote: 'Solo revisa desde afuera. No entres a la vivienda.',
      history: [
        CareEvent('Solicitud registrada', '27 nov · 08:00 · Solicitante'),
        CareEvent('Periodo revisado', '27 nov · 08:15 · Coordinación'),
      ],
    ),
    WatchRequest(
      code: 'VG-007',
      sectorLabel: 'Sector Norte · Acceso autorizado',
      assignedAgentCode: 'POL-001',
      status: WatchStatus.activa,
      fromDateTime: '26 nov 2026 · 18:00',
      toDateTime: '29 nov 2026 · 18:00',
      frequency: WatchFrequency.porTurno,
      priority: ContactPriority.normal,
      visitNote: 'Solo revisa desde afuera. No entres a la vivienda.',
      history: const [
        CareEvent('Solicitud registrada', '26 nov · 08:00 · Solicitante'),
        CareEvent('Asignada a POL-001', '26 nov · 09:10 · Coordinación'),
      ],
      inspections: const [
        WatchInspection(
          code: 'IN-042',
          watchCode: 'VG-007',
          inspectorCode: 'POL-001',
          visitedAt: '26 nov 2026 · 20:30',
          result: InspectionResult.sinNovedades,
          reviewedArea: 'Perímetro exterior',
          findings: 'Acceso principal cerrado y alumbrado exterior funcionando sin novedad.',
          nextReview: '27 nov 2026 · 10:30',
        ),
      ],
    ),
    const WatchRequest(
      code: 'VG-006',
      sectorLabel: 'Sector Centro · Acceso autorizado',
      assignedAgentCode: 'POL-002',
      status: WatchStatus.activa,
      fromDateTime: '26 nov 2026 · 20:00',
      toDateTime: '29 nov 2026 · 20:00',
      frequency: WatchFrequency.nocturna,
      priority: ContactPriority.alta,
      visitNote: 'Verificar cierre de portón exterior sin ingresar.',
      history: [
        CareEvent('Solicitud registrada', '26 nov · 10:00 · Solicitante'),
        CareEvent('Asignada a POL-002', '26 nov · 11:00 · Coordinación'),
      ],
    ),
    const WatchRequest(
      code: 'VG-005',
      sectorLabel: 'Sector Sur · Acceso cerrado',
      assignedAgentCode: 'POL-001',
      status: WatchStatus.finalizada,
      fromDateTime: '20 nov 2026 · 18:00',
      toDateTime: '23 nov 2026 · 18:00',
      frequency: WatchFrequency.porTurno,
      priority: ContactPriority.normal,
      visitNote: 'Solo revisa desde afuera. No entres a la vivienda.',
      holderAuthActive: false,
      history: [
        CareEvent('Solicitud registrada', '20 nov · 09:00 · Solicitante'),
        CareEvent('Asignada a POL-001', '20 nov · 10:00 · Coordinación'),
        CareEvent('Período finalizado', '23 nov · 18:00 · Sistema'),
      ],
      inspections: [
        WatchInspection(
          code: 'IN-040',
          watchCode: 'VG-005',
          inspectorCode: 'POL-001',
          visitedAt: '22 nov 2026 · 21:00',
          result: InspectionResult.sinNovedades,
          reviewedArea: 'Perímetro exterior',
          findings: 'Recorrido exterior completo sin alteraciones.',
          nextReview: 'Cierre de turno',
        ),
      ],
    ),
    const WatchRequest(
      code: 'VG-009',
      sectorLabel: 'Sector Sur · Vivienda autorizada',
      assignedAgentCode: null,
      status: WatchStatus.pendiente,
      fromDateTime: '28 nov 2026 · 18:00',
      toDateTime: '01 dic 2026 · 18:00',
      frequency: WatchFrequency.dosDiarias,
      priority: ContactPriority.alta,
      visitNote: 'Revisar cerramiento frontal desde la acera.',
      history: [
        CareEvent('Solicitud registrada', '27 nov · 09:30 · Solicitante'),
      ],
    ),
    const WatchRequest(
      code: 'VG-004',
      sectorLabel: 'Sector Norte · Acceso autorizado',
      assignedAgentCode: 'POL-001',
      status: WatchStatus.activa,
      fromDateTime: '25 nov 2026 · 18:00',
      toDateTime: '28 nov 2026 · 18:00',
      frequency: WatchFrequency.porTurno,
      priority: ContactPriority.normal,
      visitNote: 'Recorrido preventivo exterior.',
      history: [
        CareEvent('Solicitud registrada', '25 nov · 08:00 · Solicitante'),
      ],
    ),
    const WatchRequest(
      code: 'VG-003',
      sectorLabel: 'Sector Centro · Acceso autorizado',
      assignedAgentCode: 'POL-002',
      status: WatchStatus.activa,
      fromDateTime: '25 nov 2026 · 19:00',
      toDateTime: '29 nov 2026 · 19:00',
      frequency: WatchFrequency.nocturna,
      priority: ContactPriority.normal,
      visitNote: 'Recorrido exterior en horario nocturno.',
      history: [
        CareEvent('Solicitud registrada', '25 nov · 09:00 · Solicitante'),
      ],
    ),
    const WatchRequest(
      code: 'VG-002',
      sectorLabel: 'Sector Sur · Acceso autorizado',
      assignedAgentCode: 'POL-001',
      status: WatchStatus.activa,
      fromDateTime: '24 nov 2026 · 18:00',
      toDateTime: '28 nov 2026 · 18:00',
      frequency: WatchFrequency.porTurno,
      priority: ContactPriority.normal,
      visitNote: 'Solo revisa desde afuera.',
      history: [
        CareEvent('Solicitud registrada', '24 nov · 08:30 · Solicitante'),
      ],
    ),
    const WatchRequest(
      code: 'VG-001',
      sectorLabel: 'Sector Norte · Acceso autorizado',
      assignedAgentCode: 'POL-002',
      status: WatchStatus.activa,
      fromDateTime: '24 nov 2026 · 20:00',
      toDateTime: '28 nov 2026 · 20:00',
      frequency: WatchFrequency.dosDiarias,
      priority: ContactPriority.normal,
      visitNote: 'Revisar acceso exterior sin ingresar.',
      history: [
        CareEvent('Solicitud registrada', '24 nov · 09:15 · Solicitante'),
      ],
    ),
  ];

  static List<SupportRecord> _seedSupportRecords() => const [
    SupportRecord(
      code: 'R-014',
      personName: 'Persona atendida R-014',
      supportNeeded:
          'Acompañamiento comunitario y enlace con servicios locales.',
      preferredContact: 'Llamada a contacto de confianza',
      meetingPlace: 'Casa comunal · Jipiro',
      permissionGranted: true,
      permissionProof: 'Consentimiento firmado en ficha N.° 014',
      permissionGrantedBy: 'Persona atendida',
      permissionExpiresAt: '31 dic 2026',
      permissionGrantedAt: '25 nov 2026 · 10:00',
      status: SupportPermissionStatus.valido,
      members: [
        AuthorizedSupportMember(
          id: 'mem-1',
          name: 'Lucía Vega',
          scope: SupportScope.coordinacion,
          accessUntil: '31 dic 2026',
        ),
        AuthorizedSupportMember(
          id: 'mem-2',
          name: 'Contacto de confianza A',
          scope: SupportScope.acompanamiento,
          accessUntil: '31 dic 2026',
        ),
      ],
      permissionLog: [
        CareEvent(
          'Autorización registrada',
          'Fecha y responsable disponibles en la bitácora',
        ),
        CareEvent(
          'Permisos vigentes',
          'El equipo asignado puede consultar los cambios autorizados.',
        ),
      ],
    ),
    SupportRecord(
      code: 'R-015',
      personName: 'Persona atendida R-015',
      supportNeeded: 'Apoyo vecinal y verificación de contacto seguro.',
      preferredContact: 'Visita coordinada con representante',
      meetingPlace: '',
      permissionGranted: false,
      permissionProof: '',
      permissionGrantedBy: '',
      permissionExpiresAt: '',
      permissionGrantedAt: '',
      status: SupportPermissionStatus.pendiente,
      members: [],
      permissionLog: [
        CareEvent(
          'Registro pendiente de permiso',
          'Sin permiso válido: el registro no se comparte.',
        ),
      ],
    ),
  ];
}
