import { NavLink, Outlet } from 'react-router';
import { ShieldCheck, LayoutDashboard } from 'lucide-react';
import { modules } from './catalog.js';
export default function DevLayout() {
  return <div className="shell">
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <aside className="sidebar"><div className="brand"><ShieldCheck aria-hidden="true" size={30} /><strong>Barrio Seguro</strong></div>
      <nav aria-label="Módulos de desarrollo"><NavLink to="/dev" end><LayoutDashboard size={20} aria-hidden="true" /> Catálogo</NavLink>
      {modules.map((item) => <NavLink key={item.code} to={`/dev/${item.slug}`}><span className="nav-code">{item.code}</span><span>{item.title}</span></NavLink>)}</nav>
    </aside>
    <div className="workspace"><header className="topbar">Entorno de desarrollo · Sin datos reales</header><main id="contenido" className="content" tabIndex={-1}><Outlet /></main></div>
  </div>;
}
