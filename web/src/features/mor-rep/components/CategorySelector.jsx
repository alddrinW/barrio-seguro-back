import {
  Lightbulb,
  ShieldAlert,
  Wrench,
  Users,
  PawPrint,
  MessageSquarePlus,
} from 'lucide-react';
import { REPORT_CATEGORIES } from '../data/mockReports.js';

const CATEGORY_ICONS = {
  alumbrado: Lightbulb,
  actividad: ShieldAlert,
  infraestructura: Wrench,
  convivencia: Users,
  mascota: PawPrint,
  otro: MessageSquarePlus,
};

/**
 * Selector accesible de categoría para el formulario de nuevo aviso.
 */
export default function CategorySelector({ value, onChange, error }) {
  return (
    <fieldset className="mor-rep-fieldset" aria-invalid={error ? true : undefined}>
      <legend className="mor-rep-legend">Categoría del aviso *</legend>
      <p className="mor-rep-hint">
        Elige la opción que mejor describa la novedad en tu sector.
      </p>

      <div className="mor-rep-category-grid" role="radiogroup" aria-label="Categoría del aviso">
        {REPORT_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category.id] ?? MessageSquarePlus;
          const selected = value === category.id;

          return (
            <button
              key={category.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`mor-rep-choice-card ${
                selected ? 'mor-rep-choice-card--selected' : ''
              }`}
              onClick={() => onChange(category.id)}
            >
              <span className="mor-rep-choice-icon" aria-hidden="true">
                <Icon size={22} />
              </span>
              <span className="mor-rep-choice-body">
                <strong>{category.label}</strong>
                <small>{category.description}</small>
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <small className="error-text" role="alert">
          {error}
        </small>
      )}
    </fieldset>
  );
}
