import 'dart:io';

import 'package:flutter_test/flutter_test.dart';

import 'package:movil/data/fake/demo_settings.dart';
import 'package:movil/data/fake/fake_interbarrial_repository.dart';
import 'package:movil/utils/privacy_guard.dart';

/// Regla de negocio: la red interbarrial nunca muestra nombres de personas,
/// ausencias, datos de cuidado, teléfonos ni direcciones exactas.
void main() {
  test('los modelos interbarriales no tienen campos de datos personales', () {
    final source = File('lib/models/interbarrial_models.dart')
        .readAsStringSync();
    final fields = RegExp(r'final\s+[\w<>?, ]+\s+(\w+);')
        .allMatches(source)
        .map((m) => m.group(1)!.toLowerCase())
        .toList();
    expect(fields, isNotEmpty);
    const forbidden = [
      'phone',
      'telefono',
      'address',
      'direccion',
      'absence',
      'ausencia',
      'care',
      'cuidado',
      'person',
      'persona',
      'resident',
      'morador',
      'firstname',
      'lastname',
    ];
    for (final f in fields) {
      for (final word in forbidden) {
        expect(
          f.contains(word),
          isFalse,
          reason: 'Campo "$f" sugiere un dato personal',
        );
      }
    }
  });

  test('los datos simulados no contienen teléfonos', () async {
    final repo = FakeInterbarrialRepository(
      settings: DemoSettings(baseLatency: Duration.zero),
    );
    final texts = <String>[
      for (final l in (await repo.overview()).links) ...[l.name, l.reason],
      for (final a in await repo.shareableAlerts()) ...[a.title, a.advice],
      for (final m in await repo.messages('la-paz')) ...[m.presidency, m.text],
    ];
    expect(texts.where(PrivacyGuard.containsPhone), isEmpty);
  });

  test('PrivacyGuard detecta teléfonos con o sin separadores', () {
    expect(PrivacyGuard.check('Llamen al 0991234512'), isNotNull);
    expect(PrivacyGuard.check('Llamen al 099 123 4512'), isNotNull);
    expect(PrivacyGuard.check('+593 99 123 4512'), isNotNull);
    expect(PrivacyGuard.check('Reunión el viernes 12 a las 18:00'), isNull);
    expect(PrivacyGuard.check('Alerta AL-024 en el sector'), isNull);
  });

  test('las estadísticas ocultan grupos de menos de 5 registros', () async {
    final repo = FakeInterbarrialRepository(
      settings: DemoSettings(baseLatency: Duration.zero),
    );
    final october = await repo.stats(month: 'Octubre 2026');
    final small = october.byNeighborhood.firstWhere(
      (b) => b.label == 'Zamora Huayco',
    );
    expect(small.count, isNull);

    final november = await repo.stats(month: 'Noviembre 2026');
    expect(november.byNeighborhood.every((b) => b.count != null), isTrue);
    expect(november.shared, 24);
  });
}
