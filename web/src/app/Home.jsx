import { Link } from 'react-router';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { modules } from './catalog.js';
import { Card } from '../shared/components/Card.jsx';
import { Standalone } from '../shared/components/Standalone.jsx';
import { buttonStyles } from '../shared/components/buttonStyles.js';
export default function Home({ catalog = false }) {
  if (!catalog) return <Standalone>
    <ShieldCheck size={48} aria-hidden="true" /><h1>Barrio Seguro</h1>
    <p>Base del frontend web. El acceso de usuarios todavía no está implementado.</p>
    {import.meta.env.DEV && <Link className={buttonStyles('primary')} to="/dev">Abrir catálogo de desarrollo <ArrowRight size={20} aria-hidden="true" /></Link>}
  </Standalone>;
  return <><h1>Módulos de Barrio Seguro</h1><p className="text-muted">12 módulos · 88 referencias de diseño · entorno de desarrollo</p>
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">{modules.map((item) => <Card key={item.code}>
      <span className="text-sm font-bold text-primary">{item.code}</span><h2>{item.title}</h2>
      <p>{item.owner} · {item.views.length} diseños</p>
      <Link className={buttonStyles('secondary')} to={`/dev/${item.slug}`}>Ver referencias <ArrowRight size={18} aria-hidden="true" /></Link>
    </Card>)}</div></>;
}
