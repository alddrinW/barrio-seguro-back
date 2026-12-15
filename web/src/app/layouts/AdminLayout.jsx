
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

import './admin-layout.css';
import logo from '../../assets/logo-barrio-seguro.webp';

const directivaNavigation = [
  { id: 'resumen', label: 'Resumen', icon: House },
  { id: 'emergencias', label: 'Emergencias', icon: Siren },
  { id: 'avisos', label: 'Avisos', icon: FileText },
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
    <div className="admin-layout">

      <a className="skip-link" href="#admin-content">
        Saltar al contenido
      </a>

      {/* Menú lateral */}
      <aside className="admin-sidebar">

        <div className="admin-brand">
          <img
            src={logo}
            alt=""
            className="admin-brand-logo"
            width={56}
            height={56}
            />

          <div>
            <strong>BARRIO SEGURO</strong>
            <small>Jipiro · Loja</small>
          </div>
        </div>

        <div className="admin-role-label">
          {roleLabel}
        </div>

        <nav
          className="admin-navigation"
          aria-label={`Navegación de ${roleLabel}`}
        >
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                className={`admin-nav-item ${
                  active === item.id
                    ? 'admin-nav-item--active'
                    : ''
                }`}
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
      <div className="admin-workspace">

        <header className="admin-header">

          <div className="admin-header-heading">
            <small>Panel de {roleLabel}</small>
            <strong>{title}</strong>
          </div>

          <div className="admin-header-actions">

            <button
              type="button"
              className="admin-alerts-button"
              onClick={onAlerts}
            >
              <Bell size={21} aria-hidden="true" />
              Alertas
            </button>

            <button
              type="button"
              className="admin-profile"
              onClick={onProfile}
            >
              <span
                className="admin-avatar"
                aria-hidden="true"
              >
                {initials}
              </span>

              <span className="admin-profile-info">
                <strong>{userName}</strong>
                <small>{roleLabel}</small>
              </span>
            </button>

          </div>
        </header>

        {/* Contenido dinámico */}
        <main
          id="admin-content"
          className="admin-content"
          tabIndex={-1}
        >
          {children}
        </main>

      </div>
    </div>
  );
}
