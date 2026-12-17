import 'package:material_ui/material_ui.dart';

import '../models/care_participation_models.dart';

class CareParticipationStore extends ChangeNotifier {
  CareParticipationStore._();

  static final CareParticipationStore instance = CareParticipationStore._();

  final List<WatchRequest> _watchRequests = [
    WatchRequest(
      id: 'CV-015',
      homeName: 'Vivienda principal',
      address: 'Calle Los Alamos 12-40',
      sector: 'Sector Jipiro',
      departure: DateTime(2026, 12, 18),
      returnDate: DateTime(2026, 12, 23),
      status: WatchRequestStatus.enRevision,
      people: const [
        AuthorizedWatchPerson(
          id: 'titular',
          name: 'Ana Torres',
          role: 'Titular',
          granted: true,
          locked: true,
        ),
        AuthorizedWatchPerson(
          id: 'lucia',
          name: 'Lucía Vega',
          role: 'Coordinadora de vigilancia',
          granted: true,
        ),
      ],
      visits: const [],
      receivedNote: '16 dic. 2026 · Solicitud registrada',
      reviewNote: 'Actual · Pendiente de asignar ronda',
      scheduledNote: 'Sin fecha confirmada',
      finishedNote: 'Aún no finaliza',
    ),
    WatchRequest(
      id: 'CV-014',
      homeName: 'Ausencia anterior',
      address: 'Calle Los Alamos 12-40',
      sector: 'Sector Jipiro',
      departure: DateTime(2026, 11, 20),
      returnDate: DateTime(2026, 11, 24),
      status: WatchRequestStatus.finalizada,
      people: const [
        AuthorizedWatchPerson(
          id: 'titular',
          name: 'Ana Torres',
          role: 'Titular',
          granted: true,
          locked: true,
        ),
        AuthorizedWatchPerson(
          id: 'lucia',
          name: 'Lucía Vega',
          role: 'Coordinadora de vigilancia',
          granted: true,
        ),
      ],
      visits: const [
        WatchVisitItem(
          id: 'visita-014-1',
          dateLabel: '22 nov. 2026 · 19:15',
          author: 'Lucía Vega',
          summary: 'Recorrido exterior sin novedades en accesos ni luminaria.',
          notes: 'Portón asegurado. Sin llaves ni códigos registrados.',
        ),
      ],
      receivedNote: '20 nov. 2026 · Confirmada',
      reviewNote: 'Revisada por directiva',
      scheduledNote: '21 nov. 2026 · Ronda nocturna',
      finishedNote: '24 nov. 2026 · Período cerrado',
    ),
  ];

  final Set<String> _attendingEventIds = {'asamblea-diciembre'};
  PrivateHelpRecord? _lastHelpRecord;

  List<WatchRequest> get watchRequests => List.unmodifiable(_watchRequests);
  Set<String> get attendingEventIds => Set.unmodifiable(_attendingEventIds);
  PrivateHelpRecord? get lastHelpRecord => _lastHelpRecord;

  static const List<OfficialContactItem> officialContacts = [
    OfficialContactItem(
      id: 'policia',
      name: 'Policía Nacional',
      detail: 'UPC Jipiro · Atención y patrullaje del sector',
      channel: 'Canal institucional verificado · Línea directa 101 / 911',
      icon: Icons.local_police_outlined,
    ),
    OfficialContactItem(
      id: 'municipio',
      name: 'Municipio de Loja',
      detail: 'Atención ciudadana e infraestructura barrial',
      channel: 'Ventanilla ciudadana · Lunes a viernes 08:00–17:00',
      icon: Icons.account_balance_outlined,
    ),
    OfficialContactItem(
      id: 'bomberos',
      name: 'Cuerpo de Bomberos',
      detail: 'Prevención, rescates y consultas no urgentes',
      channel: 'Estación Norte Loja · Emergencias 911',
      icon: Icons.local_fire_department_outlined,
    ),
    OfficialContactItem(
      id: 'directiva',
      name: 'Directiva de Jipiro',
      detail: 'Orientación comunitaria y coordinación vecinal',
      channel: 'Casa comunal de Jipiro · Atención programada',
      icon: Icons.groups_outlined,
    ),
    OfficialContactItem(
      id: 'salud',
      name: 'Salud y apoyo social',
      detail: 'Orientación confidencial y acompañamiento',
      channel: 'Atención reservada por canal autorizado',
      icon: Icons.health_and_safety_outlined,
    ),
  ];

