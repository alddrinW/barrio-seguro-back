import EventCard from './EventCard.jsx';

export default function EventList({
    events,
    attendingIds,
    emptyMessage,
    emptyAction = null,
}) {
    if (events.length === 0) {
        return (
            <div className="mor-part-empty">
                <p>{emptyMessage}</p>
                {emptyAction}
            </div>
        );
    }

    return (
        <ul className="mor-part-list">
            {events.map((event) => (
                <li key={event.id}>
                    <EventCard
                        event={event}
                        attending={attendingIds.includes(event.id)}
                    />
                </li>
            ))}
        </ul>
    );
}