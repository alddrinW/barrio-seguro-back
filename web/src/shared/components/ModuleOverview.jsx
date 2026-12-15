import { Card } from './Card.jsx';
import { Status } from './Feedback.jsx';
export default function ModuleOverview({ module }) {
  return <><span className="eyebrow">{module.code}</span><h1>{module.title}</h1><p className="muted">Responsable inicial: {module.owner} · {module.views.length} referencias</p>
    <Card><h2>Inventario de diseños</h2><p>Referencia para programar. Estas filas no representan pantallas implementadas.</p>
    <div className="table-scroll"><table><thead><tr><th scope="col">Código</th><th scope="col">Diseño</th><th scope="col">Tipo</th><th scope="col">Estado</th></tr></thead>
    <tbody>{module.views.map((view) => <tr key={view.id}><td>{view.code}</td><td>{view.title}</td><td>{view.kind}</td><td><Status>Pendiente</Status></td></tr>)}</tbody></table></div></Card></>;
}
