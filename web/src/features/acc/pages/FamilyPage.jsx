import { useState } from 'react';
import { Home, Info, Plus, UsersRound } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import FamilyMemberCard from '../components/FamilyMemberCard.jsx';
import { MOCK_FAMILY_MEMBERS } from '../data/mockAcc.js';
import AddFamilyMemberModal from '../modals/AddFamilyMemberModal.jsx';

/** ACC 26 · Vista visual de unidad familiar con datos locales. */
export default function FamilyPage({ initialModalOpen = false }) {
  const [members, setMembers] = useState(MOCK_FAMILY_MEMBERS);
  const [isModalOpen, setIsModalOpen] = useState(initialModalOpen);
  const [notice, setNotice] = useState('');

  function handleAddMember(member) {
    setMembers((current) => [...current, member]);
    setNotice(`${member.fullName} fue añadido a la lista local de la unidad familiar.`);
  }

  function handleVisualAction(member) {
    setNotice(`Acciones de ${member.fullName}: disponibles solo como demostración visual.`);
  }

  return (
    <section className="acc-family-shell" aria-labelledby="acc-family-title">
      <header className="acc-auth-header">
        <span className="text-sm font-bold text-primary">ACC 26 · Unidad familiar</span>
        <h1 id="acc-family-title">Tu unidad familiar</h1>
        <p>Administra visualmente a las personas vinculadas a tu domicilio.</p>
      </header>

      {notice && (
        <div className="acc-alert acc-alert--info" role="status">
          <Info size={20} aria-hidden="true" />
          <p>{notice}</p>
        </div>
      )}

      <div className="acc-family-layout">
        <section aria-labelledby="acc-family-members-title">
          <div className="acc-family-section-heading">
            <div>
              <h2 id="acc-family-members-title">Integrantes del hogar</h2>
              <p className="text-muted">{members.length} integrantes registrados en esta vista de prueba.</p>
            </div>
            <Button variant="primary" onClick={() => setIsModalOpen(true)}>
              <Plus size={18} aria-hidden="true" />
              Agregar familiar
            </Button>
          </div>
          <div className="acc-family-grid">
            {members.map((member) => (
              <FamilyMemberCard key={member.id} member={member} onVisualAction={handleVisualAction} />
            ))}
          </div>
        </section>

        <aside aria-label="Resumen de la unidad familiar">
          <Card className="acc-family-summary">
            <span className="acc-status-icon acc-status-icon--success" aria-hidden="true"><UsersRound size={24} /></span>
            <h2>Resumen de la unidad</h2>
            <p className="text-muted">Vivienda principal en Jipiro · Sector Centro.</p>
            <dl>
              <div><dt>Titular</dt><dd>Ana Torres</dd></div>
              <div><dt>Integrantes</dt><dd>{members.length}</dd></div>
              <div><dt>Verificados</dt><dd>{members.filter((member) => member.verificationStatus === 'verificado').length}</dd></div>
            </dl>
            <div className="acc-family-summary__address"><Home size={18} aria-hidden="true" />Calle París y Salvador Bustamante Celi, Casa 18</div>
          </Card>
        </aside>
      </div>

      <AddFamilyMemberModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleAddMember} />
    </section>
  );
}