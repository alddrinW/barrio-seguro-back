// Datos ficticios de ADM-TERR 13.

export const sectors = [
  { id: 'sec-01', name: 'Jipiro Norte', capacity: 120, occupied: 74 },
  { id: 'sec-02', name: 'Jipiro Centro', capacity: 150, occupied: 118 },
  { id: 'sec-03', name: 'Jipiro Sur', capacity: 100, occupied: 97 },
  { id: 'sec-04', name: 'Las Palmas', capacity: 80, occupied: 80 },
  { id: 'sec-05', name: 'El Mirador', capacity: 60, occupied: 21 },
  { id: 'sec-06', name: 'San Vicente', capacity: 90, occupied: 93 },
];

// Nivel de ocupación. Siempre se comunica con texto, no solo con color.
export function capacityInfo(occupied, capacity) {
  const percent = capacity > 0 ? Math.round((occupied / capacity) * 100) : 0;
  let level = 'normal';
  let label = 'Con espacio';
  if (percent > 100) { level = 'excedido'; label = 'Capacidad excedida'; }
  else if (percent >= 100) { level = 'lleno'; label = 'Sector lleno'; }
  else if (percent >= 85) { level = 'atencion'; label = 'Cerca del límite'; }
  return { percent, level, label, text: `${occupied} de ${capacity} familias · ${percent} %` };
}

// Resultado de validar una nueva capacidad. `warning` explica el efecto cuando queda por debajo de la ocupación.
export function validateCapacity(value, occupied) {
  const number = Number(value);
  if (value === '' || value === null || Number.isNaN(number)) return { ok: false, error: 'Escribe la capacidad como número.' };
  if (!Number.isInteger(number)) return { ok: false, error: 'La capacidad debe ser un número entero.' };
  if (number < 1) return { ok: false, error: 'La capacidad mínima es 1.' };
  if (number > 1000) return { ok: false, error: 'La capacidad máxima es 1000.' };
  if (number < occupied) {
    return { ok: true, number, warning: `Hay ${occupied} familias registradas: con ${number} el sector quedaría excedido y no se podrán registrar más familias hasta liberar espacio.` };
  }
  return { ok: true, number, warning: null };
}

export function summarizeSectors(list) {
  const capacity = list.reduce((total, sector) => total + sector.capacity, 0);
  const occupied = list.reduce((total, sector) => total + sector.occupied, 0);
  return {
    sectors: list.length,
    capacity,
    occupied,
    free: Math.max(0, capacity - occupied),
    full: list.filter((sector) => sector.occupied >= sector.capacity).length,
  };
}
