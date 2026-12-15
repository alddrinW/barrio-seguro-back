import { Lock, MessageSquare } from 'lucide-react';
import { cn } from '../../../shared/lib/cn.js';

export function ConversationList({ conversations, activeId, onSelect }) {
  if (conversations.length === 0) return <p className="p-3 text-muted">No hay conversaciones con ese nombre.</p>;
  return (
    <ul aria-label="Conversaciones" className="m-0 grid list-none gap-1 p-0">
      {conversations.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            aria-current={item.id === activeId ? 'true' : undefined}
            onClick={() => onSelect(item.id)}
            className={cn('grid min-h-18 w-full cursor-pointer gap-0.5 rounded-lg border p-3 text-left', item.id === activeId ? 'border-primary bg-primary-soft' : 'border-transparent bg-transparent hover:bg-canvas')}
          >
            <span className="flex items-center justify-between gap-2">
              <strong className="inline-flex items-center gap-2">{item.readOnly ? <Lock size={16} aria-hidden="true" /> : <MessageSquare size={16} aria-hidden="true" />}{item.neighborhoodName}</strong>
              <small className="text-muted">{item.lastTime}</small>
            </span>
            <span className="truncate text-sm text-muted">{item.lastMessage}</span>
            {item.readOnly && <small className="text-muted">Solo lectura</small>}
          </button>
        </li>
      ))}
    </ul>
  );
}
