import { useState } from 'react';
import { Plus, Save } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { buttonStyles } from '../../../shared/components/buttonStyles.js';
import { reglasValidacion } from '../data/mockAvisos.js';

export default function ValidationRulesPage() {
  const [rules, setRules] = useState(reglasValidacion);
  const [saved, setSaved] = useState(false);

  function toggleRule(id) {
    setRules((current) => current.map((rule) => rule.id === id ? { ...rule, required: !rule.required } : rule));
  }

  return (
    <div className="grid gap-6">
      <Card>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2>Reglas de validación</h2>
            <p className="text-muted">Define requisitos obligatorios para validar residentes y pertenencia.</p>
          </div>
          <button type="button" className={buttonStyles('primary')}><Plus size={20} aria-hidden="true" />Nueva regla</button>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        <div className="divide-y divide-line">
          {rules.map((rule) => (
            <div key={rule.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-3">
                  <strong>{rule.title}</strong>
                  <Status tone={rule.required ? 'success' : 'neutral'}>{rule.required ? 'Obligatoria' : 'Opcional'}</Status>
                </div>
                <p className="mb-0 text-muted">{rule.description}</p>
              </div>
              <button type="button" role="switch" aria-checked={rule.required} onClick={() => toggleRule(rule.id)} className={`relative h-7 w-12 rounded-full ${rule.required ? 'bg-primary' : 'bg-field'}`} aria-label={`Cambiar ${rule.title}`}>
                <span className={`absolute top-1 size-5 rounded-full bg-white transition-transform ${rule.required ? 'left-6' : 'left-1'}`} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex items-center justify-end gap-4">
        {saved && <Status tone="success">Cambios guardados</Status>}
        <button type="button" className={buttonStyles('primary')} onClick={() => setSaved(true)}><Save size={20} aria-hidden="true" />Guardar cambios</button>
      </div>
    </div>
  );
}
