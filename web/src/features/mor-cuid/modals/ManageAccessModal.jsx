import { Button } from '../../../shared/components/Button.jsx';
import CuidModal from '../components/CuidModal.jsx';

export default function ManageAccessModal({
  open,
  request,
  onClose,
  onRevoke,
}) {
  if (!request) return null;

  return (
    <CuidModal
      open={open}
      title="Gestionar acceso"
      description="Solo las personas elegidas pueden ver este seguimiento. Puedes retirar el permiso."
      onClose={onClose}
    >
      <div>
        {request.people.map((person) => (
          <article className="mor-cuid-person" key={person.id}>
            <span className="mor-cuid-person-copy">
              <strong>{person.name}</strong>
              <span>
                {person.role}
                {person.locked ? ' · Siempre puede entrar' : ''}
                {!person.granted ? ' · Permiso retirado en este ejemplo' : ''}
              </span>
            </span>

            {!person.locked && person.granted && (
              <Button
                variant="secondary"
                onClick={() => onRevoke(person)}
              >
                Retirar acceso
              </Button>
            )}
          </article>
        ))}
      </div>

      <div className="mor-cuid-dialog-actions">
        <Button variant="secondary" onClick={onClose}>Cerrar</Button>
      </div>
    </CuidModal>
  );
}
