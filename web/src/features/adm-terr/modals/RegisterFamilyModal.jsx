import { useState } from 'react';
import { Plus, Trash2, TriangleAlert } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { Checkbox } from '../../../shared/components/Checkbox.jsx';
import { FieldShell } from '../../../shared/components/FieldShell.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { Select } from '../../../shared/components/Select.jsx';
import { controlClass, useFieldIds } from '../../../shared/components/fieldUtils.js';
import { useToast } from '../../../shared/components/toastContext.js';
import { ResidentForm } from '../components/ResidentForm.jsx';
import { validateFamily } from '../data/mockFamilies.js';
import { demoNotice } from '../ui.js';

const newMember = () => ({ name: '', relationship: '', ageGroup: '', phone: '' });
const BLOCKS = ['Manzana 1', 'Manzana 2', 'Manzana 3', 'Manzana 4'].map((value) => ({ value, label: value }));

// 11A · Registrar familia. SOLO VISUAL (hallazgo B5): sin contraseña ni creación de cuentas.
export function RegisterFamilyModal({ open, onClose }) {
  const toast = useToast();
  const nameIds = useFieldIds({ id: 'family-name' });
  const [familyName, setFamilyName] = useState('');
  const [block, setBlock] = useState('');
  const [members, setMembers] = useState([newMember()]);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState({});
  const [consentError, setConsentError] = useState('');

  const reset = () => { setFamilyName(''); setBlock(''); setMembers([newMember()]); setConsent(false); setErrors({}); setConsentError(''); };
  const close = () => { reset(); onClose(); };

  const submit = (event) => {
    event.preventDefault();
    const found = validateFamily({ familyName, block, members });
    setErrors(found);
    const missingConsent = !consent;
    setConsentError(missingConsent ? 'Confirma que informaste a los integrantes antes de continuar.' : '');
    if (Object.keys(found).length || missingConsent) return;
    toast.show({ tone: 'success', title: 'Familia registrada (simulación)', message: 'No se creó ninguna cuenta ni se guardó información.' });
    close();
  };

  const updateMember = (index, next) => setMembers((list) => list.map((item, i) => (i === index ? next : item)));
  const memberErrors = (index) => ({ name: errors[`members.${index}.name`], relationship: errors[`members.${index}.relationship`], ageGroup: errors[`members.${index}.ageGroup`] });

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      dismissible={false}
      title="Registrar familia"
      description="Completa los datos del hogar y de cada integrante."
      footer={(
        <>
          <Button variant="secondary" onClick={close}>Cancelar</Button>
          <Button type="submit" form="register-family-form">Registrar familia</Button>
        </>
      )}
    >
      <p className={demoNotice}>Entorno visual: este formulario no crea cuentas, no pide contraseña y no guarda datos.</p>
      <form id="register-family-form" onSubmit={submit} noValidate className="mt-4">
        <div className="grid gap-x-4 [grid-template-columns:repeat(auto-fit,minmax(16rem,1fr))]">
          <FieldShell label="Apellido o nombre de la familia" required error={errors.familyName} ids={nameIds}>
            <input id={nameIds.fieldId} value={familyName} onChange={(event) => setFamilyName(event.target.value)} autoComplete="off" aria-invalid={errors.familyName ? true : undefined} aria-describedby={nameIds.describedBy} className={controlClass} />
          </FieldShell>
          <Select label="Manzana" required placeholder="Selecciona" options={BLOCKS} value={block} onChange={(event) => setBlock(event.target.value)} error={errors.block} />
        </div>

        <h3 className="mt-2">Integrantes</h3>
        {errors.members && <p role="alert" className="text-danger">{errors.members}</p>}
        {members.map((member, index) => (
          <fieldset key={index} className="mb-4 rounded-lg border border-line p-3">
            <legend className="px-1 font-semibold">Integrante {index + 1}</legend>
            <ResidentForm prefix={`member-${index}`} values={member} errors={memberErrors(index)} onChange={(next) => updateMember(index, next)} />
            {members.length > 1 && (
              <Button variant="secondary" onClick={() => setMembers((list) => list.filter((_, i) => i !== index))}>
                <Trash2 size={16} aria-hidden="true" />Quitar integrante {index + 1}
              </Button>
            )}
          </fieldset>
        ))}
        <Button variant="secondary" onClick={() => setMembers((list) => [...list, newMember()])}><Plus size={18} aria-hidden="true" />Agregar integrante</Button>

        <div role="note" className="mt-4 flex items-start gap-2 rounded-lg border border-warning-border bg-warning-soft p-3 text-warning-text">
          <TriangleAlert size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
          <p className="m-0">Estás ingresando datos de otras personas, que pueden incluir menores de edad. Pide su permiso al titular y registra solo lo necesario.</p>
        </div>
        <Checkbox label="Informé a los integrantes y registro solo los datos necesarios" checked={consent} onChange={(event) => setConsent(event.target.checked)} error={consentError} className="mt-2" />
      </form>
    </Modal>
  );
}
