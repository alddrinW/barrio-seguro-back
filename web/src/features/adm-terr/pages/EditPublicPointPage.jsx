import { useState } from 'react';
import { History, Save } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Card } from '../../../shared/components/Card.jsx';
import { Empty, ErrorMessage, Loading } from '../../../shared/components/Feedback.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { PublicPointForm } from '../components/PublicPointForm.jsx';
import { DeactivatePointDialog } from '../modals/DeactivatePointDialog.jsx';
import { PointHistoryModal } from '../modals/PointHistoryModal.jsx';
import { publicPoints, validatePoint } from '../data/mockPublicPoints.js';
import { stack } from '../ui.js';

const point = publicPoints[2];

// ADM-TERR 07 · Editar punto público (+ 07A desactivar, 07B historial). `initialModal`: 'deactivate' | 'history'.
export default function EditPublicPointPage({ state = 'ready', initialModal = null }) {
  const toast = useToast();
  const [values, setValues] = useState({ name: point.name, type: point.type, reference: point.reference, active: point.active });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(initialModal);

  if (state === 'loading') return <Loading message="Cargando el punto…" />;
  if (state === 'error') return <ErrorMessage onRetry={() => toast.show({ title: 'Reintento simulado' })}>No se pudo cargar el punto.</ErrorMessage>;
  if (state === 'empty') return <Empty title="No encontramos este punto" ><p>Puede que haya sido eliminado o que no pertenezca a tu sector.</p></Empty>;

  const save = (event) => {
    event.preventDefault();
    const found = validatePoint(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.show({ tone: 'success', title: 'Cambios guardados', message: 'Simulación: no se guardó nada real.' });
    }, 600);
  };

  return (
    <div className={stack}>
      <PageHeader code="ADM-TERR 07" title="Editar punto público" description="Corrige los datos del punto. Los cambios se aplicarán al mapa de los vecinos." actions={<Button variant="secondary" onClick={() => setModal('history')}><History size={18} aria-hidden="true" />Ver historial</Button>} />
      <Card>
        <form onSubmit={save} noValidate aria-label="Editar punto público">
          <PublicPointForm values={values} errors={errors} onChange={setValues} />
          {Object.keys(errors).length > 0 && <p role="alert" className="mb-4 text-danger">Revisa los campos marcados antes de guardar.</p>}
          <div className="flex flex-wrap justify-between gap-3">
            <Button variant="danger" onClick={() => setModal('deactivate')}>Desactivar punto</Button>
            <Button type="submit" disabled={saving} aria-busy={saving || undefined}><Save size={18} aria-hidden="true" />{saving ? 'Guardando…' : 'Guardar cambios'}</Button>
          </div>
        </form>
      </Card>
      <DeactivatePointDialog
        open={modal === 'deactivate'}
        pointName={values.name}
        onCancel={() => setModal(null)}
        onConfirm={() => { setModal(null); setValues({ ...values, active: false }); toast.show({ tone: 'warning', title: 'Punto desactivado', message: 'Simulación: el punto sigue existiendo.' }); }}
      />
      <PointHistoryModal open={modal === 'history'} pointName={values.name} onClose={() => setModal(null)} />
    </div>
  );
}
