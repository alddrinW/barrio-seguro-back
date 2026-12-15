import { Link, useSearchParams } from 'react-router';
import { Card } from './Card.jsx';
import { ToastProvider } from './Toast.jsx';
import { cn } from '../lib/cn.js';

const SCREEN_STATES = [
  { id: 'ready', label: 'Con datos' },
  { id: 'loading', label: 'Cargando' },
  { id: 'empty', label: 'Vacío' },
  { id: 'error', label: 'Error' },
];

// Visor de desarrollo de un módulo. screens: [{ id, code, title, component, props? }].
// Query params: ?pantalla=<id>&estado=<ready|loading|empty|error>. No lleva datos personales.
export function ScreenViewer({ screens }) {
  const [params] = useSearchParams();
  const active = screens.find((screen) => screen.id === params.get('pantalla'));
  const state = SCREEN_STATES.some((item) => item.id === params.get('estado')) ? params.get('estado') : 'ready';
  const Screen = active?.component;
  const link = (pantalla, estado) => `?pantalla=${pantalla}${estado && estado !== 'ready' ? `&estado=${estado}` : ''}`;
  const chip = 'inline-flex min-h-11 items-center rounded-lg border px-3 no-underline';

  return (
    <>
      <Card className="mt-6">
        <h2>Pantallas del módulo</h2>
        <ul aria-label="Pantallas" className="m-0 flex list-none flex-wrap gap-2 p-0">
          {screens.map((screen) => (
            <li key={screen.id}>
              <Link to={link(screen.id, state)} aria-current={screen.id === active?.id ? 'page' : undefined} className={cn(chip, screen.id === active?.id ? 'border-primary bg-primary text-white' : 'border-line bg-surface text-ink')}>
                <strong className="mr-2">{screen.code}</strong>{screen.title}
              </Link>
            </li>
          ))}
        </ul>
        {active && (
          <>
            <h3 className="mt-4">Estado de la pantalla</h3>
            <ul aria-label="Estado" className="m-0 flex list-none flex-wrap gap-2 p-0">
              {SCREEN_STATES.map((item) => (
                <li key={item.id}>
                  <Link to={link(active.id, item.id)} aria-current={item.id === state ? 'true' : undefined} className={cn(chip, item.id === state ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink')}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
      {active && (
        <ToastProvider>
          <div className="mt-6 rounded-xl border border-dashed border-line p-4 max-[600px]:p-2" key={`${active.id}-${state}`}>
            <Screen state={state} {...active.props} />
          </div>
        </ToastProvider>
      )}
    </>
  );
}
