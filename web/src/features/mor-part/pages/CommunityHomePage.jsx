import { Lock, Megaphone, Users, Vote, Wrench } from 'lucide-react';

import CommunityCard from '../components/CommunityCard.jsx';
import { page } from '../ui.js';

// Destino provisional: el catálogo del módulo COMUNIDAD.
// Se reemplazará cuando se integren las pantallas 41, 42, 43 y de solicitudes.
const COMMUNITY_DESTINATION = '/dev/comunidad';

const communitySections = [
    {
        id: 'grupos',
        icon: Users,
        title: 'Grupos comunitarios',
        description: 'Conoce los grupos del barrio',
    },
    {
        id: 'anuncios',
        icon: Megaphone,
        title: 'Anuncios del barrio',
        description: 'Lee los comunicados de la directiva',
    },
    {
        id: 'votaciones',
        icon: Vote,
        title: 'Votaciones',
        description: 'Participa en las decisiones',
    },
    {
        id: 'solicitudes',
        icon: Wrench,
        title: 'Solicitudes de obra',
        description: 'Propón y apoya mejoras',
    },
];

export default function CommunityHomePage() {
    return (
        <section className={page} aria-labelledby="mor-part-community-heading">
            <h1 id="mor-part-community-heading" className="m-0">
                Comunidad
            </h1>

            <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 max-[800px]:grid-cols-1">
                {communitySections.map((section) => (
                    <li key={section.id}>
                        <CommunityCard
                            icon={section.icon}
                            title={section.title}
                            description={section.description}
                            to={COMMUNITY_DESTINATION}
                        />
                    </li>
                ))}
            </ul>

            <p className="m-0 flex items-center gap-2 text-sm text-muted">
                <Lock size={18} aria-hidden="true" />
                No se publican direcciones de viviendas ni listas privadas de asistentes.
            </p>
        </section>
    );
}