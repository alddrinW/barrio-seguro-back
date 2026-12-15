import 'package:flutter_test/flutter_test.dart';

import 'package:movil/main.dart';

void main() {
  testWidgets('MOR-MAP-01 home renders', (WidgetTester tester) async {
    await tester.pumpWidget(const BarrioSeguroApp());

    expect(find.text('BARRIO SEGURO'), findsOneWidget);
    expect(find.text('Hola, Ana.'), findsOneWidget);
    expect(find.text('Registrar emergencia'), findsOneWidget);
    expect(find.text('Llamar al 911'), findsOneWidget);
  });
}
