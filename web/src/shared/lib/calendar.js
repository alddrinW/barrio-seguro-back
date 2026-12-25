// Lógica pura del calendario. Semana desde el lunes. Las fechas se manejan como 'AAAA-MM-DD'.

export function toIsoDate(year, monthIndex, day) {
  return `${String(year).padStart(4, '0')}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseIsoDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, monthIndex: month - 1, day };
}

// Cuadrícula de semanas (cada una con 7 días). Los días de otros meses llevan `inMonth: false`.
export function buildMonthGrid(year, monthIndex) {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const offset = (first.getUTCDay() + 6) % 7; // lunes = 0
  const start = Date.UTC(year, monthIndex, 1 - offset);
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const weeks = Math.ceil((offset + daysInMonth) / 7);
  const grid = [];
  for (let week = 0; week < weeks; week += 1) {
    const row = [];
    for (let weekday = 0; weekday < 7; weekday += 1) {
      const date = new Date(start + (week * 7 + weekday) * 86400000);
      row.push({
        iso: toIsoDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
        day: date.getUTCDate(),
        inMonth: date.getUTCMonth() === monthIndex,
      });
    }
    grid.push(row);
  }
  return grid;
}

export function addDays(iso, amount) {
  const { year, monthIndex, day } = parseIsoDate(iso);
  const date = new Date(Date.UTC(year, monthIndex, day + amount));
  return toIsoDate(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function addMonths(year, monthIndex, amount) {
  const date = new Date(Date.UTC(year, monthIndex + amount, 1));
  return { year: date.getUTCFullYear(), monthIndex: date.getUTCMonth() };
}

export function isWithin(iso, min, max) {
  return (!min || iso >= min) && (!max || iso <= max);
}
