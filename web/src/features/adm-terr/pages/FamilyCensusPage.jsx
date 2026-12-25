import { useState } from 'react';
import { Home, ShieldCheck, Users, UserPlus, Baby } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { KpiCard } from '../../../shared/components/KpiCard.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { SearchField } from '../../../shared/components/SearchField.jsx';
import { Select } from '../../../shared/components/Select.jsx';
import { FamilyTable } from '../components/FamilyTable.jsx';
import { RegisterFamilyModal } from '../modals/RegisterFamilyModal.jsx';
import { CENSUS_STATUS_OPTIONS, families, filterFamilies, summarizeFamilies } from '../data/mockFamilies.js';
import { stack, toolbar } from '../ui.js';

// ADM-TERR 11 · Censo familiar (+ 11A registrar). `initialModal`: 'register'.
export default function FamilyCensusPage({ state = 'ready', initialModal = null, detailHref }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [registering, setRegistering] = useState(initialModal === 'register');

  const summary = summarizeFamilies(families);
  const rows = state === 'empty' ? [] : filterFamilies(families, { query, status });

  return (
    <div className={stack}>
      <PageHeader code="ADM-TERR 11" title="Censo familiar" description="Resumen de las familias registradas en tu sector. El listado no muestra direcciones ni cédulas."
        actions={<Button onClick={() => setRegistering(true)}><UserPlus size={18} aria-hidden="true" />Registrar familia</Button>} />
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(13rem,1fr))]">
        <KpiCard label="Familias" value={summary.families} icon={Home} />
        <KpiCard label="Personas" value={summary.members} icon={Users} />
        <KpiCard label="Verificadas" value={summary.verified} hint={`${summary.pending} por revisar`} icon={ShieldCheck} tone="success" />
        <KpiCard label="Hogares con menores" value={summary.withMinors} icon={Baby} tone="warning" />
      </div>
      <div className={toolbar}>
        <SearchField className="min-w-64 flex-1" label="Buscar familia" placeholder="Buscar por familia o manzana" value={query} onChange={setQuery} />
        <Select label="Estado" placeholder="Todos" options={CENSUS_STATUS_OPTIONS} value={status} onChange={(event) => setStatus(event.target.value)} className="mb-0" />
      </div>
      <FamilyTable families={rows} state={state} detailHref={detailHref} />
      <RegisterFamilyModal open={registering} onClose={() => setRegistering(false)} />
    </div>
  );
}
