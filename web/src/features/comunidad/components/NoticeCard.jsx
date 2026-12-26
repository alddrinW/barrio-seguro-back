import { Megaphone, Star } from 'lucide-react';

import { Card } from '../../../shared/components/Card.jsx';
import { Status } from '../../../shared/components/Feedback.jsx';
import { cn } from '../../../shared/lib/cn.js';
import { getNoticeMeta } from '../data/mockNotices.js';

export function NoticeCard({ notice }) {
  const meta = getNoticeMeta(notice);

  return (
    <Card className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-4 p-4 max-[600px]:grid-cols-[auto_minmax(0,1fr)]">
      <span
        aria-hidden="true"
        className={cn(
          'grid size-11 place-items-center rounded-lg',
          notice.featured ? 'bg-warning-soft text-warning-text' : 'bg-primary-soft text-primary',
        )}
      >
        <Megaphone size={22} />
      </span>

      <div className="min-w-0">
        <h2 className="mb-1 text-lg">{notice.title}</h2>
        <p className="mb-2">{notice.text}</p>
        <small>
          {meta.base}
          {meta.expires ? ` · ${meta.expires}` : ''}
        </small>
      </div>

      {notice.featured && (
        <Status tone="warning" icon={Star}>Destacado</Status>
      )}
    </Card>
  );
}
