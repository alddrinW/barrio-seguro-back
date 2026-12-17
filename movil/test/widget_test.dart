import 'package:flutter_test/flutter_test.dart';

import 'package:movil/main.dart';
import 'package:movil/navigation/app_routes.dart';

void main() {
  testWidgets('ACC 01 la app abre en Bienvenida', (WidgetTester tester) async {
    await tester.pumpWidget(const BarrioSeguroApp());

    expect(find.text('Juntos por un barrio más seguro'), findsOneWidget);
    expect(find.text('Ya tengo cuenta'), findsOneWidget);
    expect(find.text('Crear una cuenta'), findsOneWidget);
  });

  testWidgets('MOR-MAP-01 home renders', (WidgetTester tester) async {
    await tester.pumpWidget(
      const BarrioSeguroApp(initialRoute: AppRoutes.home),
    );

    expect(find.text('BARRIO SEGURO'), findsOneWidget);
    expect(find.text('Hola, Ana.'), findsOneWidget);
    expect(find.text('Registrar emergencia'), findsOneWidget);
    expect(find.text('Llamar al 911'), findsOneWidget);
  });
}
