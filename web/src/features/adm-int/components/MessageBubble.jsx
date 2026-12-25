import { cn } from '../../../shared/lib/cn.js';

// El texto se pinta siempre como texto (React lo escapa); nunca como HTML.
// Sin indicadores de leído ni entregado: la mensajería real queda fuera de alcance.
export function MessageBubble({ message, authorName }) {
  const mine = message.author === 'me';
  return (
    <li className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
      <div className={cn('max-w-[min(32rem,85%)] rounded-xl px-3 py-2', mine ? 'bg-primary text-white' : 'bg-neutral-soft text-ink')}>
        <p className="m-0 mb-1 text-sm font-semibold">{mine ? 'Tú' : authorName}</p>
        <p className="m-0 break-words whitespace-pre-wrap">{message.text}</p>
        <small className={cn('mt-1 block text-right', mine ? 'text-white/85' : 'text-muted')}>{message.time}</small>
      </div>
    </li>
  );
}
