// Escalas puras para los gráficos SVG.

// Máximo "redondo" para el eje: 1, 2, 5 × 10^n que cubra el valor.
export function niceMax(value) {
  if (!(value > 0)) return 1;
  const exponent = Math.floor(Math.log10(value));
  const base = 10 ** exponent;
  const fraction = value / base;
  const step = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return step * base;
}

export function linearScale(domainMin, domainMax, rangeMin, rangeMax) {
  const span = domainMax - domainMin || 1;
  return (value) => rangeMin + ((value - domainMin) / span) * (rangeMax - rangeMin);
}

export function ticks(max, count = 4) {
  return Array.from({ length: count + 1 }, (_, index) => (max / count) * index);
}
