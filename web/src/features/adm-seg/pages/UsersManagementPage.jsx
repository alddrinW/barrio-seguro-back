import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { users } from '../data/mockUsers.js';

export default function UsersManagementPage({ onEdit }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Todos');

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesQuery = !normalized
        || user.name.toLowerCase().includes(normalized)
        || user.email.toLowerCase().includes(normalized)
        || user.cedula.includes(normalized);
      return matchesQuery && (status === 'Todos' || user.status === status);
    });
  }, [query, status]);

  const toneByStatus = {
    Activo: 'success',
    Pendiente: 'warning',
    Suspendido: 'danger',
  };

  return (
    <div className="grid gap-6">
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2>Gestión de usuarios</h2>
            <p className="text-muted">Administra cuentas, roles y accesos de la comunidad.</p>
          </div>
          <button type="button" className={buttonStyles('primary')} onClick={() => onEdit(users[0])}>
            <Plus size={20} aria-hidden="true" />
            Nuevo usuario
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-[minmax(260px,1fr)_auto]">
          <label className="relative">
            <span className="sr-only">Buscar usuarios</span>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={20} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nombre, correo o cédula"
              className="min-h-12 w-full rounded-lg border border-field bg-surface py-3 pr-4 pl-12"
            />
          </label>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="min-h-12 rounded-lg border border-field bg-surface px-4"
            aria-label="Filtrar por estado"
          >
            {['Todos', 'Activo', 'Pendiente', 'Suspendido'].map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-line bg-canvas text-left">
                <th className="px-5 py-4">Usuario</th>
                <th className="px-5 py-4">Rol</th>
                <th className="px-5 py-4">Sector</th>
                <th className="px-5 py-4">Último acceso</th>
                <th className="px-5 py-4">Estado</th>
                <th className="px-5 py-4"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id} className="border-b border-line last:border-b-0">
                  <td className="px-5 py-4">
                    <strong className="block">{user.name}</strong>
                    <small>{user.email}</small>
                  </td>
                  <td className="px-5 py-4">{user.role}</td>
                  <td className="px-5 py-4">{user.sector}</td>
                  <td className="px-5 py-4">{user.lastAccess}</td>
                  <td className="px-5 py-4"><Status tone={toneByStatus[user.status]}>{user.status}</Status></td>
                  <td className="px-5 py-4 text-right">
                    <button type="button" className={buttonStyles('secondary')} onClick={() => onEdit(user)}>Editar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="p-8 text-center text-muted">No se encontraron usuarios.</p>}
        </div>
      </Card>
    </div>
  );
}
