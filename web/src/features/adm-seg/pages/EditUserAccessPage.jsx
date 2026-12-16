import { useState } from 'react';
import { ArrowLeft, Save, ShieldCheck, UserRound } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';

export default function EditUserAccessPage({ user, onBack }) {
  const [role, setRole] = useState(user.role);
  const [status, setStatus] = useState(user.status);
  const [saved, setSaved] = useState(false);

  function saveChanges() {
    setSaved(true);
  }

  return (
    <div className="grid gap-6">
      <button type="button" className="flex w-fit items-center gap-2 rounded-lg border-0 bg-transparent p-2 font-semibold text-primary" onClick={onBack}>
        <ArrowLeft size={20} aria-hidden="true" />
        Volver a usuarios
      </button>

      <div className="grid grid-cols-[minmax(0,1.1fr)_minmax(300px,.9fr)] gap-6 max-[900px]:grid-cols-1">
        <Card>
          <div className="mb-6 flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
              <UserRound size={28} aria-hidden="true" />
            </span>
            <div>
              <h2 className="mb-1">{user.name}</h2>
              <p className="text-muted">{user.id} · {user.email}</p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-5 max-[620px]:grid-cols-1">
            <div><dt className="text-sm font-semibold text-muted">Cédula</dt><dd className="mt-1">{user.cedula}</dd></div>
            <div><dt className="text-sm font-semibold text-muted">Sector</dt><dd className="mt-1">{user.sector}</dd></div>
            <div><dt className="text-sm font-semibold text-muted">Último acceso</dt><dd className="mt-1">{user.lastAccess}</dd></div>
            <div><dt className="text-sm font-semibold text-muted">Estado actual</dt><dd className="mt-1"><Status tone={status === 'Activo' ? 'success' : status === 'Suspendido' ? 'danger' : 'warning'}>{status}</Status></dd></div>
          </dl>
        </Card>

        <Card>
          <span className="mb-4 grid size-11 place-items-center rounded-lg bg-primary-soft text-primary">
            <ShieldCheck size={24} aria-hidden="true" />
          </span>
          <h2>Acceso y rol</h2>

          <label className="mt-5 block">
            <span className="mb-2 block font-semibold">Rol asignado</span>
            <select value={role} onChange={(event) => setRole(event.target.value)} className="min-h-12 w-full rounded-lg border border-field bg-surface px-4">
              {['Superadministrador', 'Presidencia', 'Directiva', 'Morador', 'Autoridad'].map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>

          <label className="mt-5 block">
            <span className="mb-2 block font-semibold">Estado de la cuenta</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-12 w-full rounded-lg border border-field bg-surface px-4">
              {['Activo', 'Pendiente', 'Suspendido'].map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>

          <button type="button" className={buttonStyles('primary', 'mt-6 w-full')} onClick={saveChanges}>
            <Save size={20} aria-hidden="true" />
            Guardar cambios
          </button>
          {saved && <Status tone="success" className="mt-4 block">Cambios guardados</Status>}
        </Card>
      </div>
    </div>
  );
}
