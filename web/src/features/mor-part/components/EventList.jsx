import EventCard from './EventCard.jsx';

export default function EventList({
    events,
    attendingIds,
    emptyMessage,
    emptyAction = null,
}) {
    if (events.length === 0) {
        return (
            <div className="grid justify-items-center gap-3 py-6 text-center text-muted">
                <p className="m-0">{emptyMessage}</p>
                {emptyAction}
            </div>
        );
    }

    return (
        <ul className="m-0 grid list-none gap-3 p-0">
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