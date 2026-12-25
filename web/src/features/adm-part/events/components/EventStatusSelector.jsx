import { Select } from '../../../../shared/components/Select.jsx';
import { EVENT_STATUSES, getNextStatuses } from '../data/mockAdminEvents.js';

// Muestra solo los estados a los que se puede pasar desde el estado actual.
export function EventStatusSelector({ currentStatus, value, onChange, error }) {
  const options = getNextStatuses(currentStatus).map((status) => ({
    value: status,
    label: EVENT_STATUSES[status].label,
  }));

  return (
    <Select
      label="Nuevo estado"
      required
      options={options}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      error={error}
    />
  );
}
