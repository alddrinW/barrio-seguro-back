import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';

export default function CommunityCard({ icon: Icon, title, description, to }) {
    return (
        <Link
            to={to}
            className="grid h-full min-h-[120px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-line bg-surface p-6 text-ink no-underline hover:border-primary"
        >
            <span
                aria-hidden="true"
                className="grid size-14 place-items-center rounded-xl bg-primary-soft text-primary"
            >
                <Icon size={28} />
            </span>

            <span className="grid min-w-0 gap-0.5">
                <strong className="text-xl">{title}</strong>
                <span className="text-muted">{description}</span>
            </span>

            <ChevronRight size={22} aria-hidden="true" />
        </Link>
    );
}