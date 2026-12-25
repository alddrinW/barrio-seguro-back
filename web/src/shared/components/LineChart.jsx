import { useId } from 'react';
import { linearScale, niceMax, ticks } from '../lib/chartScale.js';

const W = 640;
const H = 280;
const M = { top: 12, right: 16, bottom: 44, left: 44 };
// Cada serie se distingue por color, forma de marcador y trazo (no solo por color).
const STYLES = [
  { stroke: 'stroke-primary', fill: 'fill-primary', dash: undefined, marker: 'circle' },
  { stroke: 'stroke-warning-accent', fill: 'fill-warning-accent', dash: '6 4', marker: 'square' },
  { stroke: 'stroke-success', fill: 'fill-success', dash: '2 4', marker: 'diamond' },
];

function Marker({ kind, x, y, className }) {
  if (kind === 'square') return <rect x={x - 4} y={y - 4} width="8" height="8" className={className} />;
  if (kind === 'diamond') return <path d={`M${x} ${y - 5}L${x + 5} ${y}L${x} ${y + 5}L${x - 5} ${y}Z`} className={className} />;
  return <circle cx={x} cy={y} r="4" className={className} />;
}

// labels: eje X. series: [{ name, values }] (hasta 3). Incluye leyenda, resumen y tabla equivalente.
export function LineChart({ labels, series, title, summary }) {
  const id = useId();
  const max = niceMax(Math.max(0, ...series.flatMap((item) => item.values)));
  const y = linearScale(0, max, H - M.bottom, M.top);
  const x = linearScale(0, Math.max(1, labels.length - 1), M.left, W - M.right);
  return (
    <figure className="m-0 grid gap-3">
      <figcaption className="font-semibold">{title}</figcaption>
      <ul aria-label="Leyenda" className="m-0 flex list-none flex-wrap gap-4 p-0 text-sm">
        {series.map((item, index) => (
          <li key={item.name} className="inline-flex items-center gap-2">
            <svg width="28" height="12" aria-hidden="true"><line x1="0" x2="28" y1="6" y2="6" strokeWidth="2.5" strokeDasharray={STYLES[index].dash} className={STYLES[index].stroke} /></svg>
            {item.name}
          </li>
        ))}
      </ul>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-t`} aria-describedby={`${id}-d`} className="h-auto w-full">
        <title id={`${id}-t`}>{title}</title>
        <desc id={`${id}-d`}>{summary}</desc>
        {ticks(max).map((tick) => (
          <g key={tick}>
            <line x1={M.left} x2={W - M.right} y1={y(tick)} y2={y(tick)} className="stroke-line" />
            <text x={M.left - 6} y={y(tick) + 4} textAnchor="end" className="fill-muted text-[11px]">{tick}</text>
          </g>
        ))}
        {labels.map((label, index) => <text key={label} x={x(index)} y={H - M.bottom + 18} textAnchor="middle" className="fill-ink text-[11px]">{label}</text>)}
        {series.map((item, s) => (
          <g key={item.name}>
            <polyline fill="none" strokeWidth="2.5" strokeDasharray={STYLES[s].dash} className={STYLES[s].stroke} points={item.values.map((value, index) => `${x(index)},${y(value)}`).join(' ')} />
            {item.values.map((value, index) => <Marker key={labels[index]} kind={STYLES[s].marker} x={x(index)} y={y(value)} className={STYLES[s].fill} />)}
          </g>
        ))}
      </svg>
      {summary && <p className="m-0 text-sm">{summary}</p>}
      <details>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary">Ver datos en tabla</summary>
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{title}</caption>
          <thead><tr><th scope="col" className="border-b border-line py-2">Periodo</th>{series.map((item) => <th key={item.name} scope="col" className="border-b border-line py-2 text-right">{item.name}</th>)}</tr></thead>
          <tbody>{labels.map((label, index) => <tr key={label}><th scope="row" className="border-b border-line py-2 font-normal">{label}</th>{series.map((item) => <td key={item.name} className="border-b border-line py-2 text-right">{item.values[index]}</td>)}</tr>)}</tbody>
        </table>
      </details>
    </figure>
  );
}
