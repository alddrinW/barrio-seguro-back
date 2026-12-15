import { NavLink, Outlet } from 'react-router';
import { ShieldCheck, LayoutDashboard } from 'lucide-react';
import { modules } from './catalog.js';
import { SkipLink } from '../shared/components/SkipLink.jsx';
import { cn } from '../shared/lib/cn.js';

const navLink = ({ isActive }) => cn(
  'flex min-h-12 flex-wrap items-center gap-x-2.5 gap-y-[5px] rounded-lg p-2.5 text-ink no-underline',
  isActive && 'bg-primary-soft font-bold text-primary',
);

export default function DevLayout() {
  return <div className="grid min-h-dvh grid-cols-[15rem_minmax(0,1fr)] max-[800px]:grid-cols-1">
    <SkipLink href="#contenido" />
    <aside className="border-r border-line bg-surface p-4 max-[800px]:border-r-0 max-[800px]:border-b">
      <div className="mt-2 mb-6 flex items-center gap-2.5 text-[19px]"><ShieldCheck aria-hidden="true" size={30} /><strong>Barrio Seguro</strong></div>
      <nav aria-label="Módulos de desarrollo" className="grid gap-1.5 max-[800px]:grid-cols-[repeat(auto-fit,minmax(145px,1fr))]">
        <NavLink to="/dev" end className={navLink}><LayoutDashboard size={20} aria-hidden="true" /> Catálogo</NavLink>
        <NavLink to="/dev/ui-kit" className={navLink}><span className="w-full text-xs text-muted">UI KIT</span><span>Componentes</span></NavLink>
        {modules.map((item) => <NavLink key={item.code} to={`/dev/${item.slug}`} className={navLink}><span className="w-full text-xs text-muted">{item.code}</span><span>{item.title}</span></NavLink>)}
      </nav>
    </aside>
    <div>
      <header className="flex min-h-20 items-center border-b border-line bg-white px-8 py-4 max-[800px]:p-4">Entorno de desarrollo · Sin datos reales</header>
      <main id="contenido" className="mx-auto max-w-[1440px] p-8 max-[800px]:p-4" tabIndex={-1}><Outlet /></main>
    </div>
  </div>;
}