  static const List<String> helpTypes = [
    'Orientación psicológica o familiar',
    'Violencia o riesgo en el hogar',
    'Apoyo a persona adulta mayor o vulnerable',
    'Mediación vecinal confidencial',
    'Otra ayuda reservada',
  ];

  static const List<String> helpChannels = [
    'Llamada telefónica segura',
    'Mensaje por WhatsApp',
    'Visita coordinada con directiva',
    'Correo electrónico',
  ];

  static const List<CommunityEventItem> communityEvents = [
    CommunityEventItem(
      id: 'novena-navidena',
      title: 'Novena navideña barrial',
      category: 'Cultural',
      dayNumber: '16',
      monthShort: 'DIC',
      longDateLabel: 'Miércoles 16 de diciembre de 2026',
      timeRange: '19:00 a 20:00',
      place: 'Parque Jipiro',
      organizer: 'Comité de fiestas',
      description:
          'Encuentro navideño familiar con villancicos y compartir comunitario en la glorieta central.',
      capacity: 100,
      registeredCount: 41,
      registrationOpen: true,
    ),
    CommunityEventItem(
      id: 'asamblea-diciembre',
      title: 'Asamblea de diciembre',
      category: 'Asamblea',
      dayNumber: '18',
      monthShort: 'DIC',
      longDateLabel: 'Viernes 18 de diciembre de 2026',
      timeRange: '18:00 a 19:30',
      place: 'Casa comunal de Jipiro',
      organizer: 'Directiva barrial',
      description:
          'Reunión mensual para revisar avances de seguridad, luminarias y turnos de vigilancia de fin de año.',
      capacity: 60,
      registeredCount: 22,
      registrationOpen: true,
    ),
    CommunityEventItem(
      id: 'minga-comunitaria',
      title: 'Minga comunitaria del parque',
      category: 'Minga',
      dayNumber: '19',
      monthShort: 'DIC',
      longDateLabel: 'Sábado 19 de diciembre de 2026',
      timeRange: '09:00 a 12:00',
      place: 'Parque Jipiro',
      organizer: 'Directiva barrial',
      description:
          'Limpieza y mantenimiento de áreas verdes y senderos entre vecinos. Se recomienda llevar guantes.',
      capacity: 50,
      registeredCount: 18,
      registrationOpen: true,
    ),
    CommunityEventItem(
      id: 'taller-uso-responsable',
      title: 'Taller de uso responsable de Barrio Seguro',
      category: 'Taller',
      dayNumber: '22',
      monthShort: 'DIC',
      longDateLabel: 'Martes 22 de diciembre de 2026',
      timeRange: '16:00 a 17:00',
      place: 'Infocentro comunitario',
      organizer: 'Directiva barrial',
      description:
          'Sesión práctica para consultar el mapa, emitir avisos claros y usar correctamente los canales de emergencia.',
      capacity: 40,
      registeredCount: 12,
      registrationOpen: true,
    ),
    CommunityEventItem(
      id: 'jornada-espacios-publicos',
      title: 'Jornada de espacios públicos',
      category: 'Comunitario',
      dayNumber: '27',
      monthShort: 'DIC',
      longDateLabel: 'Domingo 27 de diciembre de 2026',
      timeRange: 'Por confirmar',
      place: null,
      organizer: 'Directiva barrial',
      description:
          'Inspección y priorización de mejoras en espacios públicos del barrio. Hora y lugar se confirmarán pronto.',
      capacity: null,
      registeredCount: 0,
      registrationOpen: false,
    ),
  ];

  WatchRequest? findRequestById(String id) {
    for (final request in _watchRequests) {
      if (request.id == id) return request;
    }
    return null;
  }

