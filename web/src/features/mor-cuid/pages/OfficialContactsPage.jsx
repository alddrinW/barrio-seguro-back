import { useState } from 'react';

import { Button } from '../../../shared/components/Button.jsx';
import OfficialContactCard from '../components/OfficialContactCard.jsx';
import EmergencyContactModal from '../modals/EmergencyContactModal.jsx';
import { officialServices } from '../data/mockContacts.js';
import '../styles/mor-cuid.css';

export default function OfficialContactsPage({ onOpenHelp }) {
  const [emergencyOpen, setEmergencyOpen] = useState(false);

  return (
    <div className="mor-cuid">
      <header className="mor-cuid-heading">
        <h1>Contactos oficiales</h1>
        <p>Encuentra ayuda oficial según lo que necesites.</p>
      </header>

      <section className="mor-cuid-emergency-card">
        <p className="mor-cuid-emergency-kicker">ECU 911</p>
        <strong className="mor-cuid-911">911</strong>
        <p>
          Si hay peligro inmediato, llama al 911. Un aviso no reemplaza la llamada.
        </p>
        <div className="mor-cuid-actions">
          <Button variant="secondary" onClick={() => setEmergencyOpen(true)}>
            Ver indicaciones de Emergencia
          </Button>
        </div>
      </section>

      <section className="card mor-cuid-card" style={{ marginTop: '16px' }}>
        <h2>Otros servicios</h2>
        {officialServices.map((service) => (
          <OfficialContactCard key={service.id} service={service} />
        ))}
      </section>

      <button
        type="button"
        className="mor-cuid-text-button"
        onClick={onOpenHelp}
      >
        Pedir ayuda en privado
      </button>

      <EmergencyContactModal
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
      />

      <p className="mor-cuid-demo-note">
        Canales de ejemplo. Ningún servicio publica un número en esta fase.
      </p>
    </div>
  );
}
