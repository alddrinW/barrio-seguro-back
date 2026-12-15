import { useState } from 'react';
import { AlertTriangle, CircleDot, ListChecks, Siren } from 'lucide-react';
import { ErrorMessage, Loading } from '../../../shared/components/Feedback.jsx';
import { FilterChips, FilterPanel } from '../../../shared/components/FilterPanel.jsx';
import { KpiCard } from '../../../shared/components/KpiCard.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { emptyFilters } from '../../../shared/lib/filters.js';
import { AssignedCasesTable } from '../components/AssignedCasesTable.jsx';
import { RespondCaseDialog } from '../modals/RespondCaseDialog.jsx';
import { caseCounts, cases as initialCases, filterCases, respondToCase } from '../data/mockAnalytics.js';
import { kpiGrid, stack } from '../ui.js';

const FIELDS = [
  { key: 'urgencies', label: 'Urgencia', type: 'checkboxes', options: [{ value: 'critica', label: 'Crítica' }, { value: 'alta', label: 'Alta' }, { value: 'media', label: 'Media' }, { value: 'baja', label: 'Baja' }] },
  { key: 'status', label: 'Estado', type: 'select', options: [{ value: 'abierto', label: 'Abierto' }, { value: 'en_proceso', label: 'En proceso' }, { value: 'resuelto', label: 'Resuelto' }, { value: 'cerrado', label: 'Cerrado' }] },
];
const toQuery = (filters) => ({ urgencies: filters.urgencies, status: filters.status });

// ADM-DAT 24 · Centro operativo policial. Solo casos asignados, zonas aproximadas y sin datos del denunciante.
// `initialModal="respond"` abre la respuesta; `"conflict"` la abre sobre un caso ya respondido (409).
export default function PoliceDashboardPage({ state = 'ready', initialModal = null }) {
  const toast = useToast();
  const [list, setList] = useState(initialCases);
  const [filters, setFilters] = useState(emptyFilters(FIELDS));
  const [target, setTarget] = useState(initialModal === 'respond' ? initialCases[0] : initialModal === 'conflict' ? initialCases[2] : null);
  const [conflict, setConflict] = useState(initialModal === 'conflict' ? respondToCase(initialCases[2]).message : '');

  if (state === 'loading') return <Loading message="Cargando casos asignados…" />;
  if (state === 'error') return <ErrorMessage onRetry={() => toast.show({ title: 'Reintento simulado' })}>No se pudieron cargar los casos.</ErrorMessage>;

  const visible = state === 'empty' ? [] : filterCases(list, toQuery(filters));
  const counts = caseCounts(state === 'empty' ? [] : list);
  const close = () => { setTarget(null); setConflict(''); };

  const confirm = () => {
    const result = respondToCase(list.find((item) => item.id === target.id));
    if (!result.ok) { setConflict(result.message); return; }
    setList((current) => current.map((item) => (item.id === result.case.id ? result.case : item)));
    close();
    toast.show({ tone: 'success', title: 'Respuesta registrada (simulación)', message: 'No se avisó a nadie.' });
  };

  return (
    <div className={stack}>
      <PageHeader code="ADM-DAT 24" title="Centro operativo" description="Casos asignados a tu unidad. La ubicación es aproximada y no se muestran datos de quien reportó." />
      <div className={kpiGrid}>
        <KpiCard label="Casos asignados" value={counts.total} icon={ListChecks} />
        <KpiCard label="Abiertos" value={counts.open} icon={CircleDot} tone="danger" />
        <KpiCard label="En proceso" value={counts.inProgress} icon={Siren} tone="warning" />
        <KpiCard label="Urgencia alta o crítica" value={counts.critical} icon={AlertTriangle} tone="danger" />
      </div>
      <FilterPanel fields={FIELDS} value={filters} onChange={setFilters} onClear={() => setFilters(emptyFilters(FIELDS))} />
      <FilterChips fields={FIELDS} value={filters} onChange={setFilters} />
      <AssignedCasesTable cases={visible} state={state} onRespond={(item) => { setConflict(item.responded ? respondToCase(item).message : ''); setTarget(item); }} onRetry={() => toast.show({ title: 'Reintento simulado' })} />
      {target && <RespondCaseDialog open item={target} conflict={conflict} onCancel={close} onConfirm={confirm} />}
    </div>
  );
}
