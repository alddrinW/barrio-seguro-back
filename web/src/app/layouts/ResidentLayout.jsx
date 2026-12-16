
import {
  House,
  Map,
  FileText,
  CalendarDays,
  Users,
  Phone,
  Bell,
  Siren,
  Check,
} from 'lucide-react';

import logo from '../../assets/logo-barrio-seguro.webp';
import { SkipLink } from '../../shared/components/SkipLink.jsx';
import { cn } from '../../shared/lib/cn.js';

const navigation = [
  { id: 'inicio', label: 'Inicio', icon: House },
  { id: 'mapa', label: 'Mapa', icon: Map },
  { id: 'avisos', label: 'Mis avisos', icon: FileText },
  { id: 'eventos', label: 'Eventos', icon: CalendarDays },
  { id: 'comunidad', label: 'Comunidad', icon: Users },
  { id: 'cuidado', label: 'Cuidar mi hogar', icon: House },
  { id: 'contactos', label: 'Contactos', icon: Phone },
];

export default function ResidentLayout({
  children,
  title = 'Inicio',
  active = 'inicio',
  onNavigate,
  onEmergency,
  onAlerts,
  onProfile,
}) {
  return (
    <div className="grid min-h-dvh grid-cols-[15rem_minmax(0,1fr)] bg-canvas text-ink max-[1000px]:grid-cols-[200px_minmax(0,1fr)] max-[760px]:grid-cols-[minmax(0,1fr)]">

      <SkipLink href="#resident-content" />

      {/* Menú lateral */}
      <aside className="sticky top-0 h-dvh overflow-y-auto border-r border-line bg-surface p-3 max-[760px]:static max-[760px]:h-auto max-[760px]:border-r-0 max-[760px]:border-b">

        <div className="mb-6 flex min-h-[68px] items-center gap-3 p-2">
            <img
                src={logo}
                alt=""
                className="block size-14 shrink-0 object-contain"
                width={56}
                height={56}
        />

          <div>
            <strong className="block text-base leading-[1.2]">BARRIO SEGURO</strong>
            <small className="mt-1 block text-[13px]">Jipiro · Loja</small>
          </div>
        </div>

        <nav
          className="flex flex-col gap-2 max-[760px]:grid max-[760px]:grid-cols-2"
          aria-label="Navegación del morador"
        >
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                className={cn(
                  'relative flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-lg bg-transparent px-4 py-3 text-left text-ink hover:bg-canvas [&>svg]:shrink-0 [&>svg]:text-muted',
                  active === item.id &&
                    "bg-primary-soft font-semibold text-primary before:absolute before:inset-y-[9px] before:left-0 before:w-1 before:rounded-sm before:bg-primary before:content-[''] [&>svg]:text-primary",
                )}
                aria-current={
                  active === item.id
                    ? 'page'
                    : undefined
                }
                onClick={() => onNavigate?.(item.id)}
              >
                <Icon size={22} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">

        {/* Encabezado */}
        <header className="flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-8 py-3 max-[1000px]:p-4">

          <strong className="text-[22px]">
            {title}
          </strong>

          <div className="flex items-center gap-4">

            <button
              type="button"
              className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 font-semibold text-ink hover:bg-primary-soft [&>svg]:text-primary"
              onClick={onAlerts}
            >
              <Bell size={21} aria-hidden="true" />
              Alertas
            </button>

            <button
              type="button"
              className="flex min-h-12 cursor-pointer items-center gap-3 bg-transparent p-1 text-left text-ink"
              onClick={onProfile}
            >
              <span
                className="grid size-11 place-items-center rounded-full bg-primary-soft font-bold text-primary"
                aria-hidden="true"
              >
                AT
              </span>

              <span className="flex flex-col">
                <strong>Ana Torres</strong>

                <small className="flex items-center gap-1 text-[13px] text-success">
                  <Check size={14} aria-hidden="true" />
                  Verificada
                </small>
              </span>
            </button>

          </div>
        </header>

        {/* Contenido de cada pantalla */}
        <main
          id="resident-content"
          className="min-w-0 flex-1 p-8 max-[1000px]:p-4"
          tabIndex={-1}
        >
          {children}
        </main>

        {/* Barra de emergencia */}
        <footer className="sticky bottom-0 z-[2] flex items-center justify-between gap-4 border-t border-line bg-surface px-8 py-5 max-[1000px]:p-4 max-[760px]:flex-col">

          <div className="flex items-center gap-3 text-base [&>svg]:shrink-0 [&>svg]:text-muted">
            <Phone size={22} aria-hidden="true" />

            <span>
              Si hay peligro inmediato, llama al 911.
            </span>
          </div>

          <button
            type="button"
            className="flex min-h-18 w-[336px] max-w-full cursor-pointer items-center justify-center gap-4 rounded-xl bg-danger p-4 text-[22px] font-bold text-white hover:brightness-90 max-[1000px]:w-[250px] max-[1000px]:text-lg max-[760px]:w-full"
            onClick={onEmergency}
          >
            <Siren size={30} aria-hidden="true" />
            EMERGENCIA
          </button>

        </footer>

      </div>
    </div>
  );
}
