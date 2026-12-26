import { useState } from 'react';
import { Check, Lock } from 'lucide-react';

import { Button } from '../../../shared/components/Button.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { cn } from '../../../shared/lib/cn.js';

// 44 · Emitir voto. Una sola respuesta; exige elegir antes de pasar a la revisión.
export function VoteModal({ open, onClose, poll, choice, onChoice, onReview }) {
  const [error, setError] = useState('');

  function review() {
    if (!choice) {
      setError('Elige una respuesta para continuar.');
      return;
    }
    setError('');
    onReview();
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Emite tu voto"
      footer={(
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={review}>
            <Check size={18} aria-hidden="true" />
            Revisar voto
          </Button>
        </>
      )}
    >
      <h3 className="mb-1 text-xl">{poll.title}</h3>
      <p className="mb-4 text-sm text-muted">Cierre: {poll.closesLong}</p>

      <fieldset className="m-0 mb-4 border-0 p-0">
        <legend className="mb-2 font-semibold">Elige una respuesta</legend>

        <div className="grid gap-3">
          {poll.options.map((option) => (
            <label
              key={option.id}
              className={cn(
                'flex cursor-pointer items-start gap-3 rounded-lg border p-3',
                choice === option.id
                  ? 'border-primary bg-primary-soft/40'
                  : 'border-line bg-surface hover:bg-canvas',
              )}
            >
              <input
                type="radio"
                name="poll-choice"
                value={option.id}
                checked={choice === option.id}
                onChange={() => onChoice(option.id)}
                className="mt-1 size-4 accent-primary"
              />
              <span className="grid">
                <strong>{option.label}</strong>
                <small>{option.description}</small>
              </span>
            </label>
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-2 mb-0 text-sm text-danger">{error}</p>
        )}
      </fieldset>

      <div className="flex gap-3 rounded-lg bg-primary-soft p-3 text-primary">
        <Lock size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
        <div>
          <strong>Un voto por vecino verificado</strong>
          <p className="m-0 text-ink">
            Tu voto es privado. Revisa tu elección antes de confirmar.
          </p>
        </div>
      </div>
    </Modal>
  );
}
