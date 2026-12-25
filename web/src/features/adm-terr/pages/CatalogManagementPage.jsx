import { useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { TabPanel, Tabs } from '../../../shared/components/Tabs.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { CatalogTable } from '../components/CatalogTable.jsx';
import { CatalogReferenceModal } from '../modals/CatalogReferenceModal.jsx';
import { DeactivateCatalogItemDialog } from '../modals/DeactivateCatalogItemDialog.jsx';
import { EditCatalogItemModal } from '../modals/EditCatalogItemModal.jsx';
import { CATALOGS, catalogItems } from '../data/mockCatalogs.js';
import { stack } from '../ui.js';

// ADM-TERR 31 · Catálogos administrativos (solo Superadmin). `initialModal`: 'edit' | 'deactivate' | 'reference'.
export default function CatalogManagementPage({ state = 'ready', initialModal = null }) {
  const toast = useToast();
  const [tab, setTab] = useState('categorias');
  const [items, setItems] = useState(catalogItems);
  const [modal, setModal] = useState(initialModal ? { type: initialModal, item: catalogItems.categorias[0] } : null);

  const setActive = (catalog, id, active) => setItems((current) => ({ ...current, [catalog]: current[catalog].map((item) => (item.id === id ? { ...item, active } : item)) }));
  const onToggle = (item) => {
    if (item.active) setModal({ type: 'deactivate', item });
    else { setActive(tab, item.id, true); toast.show({ tone: 'success', title: `${item.name} activado (simulación)` }); }
  };
  const label = CATALOGS.find((catalog) => catalog.id === tab).label;

  return (
    <div className={stack}>
      <PageHeader code="ADM-TERR 31" title="Catálogos administrativos" description="Listas que se usan en formularios de todo el sistema. Solo la Superadministración puede cambiarlas." />
      <Tabs idBase="catalogs" label="Catálogos" value={tab} onChange={setTab} tabs={CATALOGS.map((catalog) => ({ id: catalog.id, label: catalog.label, count: items[catalog.id].length }))} />
      {CATALOGS.map((catalog) => (
        <TabPanel key={catalog.id} idBase="catalogs" id={catalog.id} value={tab}>
          <CatalogTable
            caption={label}
            items={state === 'empty' ? [] : items[catalog.id]}
            state={state}
            onEdit={(item) => setModal({ type: 'edit', item })}
            onToggle={onToggle}
            onReference={(item) => setModal({ type: 'reference', item })}
            onRetry={() => toast.show({ title: 'Reintento simulado' })}
          />
        </TabPanel>
      ))}
      {modal?.type === 'edit' && <EditCatalogItemModal key={modal.item.id} open item={modal.item} siblingNames={items[tab].map((item) => item.name)} onClose={() => setModal(null)} />}
      {modal && modal.type !== 'edit' && (
        <>
          <DeactivateCatalogItemDialog open={modal.type === 'deactivate'} item={modal.item} onCancel={() => setModal(null)} onConfirm={() => { setActive(tab, modal.item.id, false); setModal(null); toast.show({ tone: 'warning', title: `${modal.item.name} desactivado (simulación)` }); }} />
          <CatalogReferenceModal open={modal.type === 'reference'} item={modal.item} onClose={() => setModal(null)} />
        </>
      )}
    </div>
  );
}
