import { useId } from 'react';
import { linearScale, niceMax, ticks } from '../lib/chartScale.js';

const W = 640;
const H = 280;
const M = { top: 12, right: 12, bottom: 56, left: 44 };

// data: [{ label, value }]. SVG propio, sin librerías. Incluye resumen en texto y tabla equivalente.
export function BarChart({ data, title, summary, unit = '' }) {
  const id = useId();
  const max = niceMax(Math.max(0, ...data.map((item) => item.value)));
  const y = linearScale(0, max, H - M.bottom, M.top);
  const slot = (W - M.left - M.right) / Math.max(1, data.length);
  return (
    <figure className="m-0 grid gap-3">
      <figcaption className="font-semibold">{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} className="h-auto w-full">
        <title id={`${id}-t`}>{title}</title>
        <desc id={`${id}-d`}>{summary}</desc>
        {ticks(max).map((tick) => (
          <g key={tick}>
            <line x1={M.left} x2={W - M.right} y1={y(tick)} y2={y(tick)} className="stroke-line" />
            <text x={M.left - 6} y={y(tick) + 4} textAnchor="end" className="fill-muted text-[11px]">{tick}</text>
          </g>
        ))}
        {data.map((item, index) => {
          const barW = Math.min(48, slot * 0.6);
          const x = M.left + slot * index + (slot - barW) / 2;
          return (
            <g key={item.label}>
              <rect x={x} y={y(item.value)} width={barW} height={Math.max(0, H - M.bottom - y(item.value))} rx="3" className="fill-primary" />
              <text x={x + barW / 2} y={y(item.value) - 4} textAnchor="middle" className="fill-ink text-[11px] font-semibold">{item.value}</text>
              <text x={x + barW / 2} y={H - M.bottom + 16} textAnchor="middle" className="fill-ink text-[11px]">{item.label}</text>
            </g>
          );
        })}
      </svg>
      {summary && <p className="m-0 text-sm">{summary}</p>}
      <details>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary">Ver datos en tabla</summary>
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{title}</caption>
          <thead><tr><th scope="col" className="border-b border-line py-2">Categoría</th><th scope="col" className="border-b border-line py-2 text-right">Valor{unit && ` (${unit})`}</th></tr></thead>
          <tbody>{data.map((item) => <tr key={item.label}><td className="border-b border-line py-2">{item.label}</td><td className="border-b border-line py-2 text-right">{item.value}</td></tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
