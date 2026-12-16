// Datos ficticios para el desarrollo visual de MOR-PART.
// No representan eventos ni asistentes reales.
import { getResidentPath } from '../../../app/navigation/residentNavigation.js';

export const MONTH_NAMES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const WEEKDAY_NAMES = [
    'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado',
];

export const INITIAL_MONTH = { year: 2026, month: 11 }; // Diciembre (0-11)

export const EVENT_STATUS_LABELS = {
    abierta: 'Inscripción abierta',
    'por-confirmar': 'Por confirmar',
};

export const mockEvents = [
    {
        id: 'taller-uso-responsable',
        title: 'Taller de uso responsable',
        fullTitle: 'Taller de uso responsable de Barrio Seguro',
        shortTitle: 'Taller',
        date: '2026-12-04',
        start: '16:00',
        end: '17:00',
        place: 'Casa comunal',
        placeFull: 'Casa comunal de Jipiro',
        organizer: 'Directiva barrial',
        description:
            'Un encuentro práctico para consultar el mapa, emitir avisos claros y reconocer cuándo acudir a los canales de emergencia.',
        capacity: 40,
        registered: 12,
        status: 'abierta',
    },
    {
        id: 'asamblea-diciembre',
        title: 'Asamblea de diciembre',
        shortTitle: 'Asamblea',
        date: '2026-12-10',
        start: '18:00',
        end: '19:30',
        place: 'Casa comunal',
        placeFull: 'Casa comunal de Jipiro',
        organizer: 'Directiva barrial',
        description:
            'Reunión mensual para revisar los avances del barrio y acordar las próximas actividades.',
        capacity: 60,
        registered: 22,
        status: 'abierta',
    },
    {
        id: 'novena-navidena',
        title: 'Novena navideña barrial',
        shortTitle: 'Novena',
        date: '2026-12-16',
        start: '19:00',
        end: '20:00',
        place: 'Parque Jipiro',
        placeFull: 'Parque Jipiro',
        organizer: 'Comité de fiestas',
        description:
            'Primera noche de la novena con villancicos y chocolate caliente para las familias del barrio.',
        capacity: 100,
        registered: 41,
        status: 'abierta',
    },
    {
        id: 'jornada-espacios-publicos',
        title: 'Jornada de espacios públicos',
        shortTitle: 'Jornada',
        date: '2026-12-18',
        start: null,
        end: null,
        place: null,
        placeFull: null,
        organizer: 'Directiva barrial',
        description:
            'Jornada para revisar y mejorar los espacios públicos del barrio. La hora y el lugar se confirmarán próximamente.',
        capacity: null,
        registered: 0,
        status: 'por-confirmar',
    },
    {
        id: 'minga-comunitaria',
        title: 'Minga comunitaria',
        shortTitle: 'Minga',
        date: '2026-12-19',
        start: '09:00',
        end: '12:00',
        place: 'Parque Jipiro',
        placeFull: 'Parque Jipiro',
        organizer: 'Directiva barrial',
        description:
            'Limpieza y cuidado del parque entre vecinos. Se recomienda llevar guantes y ropa cómoda.',
        capacity: 50,
        registered: 18,
        status: 'abierta',
    },
];

function parseDate(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    return { year, month, day };
}

export function getEventPath(eventId) {
    return `${getResidentPath('eventos')}?evento=${eventId}`;
}

export function getEventById(id) {
    return mockEvents.find((event) => event.id === id) ?? null;
}

export function getEventDay(event) {
    return parseDate(event.date).day;
}

export function getEventMonthShort(event) {
    const { month } = parseDate(event.date);
    return MONTH_NAMES[month - 1].slice(0, 3).toUpperCase();
}

export function formatLongDate(iso) {
    const { year, month, day } = parseDate(iso);
    const weekday = WEEKDAY_NAMES[new Date(year, month - 1, day).getDay()];
    return `${weekday} ${day} de ${MONTH_NAMES[month - 1].toLowerCase()} de ${year}`;
}

export function formatTimeRange(event) {
    if (!event.start) return 'Por confirmar';
    return event.end ? `${event.start} a ${event.end}` : event.start;
}

export function formatEventMeta(event) {
    if (!event.start) return 'Hora por confirmar';
    return event.place ? `${event.start} · ${event.place}` : event.start;
}

export function sortEvents(events) {
    return [...events].sort((a, b) => a.date.localeCompare(b.date));
}

export function getEventsOfMonth(events, year, month) {
    return sortEvents(
        events.filter((event) => {
            const parsed = parseDate(event.date);
            return parsed.year === year && parsed.month - 1 === month;
        })
    );
}

export function getAvailableSpots(event, isAttending) {
    if (event.capacity === null) return null;
    return event.capacity - event.registered - (isAttending ? 1 : 0);
}