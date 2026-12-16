
import {
  House,
  Siren,
  FileText,
  Users,
  Map,
  ChartColumn,
  Phone,
  CalendarDays,
  ShieldCheck,
  LockKeyhole,
  SlidersHorizontal,
  Link2,
  ClipboardCheck,
  BookOpen,
  FolderOpen,
  Bell,
  Vote,
  Construction,
} from 'lucide-react';

import logo from '../../assets/logo-barrio-seguro.webp';
import { SkipLink } from '../../shared/components/SkipLink.jsx';
import { cn } from '../../shared/lib/cn.js';

const directivaNavigation = [
  { id: 'resumen', label: 'Resumen', icon: House },
  { id: 'emergencias', label: 'Emergencias', icon: Siren },
  { id: 'avisos', label: 'Avisos', icon: FileText },
  { id: 'reportes', label: 'Reportes por validar', icon: ClipboardCheck },
  { id: 'moradores', label: 'Moradores', icon: Users },
  { id: 'puntos', label: 'Puntos públicos', icon: Map },
  { id: 'censo', label: 'Censo familiar', icon: Users },
  { id: 'sectores', label: 'Sectores y capacidad', icon: ChartColumn },
  { id: 'contactos', label: 'Contactos', icon: Phone },
  { id: 'eventos', label: 'Eventos', icon: CalendarDays },
  { id: 'vigilancia', label: 'Vigilancia', icon: ShieldCheck },
  { id: 'moderacion', label: 'Moderación', icon: ShieldCheck },
  { id: 'estadisticas', label: 'Estadísticas', icon: ChartColumn },
  {
    id: 'grupos',
    label: 'Grupos comunitarios',
    icon: Users,
  },
  {
    id: 'votaciones',
    label: 'Votaciones',
    icon: Vote,
  },
  {
    id: 'infraestructura',
    label: 'Infraestructura',
    icon: Construction,
  },
  {
    id: 'apoyo',
    label: 'Apoyo reservado',
    icon: LockKeyhole,
  },
];

const navigationByRole = {
  directiva: directivaNavigation,

  presidencia: [
    ...directivaNavigation,
    {
      id: 'reglas',
      label: 'Reglas de validación',
      icon: SlidersHorizontal,
    },
    {
      id: 'sanciones',
      label: 'Sanciones',
      icon: ShieldCheck,
    },
    {
      id: 'interbarrial',
      label: 'Red interbarrial',
      icon: Link2,
    },
  ],

  superadmin: [
    { id: 'resumen', label: 'Resumen', icon: House },
    { id: 'usuarios', label: 'Usuarios', icon: Users },
    {
      id: 'roles',
      label: 'Roles y permisos',
      icon: LockKeyhole,
    },
    {
      id: 'sectores',
      label: 'Sectores y capacidad',
      icon: ChartColumn,
    },
    {
      id: 'catalogos',
      label: 'Catálogos',
      icon: BookOpen,
    },
    {
      id: 'estadisticas',
      label: 'Estadísticas',
      icon: ChartColumn,
    },
  ],

  autoridad: [
    { id: 'resumen', label: 'Resumen', icon: House },
    {
      id: 'expedientes',
      label: 'Expedientes asignados',
      icon: FolderOpen,
    },
    {
      id: 'vigilancia',
      label: 'Vigilancia',
      icon: ShieldCheck,
    },
    {
      id: 'inspecciones',
      label: 'Inspecciones',
      icon: ClipboardCheck,
    },
    {
      id: 'contactos',
      label: 'Contactos',
      icon: Phone,
    },
  ],
};

const roleLabels = {
  directiva: 'Directiva',
  presidencia: 'Presidencia',
  superadmin: 'Superadmin',
  autoridad: 'Autoridad',
};

export default function AdminLayout({
  children,
  role = 'directiva',
  title = 'Resumen',
  active = 'resumen',
  userName = 'Usuario de prueba',
  onNavigate,
  onAlerts,
  onProfile,
}) {
  const navigation = navigationByRole[role] ?? [];
  const roleLabel = roleLabels[role] ?? 'Rol no disponible';

  const initials = userName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  return (
    <div className="grid min-h-dvh grid-cols-[15rem_minmax(0,1fr)] bg-canvas text-ink max-[1000px]:grid-cols-[210px_minmax(0,1fr)] max-[760px]:grid-cols-[minmax(0,1fr)]">

      <SkipLink href="#admin-content" />

      {/* Menú lateral */}
      <aside className="sticky top-0 h-dvh overflow-y-auto border-r border-line bg-surface p-3 max-[760px]:static max-[760px]:h-auto max-[760px]:border-r-0 max-[760px]:border-b">

        <div className="mb-3 flex min-h-[68px] items-center gap-3 p-2">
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

        <div className="border-t border-line px-2 py-3 text-[13px] font-bold text-muted uppercase">
          {roleLabel}
        </div>

        <nav
          className="flex flex-col gap-1 max-[760px]:grid max-[760px]:grid-cols-2"
          aria-label={`Navegación de ${roleLabel}`}
        >
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                className={cn(
                  'relative flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-lg bg-transparent px-3 py-2.5 text-left text-[15px] text-ink hover:bg-canvas [&>svg]:shrink-0 [&>svg]:text-muted',
                  active === item.id &&
                    "bg-primary-soft font-semibold text-primary before:absolute before:inset-y-[9px] before:left-0 before:w-1 before:rounded-sm before:bg-primary before:content-[''] [&>svg]:text-primary",
                )}
                aria-current={
                  active === item.id
                    ? 'page'
                    : undefined
                }
                onClick={() =>
                  onNavigate?.(item.id, item.label)
                }
              >
                <Icon size={21} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

      </aside>

      {/* Espacio administrativo */}
      <div className="flex min-h-dvh min-w-0 flex-col">

        <header className="flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-8 py-3 max-[1000px]:p-4">

          <div className="flex flex-col">
            <small className="text-[13px]">Panel de {roleLabel}</small>
            <strong className="text-[22px]">{title}</strong>
          </div>

          <div className="flex items-center gap-4 max-[760px]:flex-wrap">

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
                {initials}
              </span>

              <span className="flex flex-col">
                <strong>{userName}</strong>
                <small>{roleLabel}</small>
              </span>
            </button>

          </div>
        </header>

        {/* Contenido dinámico */}
        <main
          id="admin-content"
          className="min-w-0 flex-1 p-8 max-[1000px]:p-4"
          tabIndex={-1}
        >
          {children}
        </main>

      </div>
    </div>
  );
}
