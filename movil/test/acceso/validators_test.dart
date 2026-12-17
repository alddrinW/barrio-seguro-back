import 'package:flutter_test/flutter_test.dart';

import 'package:movil/utils/login_attempt_limiter.dart';
import 'package:movil/utils/validators.dart';

void main() {
  group('Validators.password (mínimo 8, letras y números)', () {
    test('acepta letras y números con 8 o más caracteres', () {
      expect(Validators.password('Barrio2026'), isNull);
      expect(Validators.password('abcdefg1'), isNull);
    });

    test('rechaza menos de 8 caracteres', () {
      expect(Validators.password('abc1234'), isNotNull);
    });

    test('rechaza sin números o sin letras', () {
      expect(Validators.password('soloLetras'), isNotNull);
      expect(Validators.password('12345678'), isNotNull);
    });

    test('pide confirmar y detecta diferencias', () {
      expect(Validators.passwordConfirmation('Barrio2026', ''), isNotNull);
      expect(
        Validators.passwordConfirmation('Barrio2026', 'Barrio2027'),
        'Las contraseñas no coinciden.',
      );
      expect(
        Validators.passwordConfirmation('Barrio2026', 'Barrio2026'),
        isNull,
      );
    });
  });

  group('Validators.nationalId', () {
    test('exige 10 dígitos', () {
      expect(Validators.nationalId('0102030405'), isNull);
      expect(
        Validators.nationalId('123456789'),
        'Ingresa 10 dígitos y verifica el número.',
      );
      expect(Validators.nationalId('01020304ab'), isNotNull);
      expect(Validators.nationalId(''), isNotNull);
    });
  });

  group('Validators.phone', () {
    test('celular de 10 dígitos que empieza con 09', () {
      expect(Validators.phone('0991234512'), isNull);
      expect(Validators.phone('09'), 'Completa los 10 dígitos del teléfono.');
      expect(Validators.phone('1991234512'), isNotNull);
    });
  });

  group('Validators.email', () {
    test('valida formato y permite vacío cuando es opcional', () {
      expect(Validators.email('ana@example.com'), isNull);
      expect(Validators.email('ana@'), isNotNull);
      expect(Validators.email(''), isNotNull);
      expect(Validators.email('', required: false), isNull);
    });
  });

  group('Validators.communityCode', () {
    test('acepta el formato ABC-1234', () {
      expect(Validators.communityCode('JIP-2026'), isNull);
      expect(Validators.communityCode('jip-0000'), isNull);
      expect(Validators.communityCode('JIP2026'), isNotNull);
      expect(Validators.communityCode(''), isNotNull);
    });
  });

  group('Validators.invitationCode y collaboratorCode', () {
    test('invitationCode permite códigos alfanuméricos como JIP-VENC', () {
      expect(Validators.invitationCode('JIP-2026'), isNull);
      expect(Validators.invitationCode('jip-venc'), isNull);
      expect(Validators.invitationCode('JIP-AGOT'), isNull);
      expect(Validators.invitationCode('INVALIDO'), isNotNull);
      expect(Validators.invitationCode(''), isNotNull);
    });

    test('collaboratorCode acepta formato de colaborador', () {
      expect(Validators.collaboratorCode('JIP-COL-2026'), isNull);
      expect(Validators.collaboratorCode('JIP-2026'), isNull);
      expect(Validators.collaboratorCode('ABC'), isNotNull);
      expect(Validators.collaboratorCode(''), isNotNull);
    });
  });

  group('LoginAttemptLimiter (5 intentos → 15 minutos)', () {
    test('bloquea en el quinto fallo y libera a los 15 minutos', () {
      var now = DateTime(2026, 12, 16, 10);
      final limiter = LoginAttemptLimiter(now: () => now);

      for (var i = 0; i < 4; i++) {
        expect(limiter.registerFailure('0102030405'), isNull);
      }
      expect(limiter.remainingLock('0102030405'), isNull);
      expect(
        limiter.registerFailure('0102030405'),
        const Duration(minutes: 15),
      );

      now = now.add(const Duration(minutes: 14));
      expect(limiter.remainingLock('0102030405'), const Duration(minutes: 1));

      now = now.add(const Duration(minutes: 1));
      expect(limiter.remainingLock('0102030405'), isNull);
      expect(limiter.failures('0102030405'), 0);
    });

    test('un acceso correcto reinicia el contador', () {
      final limiter = LoginAttemptLimiter();
      limiter.registerFailure('ana@example.com');
      limiter.registerFailure('ANA@example.com ');
      expect(limiter.failures('ana@example.com'), 2);
      limiter.reset('ana@example.com');
      expect(limiter.failures('ana@example.com'), 0);
    });
  });
}
