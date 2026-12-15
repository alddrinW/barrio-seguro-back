import { Button } from '../../../shared/components/Button.jsx';

export default function SupportContactCard({ contact, onEdit }) {
  return (
    <article className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-4">
      <div>
        <strong>{contact.name}</strong>
        <p className="m-0 text-sm text-muted">{contact.role}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-sm text-primary">
          {contact.status === 'vigente' ? 'Vigente' : 'Retirado'}
        </span>
        {contact.status === 'vigente' && (
          <Button variant="secondary" onClick={() => onEdit(contact)}>Editar</Button>
        )}
      </div>
    </article>
  );
}
