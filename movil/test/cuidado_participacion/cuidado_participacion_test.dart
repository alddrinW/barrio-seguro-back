import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/screens/cuidado_participacion/community_events_screen.dart';
import 'package:movil/screens/cuidado_participacion/ecu_911_screen.dart';
import 'package:movil/screens/cuidado_participacion/event_detail_screen.dart';
import 'package:movil/screens/cuidado_participacion/my_absences_screen.dart';
import 'package:movil/screens/cuidado_participacion/official_contacts_screen.dart';
import 'package:movil/screens/cuidado_participacion/participa_cuida_hub_screen.dart';
import 'package:movil/screens/cuidado_participacion/private_help_screen.dart';
import 'package:movil/screens/cuidado_participacion/register_absence_screen.dart';
import 'package:movil/screens/cuidado_participacion/watch_tracking_screen.dart';

void main() {
  testWidgets('ParticipaCuidaHubScreen renders MOR-CUID and MOR-PART entries', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        localizationsDelegates: const [DefaultMaterialLocalizations.delegate],
        home: ParticipaCuidaHubScreen(),
      ),
    );

    expect(find.text('Participa y cuida tu barrio'), findsOneWidget);
    expect(find.text('Mis ausencias'), findsOneWidget);
    expect(find.text('Registrar ausencia'), findsOneWidget);
    expect(find.text('Seguimiento de vigilancia'), findsOneWidget);
    expect(find.text('Contactos oficiales y ECU 911'), findsOneWidget);
    expect(find.text('Ayuda reservada'), findsOneWidget);
    expect(find.text('Eventos comunitarios'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('MyAbsencesScreen and WatchTrackingScreen render', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        localizationsDelegates: const [DefaultMaterialLocalizations.delegate],
        home: MyAbsencesScreen(),
      ),
    );
    expect(find.text('Mis ausencias'), findsOneWidget);
    expect(find.text('CV-015'), findsOneWidget);

    await tester.pumpWidget(
      MaterialApp(
        localizationsDelegates: const [DefaultMaterialLocalizations.delegate],
        home: WatchTrackingScreen(requestId: 'CV-014'),
      ),
    );
    expect(find.text('Seguimiento de vigilancia'), findsOneWidget);
    expect(find.text('Historial finalizado'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('RegisterAbsenceScreen navigates step 1 to step 2', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        localizationsDelegates: const [DefaultMaterialLocalizations.delegate],
        home: RegisterAbsenceScreen(),
      ),
    );

    expect(find.text('Paso 1 de 2 · Datos de la ausencia'), findsOneWidget);

    await tester.enterText(find.byType(TextField).at(0), 'Vivienda principal');
    await tester.enterText(find.byType(TextField).at(1), 'Av. Jipiro 204');
    await tester.enterText(find.byType(TextField).at(2), '0991234567');
    await tester.ensureVisible(find.byType(CheckboxListTile));
    await tester.tap(find.byType(CheckboxListTile));
    await tester.pump();

    final continueButton = find.widgetWithText(
      ElevatedButton,
      'Continuar al paso 2',
    );
    await tester.ensureVisible(continueButton);
    await tester.pumpAndSettle();
    await tester.tap(continueButton);
    await tester.pumpAndSettle();

    expect(find.text('Paso 2 de 2 · Solicitar vigilancia'), findsOneWidget);
    expect(find.text('Enviar solicitud'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets(
    'OfficialContactsScreen, Ecu911Screen, and PrivateHelpScreen render',
    (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          localizationsDelegates: const [DefaultMaterialLocalizations.delegate],
          home: OfficialContactsScreen(),
        ),
      );
      expect(find.text('Contactos oficiales'), findsOneWidget);
      expect(find.text('Policía Nacional'), findsOneWidget);

      await tester.pumpWidget(
        MaterialApp(
          localizationsDelegates: const [DefaultMaterialLocalizations.delegate],
          home: Ecu911Screen(),
        ),
      );
      expect(find.text('ECU 911'), findsOneWidget);
      expect(find.text('Llamar al 911'), findsOneWidget);

      await tester.pumpWidget(
        MaterialApp(
          localizationsDelegates: const [DefaultMaterialLocalizations.delegate],
          home: PrivateHelpScreen(),
        ),
      );
      expect(find.text('Ayuda reservada'), findsOneWidget);
      expect(find.text('Revisar solicitud'), findsOneWidget);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets('CommunityEventsScreen and EventDetailScreen attendance flow', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        localizationsDelegates: const [DefaultMaterialLocalizations.delegate],
        home: CommunityEventsScreen(),
      ),
    );
    expect(find.text('Eventos comunitarios'), findsOneWidget);
    expect(find.text('Próximos'), findsOneWidget);
    expect(find.text('Novena navideña barrial'), findsOneWidget);

    await tester.tap(find.textContaining('Mis eventos'));
    await tester.pumpAndSettle();
    expect(find.text('Asamblea de diciembre'), findsOneWidget);

    await tester.pumpWidget(
      MaterialApp(
        localizationsDelegates: const [DefaultMaterialLocalizations.delegate],
        home: EventDetailScreen(eventId: 'novena-navidena'),
      ),
    );
    expect(find.text('Confirmar asistencia'), findsOneWidget);

    await tester.ensureVisible(find.text('Confirmar asistencia'));
    await tester.tap(find.text('Confirmar asistencia'));
    await tester.pumpAndSettle();

    expect(find.text('Asistencia confirmada'), findsWidgets);
    expect(find.text('Cancelar asistencia'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
