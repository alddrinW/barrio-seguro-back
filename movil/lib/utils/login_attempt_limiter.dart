/// Bloqueo temporal tras varios intentos fallidos de inicio de sesión.
///
/// Supuesto del proyecto: 5 intentos → 15 minutos. Se cuenta por
/// identificador exista o no la cuenta, para no revelar cuáles existen.
class LoginAttemptLimiter {
  final int maxAttempts;
  final Duration lockDuration;
  final DateTime Function() _now;

  final Map<String, int> _failures = {};
  final Map<String, DateTime> _lockedUntil = {};

  LoginAttemptLimiter({
    this.maxAttempts = 5,
    this.lockDuration = const Duration(minutes: 15),
    DateTime Function()? now,
  }) : _now = now ?? DateTime.now;

  String _key(String identifier) => identifier.trim().toLowerCase();

  /// Tiempo de bloqueo restante, o `null` si se puede intentar.
  Duration? remainingLock(String identifier) {
    final key = _key(identifier);
    final until = _lockedUntil[key];
    if (until == null) return null;
    final left = until.difference(_now());
    if (left <= Duration.zero) {
      _lockedUntil.remove(key);
      _failures.remove(key);
      return null;
    }
    return left;
  }

  /// Registra un fallo. Devuelve el bloqueo si este fallo lo activó.
  Duration? registerFailure(String identifier) {
    final key = _key(identifier);
    final count = (_failures[key] ?? 0) + 1;
    _failures[key] = count;
    if (count >= maxAttempts) {
      _lockedUntil[key] = _now().add(lockDuration);
      return lockDuration;
    }
    return null;
  }

  int failures(String identifier) => _failures[_key(identifier)] ?? 0;

  void reset(String identifier) {
    final key = _key(identifier);
    _failures.remove(key);
    _lockedUntil.remove(key);
  }
}
