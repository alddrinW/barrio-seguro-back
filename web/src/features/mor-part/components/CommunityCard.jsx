import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';

export default function CommunityCard({ icon: Icon, title, description, to }) {
    return (
        <Link to={to} className="mor-part-community-card">
            <span className="mor-part-community-icon" aria-hidden="true">
                <Icon size={28} />
            </span>

            <span className="mor-part-community-text">
                <strong>{title}</strong>
                <span>{description}</span>
            </span>

            <ChevronRight size={22} aria-hidden="true" />
        </Link>
    );
}