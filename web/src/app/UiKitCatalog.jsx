import { useState } from 'react';
import { Bell, Eye, Pencil, Plus, Shield, ShieldCheck, Trash2, Users } from 'lucide-react';

import { AccessSelector } from '../shared/components/AccessSelector.jsx';
import { BarChart } from '../shared/components/BarChart.jsx';
import { Button } from '../shared/components/Button.jsx';
import { Calendar } from '../shared/components/Calendar.jsx';
import { Card } from '../shared/components/Card.jsx';
import { Checkbox } from '../shared/components/Checkbox.jsx';
import { ConfirmDialog } from '../shared/components/ConfirmDialog.jsx';
import { DataTable } from '../shared/components/DataTable.jsx';
import { Empty, ErrorMessage, Loading } from '../shared/components/Feedback.jsx';
import { FilterChips, FilterPanel } from '../shared/components/FilterPanel.jsx';
import { IconButton } from '../shared/components/IconButton.jsx';
import { KpiCard } from '../shared/components/KpiCard.jsx';
import { LineChart } from '../shared/components/LineChart.jsx';
import { Modal } from '../shared/components/Modal.jsx';
import { PageHeader } from '../shared/components/PageHeader.jsx';
import { PasswordField } from '../shared/components/PasswordField.jsx';
import { RadioGroup } from '../shared/components/RadioGroup.jsx';
import { SearchField } from '../shared/components/SearchField.jsx';
import { Select } from '../shared/components/Select.jsx';
import { StatusBadge, UrgencyBadge } from '../shared/components/StatusBadge.jsx';
import { Switch } from '../shared/components/Switch.jsx';
import { TabPanel, Tabs } from '../shared/components/Tabs.jsx';
import { TextArea } from '../shared/components/TextArea.jsx';
import { Timeline } from '../shared/components/Timeline.jsx';
import { ToastProvider } from '../shared/components/Toast.jsx';
import { useToast } from '../shared/components/toastContext.js';
import { emptyFilters } from '../shared/lib/filters.js';
import { STATUS_KEYS, URGENCY_KEYS } from '../shared/lib/statusCatalog.js';
import { useTableState } from '../shared/lib/useTableState.js';
import { buttonStyles } from '../shared/components/buttonStyles.js';

// Catálogo de desarrollo del UI Kit (solo en DEV). Datos ficticios.
const rows = Array.from({ length: 23 }, (_, index) => ({
  id: index + 1,
  name: `Punto de ejemplo ${index + 1}`,
  zone: ['Norte', 'Sur', 'Centro'][index % 3],
  status: ['activo', 'pendiente', 'inactivo'][index % 3],
}));

const filterFields = [
  { key: 'zona', label: 'Zona', type: 'select', options: [{ value: 'norte', label: 'Norte' }, { value: 'sur', label: 'Sur' }] },
  { key: 'tipos', label: 'Tipo', type: 'checkboxes', options: [{ value: 'parque', label: 'Parque' }, { value: 'cancha', label: 'Cancha' }] },
  { key: 'desde', label: 'Desde', type: 'date' },
];

function Section({ id, title, children }) {
  return (
    <Card aria-labelledby={id} className="mb-6">
      <h2 id={id}>{title}</h2>
      {children}
    </Card>
  );
}

function ToastDemo() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => toast.show({ tone: 'success', title: 'Cambios guardados', message: 'Simulación: no se guardó nada.' })}>Éxito</Button>
      <Button variant="secondary" onClick={() => toast.show({ tone: 'warning', title: 'Revisa los datos' })}>Advertencia</Button>
      <Button variant="secondary" onClick={() => toast.show({ tone: 'danger', title: 'No se pudo completar', message: 'Los errores no se cierran solos.' })}>Error</Button>
      <Button variant="secondary" onClick={() => toast.show({ title: 'Aviso informativo' })}>Neutro</Button>
    </div>
  );
}

