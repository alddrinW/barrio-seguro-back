import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'package:movil/screens/seguridad/edit_user_access_screen.dart';
import 'package:movil/screens/seguridad/pending_reports_screen.dart';
import 'package:movil/screens/seguridad/roles_permissions_screen.dart';
import 'package:movil/screens/seguridad/security_hub_screen.dart';

void main() {
  testWidgets('SecurityHubScreen renders all 3 entry points', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: SecurityHubScreen()));

    expect(find.text('Seguridad y gestión'), findsOneWidget);
    expect(find.text('Roles y permisos'), findsOneWidget);
    expect(find.text('Editar usuario y acceso'), findsOneWidget);
    expect(find.text('Reportes por validar'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('RolesPermissionsScreen renders and switches role', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: RolesPermissionsScreen()));

    expect(find.text('Roles y permisos'), findsOneWidget);
    expect(find.text('Directiva'), findsWidgets);

    await tester.tap(find.text('Presidencia').first);
    await tester.pumpAndSettle();

    expect(find.text('ROL-02'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('EditUserAccessScreen opens role change and suspend/block modals',
      (tester) async {
    await tester.pumpWidget(const MaterialApp(home: EditUserAccessScreen()));

    expect(find.text('Editar usuario y acceso'), findsOneWidget);
    expect(find.text('Ana Torres'), findsWidgets);

    await tester.tap(find.text('Directiva').last);
    await tester.pumpAndSettle();
    await tester.tap(find.text('Presidencia').last);
    await tester.pumpAndSettle();

    await tester.ensureVisible(find.text('Guardar cambios'));
    await tester.tap(find.text('Guardar cambios'));
    await tester.pumpAndSettle();

    expect(find.text('Confirmar cambio de rol'), findsWidgets);
    await tester.ensureVisible(find.text('Confirmar cambio de rol').last);
    await tester.tap(find.text('Confirmar cambio de rol').last);
    await tester.pumpAndSettle();
    expect(find.text('Acceso actualizado'), findsOneWidget);

    await tester.ensureVisible(find.text('Suspender o bloquear acceso'));
    await tester.tap(find.text('Suspender o bloquear acceso'));
    await tester.pumpAndSettle();

    expect(find.text('Confirmar suspensión o bloqueo'), findsOneWidget);
    await tester.enterText(
      find.byType(TextField).last,
      'Reiterados reportes falsos en el sector.',
    );
    await tester.ensureVisible(find.text('Confirmar suspensión'));
    await tester.tap(find.text('Confirmar suspensión'));
    await tester.pumpAndSettle();

    expect(find.text('Usuario suspendido'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('PendingReportsScreen filters and opens review & derive modals',
      (tester) async {
    await tester.pumpWidget(const MaterialApp(home: PendingReportsScreen()));

    expect(find.text('Reportes por validar'), findsOneWidget);
    expect(find.text('Basura acumulada en la esquina'), findsOneWidget);

    await tester.tap(find.text('Revisar reporte').first);
    await tester.pumpAndSettle();
    expect(find.text('Revisar reporte'), findsWidgets);

    await tester.ensureVisible(find.text('Confirmar revisión'));
    await tester.tap(find.text('Confirmar revisión'));
    await tester.pumpAndSettle();
    expect(find.text('Reporte actualizado'), findsOneWidget);

    await tester.tap(find.text('Derivar reporte').first);
    await tester.pumpAndSettle();
    expect(find.text('Derivar reporte'), findsWidgets);

    await tester.enterText(
      find.byType(TextField).last,
      'Requiere atención municipal urgente.',
    );
    await tester.ensureVisible(find.text('Confirmar y derivar'));
    await tester.tap(find.text('Confirmar y derivar'));
    await tester.pumpAndSettle();
    expect(find.text('Reporte derivado'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
