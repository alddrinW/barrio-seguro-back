import { useState } from 'react';
import { Gauge, Home, MapPinned, OctagonAlert } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { DataTable } from '../../../shared/components/DataTable.jsx';
import { KpiCard } from '../../../shared/components/KpiCard.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { Select } from '../../../shared/components/Select.jsx';
import { FieldShell } from '../../../shared/components/FieldShell.jsx';
import { controlClass, useFieldIds } from '../../../shared/components/fieldUtils.js';
import { Card } from '../../../shared/components/Card.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { CapacityIndicator } from '../components/CapacityIndicator.jsx';
import { CapacityConfirmDialog } from '../modals/CapacityConfirmDialog.jsx';
import { sectors, summarizeSectors, validateCapacity } from '../data/mockSectors.js';
import { stack } from '../ui.js';

// ADM-TERR 13 · Sectores y capacidad (+ 13A confirmar). `role`: 'superadmin' muestra el selector de sector.
export default function SectorCapacityPage({ state = 'ready', initialModal = null, role = 'presidencia' }) {
  const toast = useToast();
  const ownSector = sectors[1];
  const [selectedId, setSelectedId] = useState(ownSector.id);
  const sector = sectors.find((item) => item.id === (role === 'superadmin' ? selectedId : ownSector.id));
  const [capacity, setCapacity] = useState(initialModal === 'confirm' ? '60' : String(sector.capacity));
  const [error, setError] = useState('');
  const [pending, setPending] = useState(initialModal === 'confirm' ? validateCapacity('60', sector.occupied) : null);
  const capIds = useFieldIds({ id: 'sector-capacity', error });
  const summary = summarizeSectors(sectors);

  const submit = (event) => {
    event.preventDefault();
    const result = validateCapacity(capacity, sector.occupied);
    if (!result.ok) { setError(result.error); return; }
    setError('');
    setPending(result);
  };

  const columns = [
    { key: 'name', header: 'Sector', render: (row) => <strong>{row.name}</strong> },
    { key: 'occupied', header: 'Ocupación', render: (row) => <CapacityIndicator name={row.name} occupied={row.occupied} capacity={row.capacity} /> },
    { key: 'capacity', header: 'Capacidad', align: 'right' },
  ];

  return (
    <div className={stack}>
      <PageHeader code="ADM-TERR 13" title="Sectores y capacidad" description="Cuántas familias caben en cada sector y cuántas hay registradas." />
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(13rem,1fr))]">
        <KpiCard label="Sectores" value={summary.sectors} icon={MapPinned} />
        <KpiCard label="Familias registradas" value={`${summary.occupied} de ${summary.capacity}`} icon={Home} />
        <KpiCard label="Espacios libres" value={summary.free} icon={Gauge} tone="success" />
        <KpiCard label="Sectores llenos" value={summary.full} hint="Incluye los que pasan su capacidad" icon={OctagonAlert} tone="danger" />
      </div>
      <DataTable caption="Ocupación por sector" columns={columns} rows={state === 'empty' ? [] : sectors} state={state} emptyTitle="Aún no hay sectores" onRetry={() => toast.show({ title: 'Reintento simulado' })} />
      <Card>
        <h2>Cambiar capacidad</h2>
        <form onSubmit={submit} noValidate aria-label="Cambiar capacidad del sector" className="max-w-[28rem]">
          {role === 'superadmin' ? (
            <Select label="Sector" options={sectors.map((item) => ({ value: item.id, label: item.name }))} value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setCapacity(String(sectors.find((item) => item.id === event.target.value).capacity)); }} />
          ) : (
            <p>Sector: <strong>{ownSector.name}</strong> <small className="text-muted">(el sector sale de tu sesión)</small></p>
          )}
          <FieldShell label="Capacidad en familias" required error={error} hint={`Hay ${sector.occupied} familias registradas.`} ids={capIds}>
            <input id={capIds.fieldId} inputMode="numeric" value={capacity} onChange={(event) => setCapacity(event.target.value)} aria-invalid={error ? true : undefined} aria-describedby={capIds.describedBy} className={controlClass} />
          </FieldShell>
          <Button type="submit">Revisar cambio</Button>
        </form>
      </Card>
      <CapacityConfirmDialog
        open={Boolean(pending)}
        sector={sector}
        newCapacity={pending?.number}
        warning={pending?.warning}
        onCancel={() => setPending(null)}
        onConfirm={() => { setPending(null); toast.show({ tone: 'success', title: 'Capacidad actualizada (simulación)' }); }}
      />
    </div>
  );
}
