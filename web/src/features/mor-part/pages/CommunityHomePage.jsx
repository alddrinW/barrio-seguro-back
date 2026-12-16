import { Lock, Megaphone, Users, Vote, Wrench } from 'lucide-react';

import CommunityCard from '../components/CommunityCard.jsx';

import '../styles/mor-part.css';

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
        <section className="mor-part-page" aria-labelledby="mor-part-community-heading">
            <h1 id="mor-part-community-heading">Comunidad</h1>

            <ul className="mor-part-community-grid">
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

            <p className="mor-part-community-privacy">
                <Lock size={18} aria-hidden="true" />
                No se publican direcciones de viviendas ni listas privadas de asistentes.
            </p>
        </section>
    );
}