function TableDemo() {
  const [state, setState] = useState('ready');
  const table = useTableState(rows, { pageSize: 5 });
  const columns = [
    { key: 'name', header: 'Nombre', sortable: true },
    { key: 'zone', header: 'Zona', sortable: true },
    { key: 'status', header: 'Estado', render: (row) => <StatusBadge status={row.status} /> },
    { key: 'actions', header: 'Acciones', render: (row) => (
      <span className="flex gap-1">
        <IconButton label={`Ver ${row.name}`} icon={Eye} />
        <IconButton label={`Editar ${row.name}`} icon={Pencil} />
      </span>
    ) },
  ];
  return (
    <>
      <div className="mb-3 flex flex-wrap gap-2">
        {['ready', 'loading', 'empty', 'error'].map((item) => (
          <Button key={item} variant={state === item ? 'primary' : 'secondary'} aria-pressed={state === item} onClick={() => setState(item)}>{item}</Button>
        ))}
      </div>
      <DataTable caption="Puntos de ejemplo" columns={columns} rows={state === 'empty' ? [] : table.items} state={state} sort={table.sort} onSortChange={table.onSortChange} meta={table.meta} onPageChange={table.onPageChange} emptyTitle="Sin puntos" onRetry={() => setState('ready')} />
    </>
  );
}

