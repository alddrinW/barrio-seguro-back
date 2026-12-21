import { CheckCircle2, Clock3, MoreHorizontal, UserRound, XCircle } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';

const statusIcons = {
  verificado: CheckCircle2,
  pendiente: Clock3,
  rechazado: XCircle,
};

/** Tarjeta reutilizable de un integrante de la unidad familiar. */
export default function FamilyMemberCard({ member, onVisualAction }) {
  const Icon = statusIcons[member.verificationStatus] || Clock3;

  return (
    <Card className="acc-family-member-card">
      <div className="acc-family-member-card__header">
        <span className="acc-family-member-card__avatar" aria-hidden="true">
          <UserRound size={22} />
        </span>
        <div>
          <h3>{member.fullName}</h3>
          <p>{member.relationship}</p>
        </div>
      </div>

      <div className="acc-family-member-card__footer">
        <Status tone={member.verificationTone || 'neutral'}>
          <Icon size={15} aria-hidden="true" />
          {member.verificationLabel || 'Pendiente'}
        </Status>
        <Button
          variant="secondary"
          className="acc-family-member-card__action"
          onClick={() => onVisualAction?.(member)}
        >
          <MoreHorizontal size={18} aria-hidden="true" />
          Acciones
        </Button>
      </div>
    </Card>
  );
}