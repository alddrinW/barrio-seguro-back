import { Check } from 'lucide-react';
import { timelineFor } from '../data/watchFormat.js';

export default function WatchTimeline({ request }) {
  const steps = timelineFor(request);

  return (
    <ol className="mor-cuid-timeline">
      {steps.map((step) => (
        <li
          key={step.id}
          aria-current={step.state === 'current' ? 'step' : undefined}
        >
          <span
            className={`mor-cuid-step-mark mor-cuid-step-mark--${step.state}`}
            aria-hidden="true"
          >
            {step.state === 'done' && <Check size={14} />}
            {step.state === 'current' && <span className="mor-cuid-step-dot" />}
          </span>

          <span className="mor-cuid-step-copy">
            <strong>{step.label}</strong>
            <span>{step.note}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
