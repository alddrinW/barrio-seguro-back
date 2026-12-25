import { useState } from 'react';
import { Pencil, UserMinus } from 'lucide-react';
import { Card } from '../../../shared/components/Card.jsx';
import { DataTable } from '../../../shared/components/DataTable.jsx';
import { Empty, ErrorMessage, Loading } from '../../../shared/components/Feedback.jsx';
import { IconButton } from '../../../shared/components/IconButton.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { StatusBadge } from '../../../shared/components/StatusBadge.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { EditResidentModal } from '../modals/EditResidentModal.jsx';
import { RemoveResidentDialog } from '../modals/RemoveResidentDialog.jsx';
import { ageGroupLabel, familyDetail, relationshipLabel } from '../data/mockFamilies.js';
import { stack } from '../ui.js';

// ADM-TERR 12 · Ficha familiar y residentes (+ 12A editar, 12B baja). `initialModal`: 'edit' | 'remove'.
// La URL usa un id ficticio de familia, nunca una cédula.
export default function FamilyDetailPage({ state = 'ready', initialModal = null }) {
  const toast = useToast();
  const [modal, setModal] = useState(initialModal ? { type: initialModal, resident: familyDetail.residents[0] } : null);

  if (state === 'loading') return <Loading message="Cargando la ficha…" />;
  if (state === 'error') return <ErrorMessage onRetry={() => toast.show({ title: 'Reintento simulado' })}>No se pudo cargar la ficha de la familia.</ErrorMessage>;
  if (state === 'empty') return <Empty title="No encontramos esta familia"><p>Puede que ya no pertenezca a tu sector.</p></Empty>;

  const columns = [
    { key: 'name', header: 'Nombre', render: (row) => <strong>{row.name}</strong> },
    { key: 'relationship', header: 'Parentesco', render: (row) => relationshipLabel(row.relationship) },
    { key: 'ageGroup', header: 'Edad', render: (row) => ageGroupLabel(row.ageGroup) },
    { key: 'nationalIdMasked', header: 'Cédula', render: (row) => row.nationalIdMasked ?? <span className="text-muted">No disponible</span> },
    { key: 'hasAccount', header: 'Cuenta', render: (row) => <StatusBadge status={row.hasAccount ? 'activo' : 'inactivo'} /> },
    { key: 'actions', header: 'Acciones', render: (row) => (
      <span className="flex gap-1">
        <IconButton label={`Editar a ${row.name}`} icon={Pencil} onClick={() => setModal({ type: 'edit', resident: row })} />
        <IconButton label={`Dar de baja a ${row.name}`} icon={UserMinus} variant="danger" onClick={() => setModal({ type: 'remove', resident: row })} />
      </span>
    ) },
  ];

  return (
    <div className={stack}>
      <PageHeader code="ADM-TERR 12" title={familyDetail.name} description={`${familyDetail.block} · registrada el ${familyDetail.registeredAt}`} actions={<StatusBadge status={familyDetail.status} />} />
      {familyDetail.note && <Card className="border-warning-border bg-warning-soft p-4"><p className="m-0">{familyDetail.note}</p></Card>}
      <Card>
        <h2>Residentes</h2>
        <p className="text-muted">Los menores y otros integrantes pueden no tener cuenta propia. La cédula se muestra solo con los últimos 4 dígitos.</p>
        <DataTable caption="Residentes de la familia" columns={columns} rows={familyDetail.residents} />
      </Card>
      {modal?.type === 'edit' && <EditResidentModal key={modal.resident.id} open resident={modal.resident} onClose={() => setModal(null)} />}
      <RemoveResidentDialog
        open={modal?.type === 'remove'}
        resident={modal?.resident ?? familyDetail.residents[0]}
        onCancel={() => setModal(null)}
        onConfirm={() => { setModal(null); toast.show({ tone: 'warning', title: 'Residente dado de baja (simulación)', message: 'No se eliminó ningún dato real.' }); }}
      />
    </div>
  );
}
