import { Eye, Globe, Heart, ShieldCheck, Sprout, Users } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { IconButton } from '../../../shared/components/IconButton.jsx';
import { memberLabel } from '../data/mockGroups.js';

const icons = {
  Seguridad: ShieldCheck,
  Ambiente: Sprout,
  Cultura: Users,
  'Apoyo vecinal': Heart,
  Deportes: Globe,
};

export function GroupCard({ group, onOpen }) {
  const Icon = icons[group.category] ?? Users;

  return (
    <Card className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-11 place-items-center rounded-lg bg-primary-soft text-primary"
        >
          <Icon size={22} />
        </span>
        <span className="text-sm font-bold text-primary">{group.category}</span>
      </div>

      <h2 className="m-0 text-lg">{group.name}</h2>
      <p className="m-0 flex-1 text-sm text-muted">{group.description}</p>

      <div className="flex items-center justify-between gap-3">
        <small>{memberLabel(group)}</small>
        <IconButton
          variant="secondary"
          icon={Eye}
          label={`Ver ${group.name}`}
          className="text-primary"
          onClick={() => onOpen(group.id)}
        />
      </div>
    </Card>
  );
}
