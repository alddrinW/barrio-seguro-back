import { Info, AlertTriangle, Siren } from 'lucide-react';
import { Status } from '../../../shared/components/Feedback.jsx';
import { URGENCY_LEVELS } from '../data/mockReports.js';

const URGENCY_ICONS = {
  low: Info,
  important: AlertTriangle,
  critical: Siren,
};

/**
 * Selector de nivel de urgencia con texto, ícono y etiqueta de estado (no solo color).
 */
export default function UrgencySelector({ value, onChange, error }) {
  return (
    <fieldset className="mor-rep-fieldset" aria-invalid={error ? true : undefined}>
      <legend className="mor-rep-legend">Nivel de urgencia *</legend>
      <p className="mor-rep-hint">
        Indica qué tan pronto debe revisarse este aviso.
      </p>

      <div className="mor-rep-urgency-grid" role="radiogroup" aria-label="Nivel de urgencia">
        {URGENCY_LEVELS.map((level) => {
          const Icon = URGENCY_ICONS[level.id] ?? Info;
          const selected = value === level.id;

          return (
            <button
              key={level.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`mor-rep-urgency-card mor-rep-urgency-card--${level.id} ${
                selected ? 'mor-rep-urgency-card--selected' : ''
              }`}
              onClick={() => onChange(level.id)}
            >
              <div className="mor-rep-urgency-top">
                <span className="mor-rep-urgency-title">
                  <Icon size={20} aria-hidden="true" />
                  <strong>{level.label}</strong>
                </span>
                <Status tone={level.tone}>{level.badge}</Status>
              </div>
              <small>{level.description}</small>
            </button>
          );
        })}
      </div>

      {value === 'critical' && (
        <div className="mor-rep-inline-alert" role="note">
          <Siren size={20} aria-hidden="true" />
          <p>
            Si existe peligro inmediato para una persona, llama directamente al{' '}
            <strong>911</strong> o usa el botón global de emergencia en la barra inferior.
          </p>
        </div>
      )}

      {error && (
        <small className="error-text" role="alert">
          {error}
        </small>
      )}
    </fieldset>
  );
}
