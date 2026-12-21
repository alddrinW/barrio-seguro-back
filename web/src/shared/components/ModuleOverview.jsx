import { Card } from './Card.jsx';
import { Status } from './Feedback.jsx';

const th = 'border-b border-line bg-canvas px-3 py-3.5 text-left';
const td = 'border-b border-line px-3 py-3.5 text-left';

export default function ModuleOverview({ module }) {
  const isAccModule = module.code === 'ACC';

  return <><span className="text-sm font-bold text-primary">{module.code}</span><h1>{module.title}</h1><p className="text-muted">Responsable inicial: {module.owner} · {module.views.length} referencias</p>
    <Card><h2>Inventario de diseños</h2><p>{isAccModule ? 'Vistas implementadas visualmente.' : 'Referencia para programar. Estas filas no representan pantallas implementadas.'}</p>
    <div className="overflow-x-auto"><table className="w-full border-collapse"><thead><tr><th scope="col" className={th}>Código</th><th scope="col" className={th}>Diseño</th><th scope="col" className={th}>Tipo</th>{isAccModule && <th scope="col" className={th}>Rama</th>}<th scope="col" className={th}>Estado</th></tr></thead>
    <tbody>{module.views.map((view) => <tr key={view.id}><td className={td}>{view.code}</td><td className={td}>{view.title}</td><td className={td}>{view.kind}</td>{isAccModule && <td className={td}><code>{view.branch}</code></td>}<td className={td}><Status tone={isAccModule ? 'success' : 'neutral'}>{isAccModule ? 'Implementado' : 'Pendiente'}</Status></td></tr>)}</tbody></table></div>{isAccModule && <p className="mt-4 text-sm text-muted">Nota: todo el módulo está implementado a nivel visual con datos ficticios; por ahora no está conectado a backend, tokens ni endpoints reales.</p>}</Card></>;
}
