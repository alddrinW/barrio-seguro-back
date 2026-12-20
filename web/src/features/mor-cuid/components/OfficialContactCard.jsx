import {
  Flame,
  HeartPulse,
  Landmark,
  Shield,
  Users,
} from 'lucide-react';

const icons = {
  shield: Shield,
  landmark: Landmark,
  flame: Flame,
  users: Users,
  heart: HeartPulse,
};

export default function OfficialContactCard({ service }) {
  const Icon = icons[service.icon] || Shield;

  return (
    <article className="mor-cuid-service">
      <span className="mor-cuid-service-icon" aria-hidden="true">
        <Icon size={22} />
      </span>

      <span className="mor-cuid-service-copy">
        <strong>{service.name}</strong>
        <span>{service.detail}</span>
      </span>

      <span className="status">{service.channel}</span>
    </article>
  );
}
