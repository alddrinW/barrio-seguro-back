import { Link } from 'react-router';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { modules } from './catalog.js';
import { Card } from '../shared/components/Card.jsx';
export default function Home({ catalog = false }) {
  if (!catalog) return <main className="standalone">
    <ShieldCheck size={48} aria-hidden="true" /><h1>Barrio Seguro</h1>
    <p>Base del frontend web. El acceso de usuarios todavía no está implementado.</p>
    {import.meta.env.DEV && <Link className="button button--primary" to="/dev">Abrir catálogo de desarrollo <ArrowRight size={20} aria-hidden="true" /></Link>}
  </main>;
  return <><h1>Módulos de Barrio Seguro</h1><p className="muted">12 módulos · 88 referencias de diseño · entorno de desarrollo</p>
    <div className="module-grid">{modules.map((item) => <Card key={item.code}>
      <span className="eyebrow">{item.code}</span><h2>{item.title}</h2>
      <p>{item.owner} · {item.views.length} diseños</p>
      <Link className="button button--secondary" to={`/dev/${item.slug}`}>Ver referencias <ArrowRight size={18} aria-hidden="true" /></Link>
    </Card>)}</div></>;
}