function Catalog() {
  const [text, setText] = useState('');
  const [area, setArea] = useState('');
  const [radio, setRadio] = useState('a');
  const [on, setOn] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [danger, setDanger] = useState(false);
  const [tab, setTab] = useState('uno');
  const [filters, setFilters] = useState(emptyFilters(filterFields));
  const [date, setDate] = useState('2026-12-15');
  const [access, setAccess] = useState('lectura');
  const [select, setSelect] = useState('');

  return (
    <>
      <PageHeader code="UI KIT" title="Catálogo de componentes" description="Vista de desarrollo de los componentes compartidos. Datos ficticios." actions={<Button><Plus size={18} aria-hidden="true" />Acción principal</Button>} />

      <Section id="botones" title="Botones">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primario</Button><Button variant="secondary">Secundario</Button><Button variant="danger">Peligro</Button><Button disabled>Deshabilitado</Button>
          <a href="#botones" className={buttonStyles('secondary')}>Enlace con estilo de botón</a>
          <IconButton label="Editar" icon={Pencil} /><IconButton label="Notificaciones" icon={Bell} variant="soft" /><IconButton label="Eliminar" icon={Trash2} variant="danger" />
        </div>
      </Section>

      <Section id="formularios" title="Formularios">
        <div className="grid max-w-[34rem]">
          <Select label="Sector" required options={[{ value: 'jipiro', label: 'Jipiro' }, { value: 'sur', label: 'Sur' }]} placeholder="Selecciona" value={select} onChange={(event) => setSelect(event.target.value)} hint="Lista de ejemplo." />
          <Select label="Select con error" options={[{ value: 'a', label: 'A' }]} placeholder="Selecciona" error="Este campo es obligatorio." />
          <TextArea label="Descripción" value={text} onChange={(event) => setText(event.target.value)} maxLength={200} hint="Máximo 200 caracteres." />
          <PasswordField label="Contraseña" autoComplete="new-password" hint="Mínimo 8 caracteres." />
          <PasswordField label="Contraseña con error" autoComplete="new-password" error="La contraseña es muy corta." />
          <Checkbox label="Acepto el aviso de datos" hint="Texto de ayuda." checked={area === 'x'} onChange={(event) => setArea(event.target.checked ? 'x' : '')} />
          <Checkbox label="Seleccionar todo (parcial)" indeterminate readOnly checked={false} onChange={() => {}} />
          <RadioGroup legend="Tipo" required value={radio} onChange={setRadio} options={[{ value: 'a', label: 'Opción A', hint: 'Detalle de A' }, { value: 'b', label: 'Opción B' }, { value: 'c', label: 'Opción C', disabled: true }]} />
          <Switch label="Recibir avisos" checked={on} onChange={setOn} hint="Interruptor con role=switch." />
          <SearchField value={search} onChange={setSearch} placeholder="Buscar punto…" />
        </div>
      </Section>

      <Section id="modales" title="Modal, confirmación y avisos">
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setModal(true)}>Abrir modal</Button>
          <Button variant="secondary" onClick={() => setConfirm(true)}>Confirmación</Button>
          <Button variant="danger" onClick={() => setDanger(true)}>Confirmación destructiva</Button>
        </div>
        <h3 className="mt-4">Avisos (toast)</h3>
        <ToastDemo />
        <Modal open={modal} onClose={() => setModal(false)} title="Título del modal" description="Descripción corta del modal." footer={<><Button variant="secondary" onClick={() => setModal(false)}>Cerrar</Button><Button onClick={() => setModal(false)}>Aceptar</Button></>}>
          <p>Contenido. El foco empieza en el título, Esc cierra y el foco vuelve al botón que lo abrió.</p>
        </Modal>
        <ConfirmDialog open={confirm} title="¿Guardar cambios?" message="Se aplicarán los cambios." onCancel={() => setConfirm(false)} onConfirm={() => setConfirm(false)} confirmLabel="Guardar" />
        <ConfirmDialog open={danger} tone="danger" title="¿Eliminar el elemento?" message="Esta acción no se puede deshacer." onCancel={() => setDanger(false)} onConfirm={() => setDanger(false)} confirmLabel="Eliminar" />
      </Section>

      <Section id="tabla" title="Tabla con orden y paginación"><TableDemo /></Section>

      <Section id="estados" title="Estados y badges">
        <div className="mb-3 flex flex-wrap gap-2">{STATUS_KEYS.map((key) => <StatusBadge key={key} status={key} />)}</div>
        <div className="mb-3 flex flex-wrap gap-2">{URGENCY_KEYS.map((key) => <UrgencyBadge key={key} level={key} />)}</div>
        <Loading /><Empty title="Sin elementos" action={<Button variant="secondary">Crear el primero</Button>}><p>Aún no hay datos.</p></Empty><ErrorMessage onRetry={() => {}}>No se pudo cargar.</ErrorMessage>
      </Section>

      <Section id="indicadores" title="Indicadores y línea de tiempo">
        <div className="mb-4 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(14rem,1fr))]">
          <KpiCard label="Familias" value="128" hint="+6 este mes" icon={Users} />
          <KpiCard label="Puntos activos" value="14" icon={ShieldCheck} tone="success" />
          <KpiCard label="Casos abiertos" value="3" hint="1 con urgencia alta" icon={Shield} tone="danger" />
        </div>
        <Timeline label="Historial de ejemplo" items={[{ id: 1, title: 'Caso creado', time: '15/12/2026 09:10', tone: 'info' }, { id: 2, title: 'Asignado a patrulla', time: '15/12/2026 09:14', description: 'Datos ficticios.', tone: 'warning' }, { id: 3, title: 'Resuelto', time: '15/12/2026 09:40', tone: 'success' }]} />
      </Section>

      <Section id="navegacion" title="Pestañas, filtros y calendario">
        <Tabs idBase="demo" label="Secciones" value={tab} onChange={setTab} tabs={[{ id: 'uno', label: 'Uno', count: 3 }, { id: 'dos', label: 'Dos' }, { id: 'tres', label: 'Tres' }]} />
        <TabPanel idBase="demo" id="uno" value={tab}>Contenido de la pestaña uno.</TabPanel>
        <TabPanel idBase="demo" id="dos" value={tab}>Contenido de la pestaña dos.</TabPanel>
        <TabPanel idBase="demo" id="tres" value={tab}>Contenido de la pestaña tres.</TabPanel>
        <div className="my-4 grid gap-3">
          <FilterPanel fields={filterFields} value={filters} onChange={setFilters} onClear={() => setFilters(emptyFilters(filterFields))} />
          <FilterChips fields={filterFields} value={filters} onChange={setFilters} />
        </div>
        <Calendar value={date} onChange={setDate} min="2026-12-01" max="2027-01-31" />
        <p className="mt-2">Fecha elegida: <strong>{date}</strong></p>
      </Section>

      <Section id="acceso" title="AccessSelector (provisional)">
        <AccessSelector legend="Nivel de acceso" value={access} onChange={setAccess} options={[{ value: 'lectura', label: 'Solo lectura', description: 'Puede ver la información.', icon: Eye }, { value: 'edicion', label: 'Edición', description: 'Puede crear y modificar registros.', icon: Pencil }]} />
      </Section>

      <Section id="graficos" title="Gráficos SVG">
        <BarChart title="Reportes por mes" summary="Diciembre tiene el mayor número de reportes (18)." unit="reportes" data={[{ label: 'Oct', value: 9 }, { label: 'Nov', value: 14 }, { label: 'Dic', value: 18 }]} />
        <div className="mt-6" />
        <LineChart title="Alertas por semana" summary="Las alertas aumentan en la semana 3." labels={['S1', 'S2', 'S3', 'S4']} series={[{ name: 'Atendidas', values: [4, 6, 9, 7] }, { name: 'Pendientes', values: [2, 3, 5, 1] }]} />
      </Section>
    </>
  );
}

export default function UiKitCatalog() {
  return <ToastProvider><Catalog /></ToastProvider>;
}
