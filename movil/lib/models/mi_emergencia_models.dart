/// Emergencia registrada por el morador (MOR-REP 35, 36 y 38).
class MyEmergency {
  final String code;
  final String place;
  final String description;
  final DateTime createdAt;

  const MyEmergency({
    required this.code,
    required this.place,
    required this.description,
    required this.createdAt,
  });

  /// Texto que se envía; se muestra igual en "Revisa lo que vas a enviar".
  static String describe(String place) => 'Necesito ayuda. Lugar: $place.';
}
