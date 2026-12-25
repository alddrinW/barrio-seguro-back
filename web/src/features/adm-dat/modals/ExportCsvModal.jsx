import { useState } from 'react';
import { Button } from '../../../shared/components/Button.jsx';
import { Checkbox } from '../../../shared/components/Checkbox.jsx';
import { Modal } from '../../../shared/components/Modal.jsx';
import { RadioGroup } from '../../../shared/components/RadioGroup.jsx';
import { Select } from '../../../shared/components/Select.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { buildCsvPreview, EXPORT_COLUMNS, EXPORT_FORMATS, PERIODS, validateExport } from '../data/mockAnalytics.js';
import { demoNotice } from '../ui.js';

// 10A · Exportar estadísticas. SIMULADO: muestra una vista previa de texto y no genera ni descarga ningún archivo.
export function ExportCsvModal({ open, onClose, initialPeriod = '30d' }) {
  const toast = useToast();
  const [values, setValues] = useState({ period: initialPeriod, columns: ['periodo', 'categoria', 'total'], format: 'csv' });
  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState('');

  const toggleColumn = (key) => setValues((current) => ({ ...current, columns: current.columns.includes(key) ? current.columns.filter((item) => item !== key) : [...current.columns, key] }));
  const submit = (event) => {
    event.preventDefault();
    const found = validateExport(values);
    setErrors(found);
    if (Object.keys(found).length) { setPreview(''); return; }
    setPreview(buildCsvPreview(values));
    toast.show({ tone: 'success', title: 'Vista previa lista (simulación)', message: 'No se generó ni descargó ningún archivo.' });
  };

  return (
    <Modal open={open} onClose={onClose} title="Exportar estadísticas" description="Solo datos agregados, sin información de personas."
      footer={<><Button variant="secondary" onClick={onClose}>Cerrar</Button><Button type="submit" form="export-form">Ver vista previa</Button></>}>
      <p className={demoNotice}>Entorno visual: la exportación es una simulación y no crea archivos.</p>
      <form id="export-form" onSubmit={submit} noValidate className="mt-4">
        <Select label="Periodo" options={PERIODS} value={values.period} onChange={(event) => setValues({ ...values, period: event.target.value })} error={errors.period} />
        <fieldset className="m-0 mb-4 grid gap-0 border-0 p-0">
          <legend className="mb-1 font-semibold">Columnas *</legend>
          {EXPORT_COLUMNS.map((column) => <Checkbox key={column.value} label={column.label} checked={values.columns.includes(column.value)} onChange={() => toggleColumn(column.value)} />)}
          {errors.columns && <small role="alert" className="text-danger">{errors.columns}</small>}
        </fieldset>
        <RadioGroup legend="Formato" required value={values.format} onChange={(format) => setValues({ ...values, format })} options={EXPORT_FORMATS.map((item) => ({ value: item.value, label: item.label, disabled: item.disabled }))} error={errors.format} />
      </form>
      {preview && (
        <section aria-label="Vista previa del CSV">
          <h3>Vista previa</h3>
          <pre className="m-0 overflow-x-auto rounded-lg bg-canvas p-3 text-sm">{preview}</pre>
        </section>
      )}
    </Modal>
  );
}
