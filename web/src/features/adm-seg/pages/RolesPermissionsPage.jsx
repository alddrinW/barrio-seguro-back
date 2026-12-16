import { useState } from 'react';
import { LockKeyhole, Plus, ShieldCheck } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { roles } from '../data/mockUsers.js';

export default function RolesPermissionsPage() {
  const [selected, setSelected] = useState(roles[1]);

  return (
    <div className="grid gap-6">
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2>Roles y permisos</h2>
            <p className="text-muted">Consulta las responsabilidades y alcances de cada tipo de cuenta.</p>
          </div>
          <button type="button" className={buttonStyles('primary')}>
            <Plus size={20} aria-hidden="true" />
            Nuevo rol
          </button>
        </div>
      </Card>

      <div className="grid grid-cols-[minmax(300px,.8fr)_minmax(0,1.2fr)] gap-6 max-[900px]:grid-cols-1">
        <Card className="p-0 overflow-hidden">
          {roles.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => setSelected(role)}
              className={`flex w-full items-start gap-4 border-0 border-b border-line p-5 text-left last:border-b-0 ${selected.id === role.id ? 'bg-primary-soft' : 'bg-surface hover:bg-canvas'}`}
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-surface text-primary">
                <LockKeyhole size={22} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <strong className="block text-ink">{role.name}</strong>
                <small>{role.users} usuarios · {role.permissions} permisos</small>
              </span>
            </button>
          ))}
        </Card>

        <Card>
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <small>{selected.id}</small>
              <h2 className="mt-1">{selected.name}</h2>
            </div>
            <Status tone="success">Activo</Status>
          </div>
          <p className="text-muted">{selected.description}</p>

          <h3 className="mb-3 text-base">Permisos principales</h3>
          <ul className="mb-6 grid gap-3 pl-0 list-none">
            {['Consultar información comunitaria', 'Gestionar usuarios asignados', 'Validar solicitudes', 'Acceder a reportes y estadísticas'].map((permission) => (
              <li key={permission} className="flex items-center gap-3 rounded-lg border border-line p-3">
                <ShieldCheck size={19} className="text-success" aria-hidden="true" />
                {permission}
              </li>
            ))}
          </ul>
          <button type="button" className={buttonStyles('secondary')}>Editar permisos</button>
        </Card>
      </div>
    </div>
  );
}
