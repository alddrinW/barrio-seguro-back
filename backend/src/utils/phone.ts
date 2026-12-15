/**
 * Normaliza telefonos ecuatorianos al formato E.164 (+593...).
 * Acepta 09XXXXXXXX, 9XXXXXXXX, 0X XXX XXXX (fijo), 593..., +593...
 * Devuelve null si el numero no es valido.
 */
export function normalizeEcuadorPhone(raw: string): string | null {
  if (!raw) return null;
  let digits = raw.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (!/^\d+$/.test(digits)) return null;
  if (digits.startsWith("593")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  // Movil: 9 digitos empezando en 9; fijo: 8 digitos empezando en 2-7
  if (/^9\d{8}$/.test(digits) || /^[2-7]\d{7}$/.test(digits)) {
    return `+593${digits}`;
  }
  return null;
}