  CommunityEventItem? findEventById(String id) {
    for (final event in communityEvents) {
      if (event.id == id) return event;
    }
    return null;
  }

  bool isAttending(String eventId) => _attendingEventIds.contains(eventId);

  WatchRequest addWatchRequest({
    required String homeName,
    required String address,
    required DateTime departure,
    required DateTime returnDate,
    required bool includeCoordinator,
    String? extraContactName,
  }) {
    final nextNumber = 16 + _watchRequests.length;
    final people = <AuthorizedWatchPerson>[
      const AuthorizedWatchPerson(
        id: 'titular',
        name: 'Ana Torres',
        role: 'Titular',
        granted: true,
        locked: true,
      ),
      if (includeCoordinator)
        const AuthorizedWatchPerson(
          id: 'lucia',
          name: 'Lucía Vega',
          role: 'Coordinadora de vigilancia',
          granted: true,
        ),
      if (extraContactName != null && extraContactName.trim().isNotEmpty)
        AuthorizedWatchPerson(
          id: 'extra-${DateTime.now().millisecondsSinceEpoch}',
          name: extraContactName.trim(),
          role: 'Contacto de confianza',
          granted: true,
        ),
    ];

    final created = WatchRequest(
      id: 'CV-0$nextNumber',
      homeName: homeName.trim(),
      address: address.trim(),
      sector: 'Sector Jipiro',
      departure: departure,
      returnDate: returnDate,
      status: WatchRequestStatus.enRevision,
      people: people,
      visits: const [],
      receivedNote: 'Recién registrada',
      reviewNote: 'Actual · Sin asignación',
      scheduledNote: 'Sin fecha confirmada',
      finishedNote: 'Aún no finaliza',
    );
    _watchRequests.insert(0, created);
    notifyListeners();
    return created;
  }

  void revokeWatchAccess(String requestId, String personId) {
    final index = _watchRequests.indexWhere((r) => r.id == requestId);
    if (index < 0) return;
    final current = _watchRequests[index];
    final updatedPeople = [
      for (final person in current.people)
        person.id == personId && !person.locked
            ? person.copyWith(granted: false)
            : person,
    ];
    _watchRequests[index] = current.copyWith(people: updatedPeople);
    notifyListeners();
  }

  void submitHelpRequest({
    required String typeLabel,
    required String channelLabel,
    required String schedule,
  }) {
    _lastHelpRecord = PrivateHelpRecord(
      id: 'AR-024',
      typeLabel: typeLabel,
      channelLabel: channelLabel,
      schedule: schedule.trim().isEmpty ? 'Sin horario específico' : schedule.trim(),
      permissionActive: true,
    );
    notifyListeners();
  }

  void revokeHelpPermission() {
    if (_lastHelpRecord == null) return;
    _lastHelpRecord = _lastHelpRecord!.copyWith(permissionActive: false);
    notifyListeners();
  }

  void confirmAttendance(String eventId) {
    _attendingEventIds.add(eventId);
    notifyListeners();
  }

  void cancelAttendance(String eventId) {
    _attendingEventIds.remove(eventId);
    notifyListeners();
  }

  static String formatShortDate(DateTime date) {
    const months = [
      'ene.',
      'feb.',
      'mar.',
      'abr.',
      'may.',
      'jun.',
      'jul.',
      'ago.',
      'sep.',
      'oct.',
      'nov.',
      'dic.',
    ];
    return '${date.day} ${months[date.month - 1]} ${date.year}';
  }

  static String formatDateRange(DateTime start, DateTime end) {
    const months = [
      'ene.',
      'feb.',
      'mar.',
      'abr.',
      'may.',
      'jun.',
      'jul.',
      'ago.',
      'sep.',
      'oct.',
      'nov.',
      'dic.',
    ];
    if (start.year == end.year && start.month == end.month) {
      return '${start.day}–${end.day} ${months[start.month - 1]} ${start.year}';
    }
    return '${formatShortDate(start)} – ${formatShortDate(end)}';
  }
}
