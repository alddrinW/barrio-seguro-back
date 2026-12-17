import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/screens/adm_eventos/admin_events_list_screen.dart';

void main() {
  testWidgets('AdminEventsListScreen renders search, filters, and event cards',
      (tester) async {
    await tester.pumpWidget(const MaterialApp(home: AdminEventsListScreen()));

    expect(find.text('Eventos administrativos'), findsOneWidget);
    expect(find.text('6 eventos'), findsOneWidget);
    expect(find.text('Asamblea general de cierre de año'), findsOneWidget);

    await tester.enterText(find.byType(TextField), 'Minga');
    await tester.pumpAndSettle();

    expect(find.text('1 evento'), findsOneWidget);
    expect(
      find.text('Minga comunitaria de senderos y luminarias'),
      findsOneWidget,
    );

    await tester.enterText(find.byType(TextField), 'inexistente');
    await tester.pumpAndSettle();

    expect(
      find.text('No encontramos eventos con estos filtros'),
      findsOneWidget,
    );

    await tester.tap(find.text('Limpiar filtros').last);
    await tester.pumpAndSettle();
    expect(find.text('6 eventos'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('AdminEventsListScreen filters by type, status, and month',
      (tester) async {
    await tester.pumpWidget(const MaterialApp(home: AdminEventsListScreen()));

    await tester.tap(find.text('Simulacro de seguridad').first);
    await tester.pumpAndSettle();
    expect(find.text('1 evento'), findsOneWidget);
    expect(find.text('Simulacro de respuesta comunitaria'), findsOneWidget);

    await tester.tap(find.text('Todos').first);
    await tester.pumpAndSettle();
    expect(find.text('6 eventos'), findsOneWidget);

    await tester.tap(find.text('Todos').last);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Cancelado').last);
    await tester.pumpAndSettle();
    expect(find.text('1 evento'), findsOneWidget);
    expect(find.text('Jornada deportiva intermanzanas'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
