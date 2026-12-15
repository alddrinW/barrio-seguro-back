import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { Button } from '../../shared/components/Button.jsx';
import { Empty } from '../../shared/components/Feedback.jsx';
import { getAdminPath } from '../../app/navigation/adminNavigation.js';
import NoticeBanner from './components/NoticeBanner.jsx';
import InstitutionalContactsPage from './pages/InstitutionalContactsPage.jsx';
import EditContactPage from './pages/EditContactPage.jsx';
import WatchRequestsPage from './pages/WatchRequestsPage.jsx';
import AssignWatchPage from './pages/AssignWatchPage.jsx';
import RegisterInspectionPage from './pages/RegisterInspectionPage.jsx';
import PrivateSupportPage from './pages/PrivateSupportPage.jsx';
import AuthorizedSupportPage from './pages/AuthorizedSupportPage.jsx';
import {
  emptyContactDraft,
  mockInstitutionalContacts,
} from './data/mockInstitutionalContacts.js';
import { mockWatchRequests } from './data/mockWatchRequests.js';
import { emptyInspectionDraft, mockInspections } from './data/mockInspections.js';
import {
  mockAuthorizedContacts,
  mockSupportRecords,
} from './data/mockSupportContacts.js';
import { nextContactId } from './data/adminRules.js';

function nextCode(items, prefix) {
  const numbers = items.map((item) => Number(String(item.id).replace(/\D/g, '')) || 0);
  return `${prefix}-${String(Math.max(0, ...numbers) + 1).padStart(3, '0')}`;
}

export default function AdmCuidExperience({ role, section }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const vista = params.get('vista');
  const contactId = params.get('id');
  const requestId = params.get('solicitud') || (section === 'inspecciones' ? 'VG-007' : 'VG-008');
  const recordId = params.get('registro') || 'R-014';

  const [contacts, setContacts] = useState(mockInstitutionalContacts);
  const [requests, setRequests] = useState(mockWatchRequests);
  const [inspections, setInspections] = useState(mockInspections);
  const [records, setRecords] = useState(mockSupportRecords);
  const [authorized, setAuthorized] = useState(mockAuthorizedContacts);
  const [contactDraft, setContactDraft] = useState(emptyContactDraft);
  const [editingId, setEditingId] = useState(null);
  const [inspectionDraft, setInspectionDraft] = useState(emptyInspectionDraft);
  const [notice, setNotice] = useState(null);
  const screenKey = `${section}:${vista}:${contactId}:${requestId}`;
  const [openedScreen, setOpenedScreen] = useState('');

  if (openedScreen !== screenKey) {
    setOpenedScreen(screenKey);

    if (section === 'contactos' && vista === 'agregar') {
      setEditingId(null);
      setContactDraft(emptyContactDraft);
    }

    if (section === 'contactos' && vista === 'editar') {
      const found = contacts.find((item) => item.id === contactId);
      setEditingId(found?.id ?? null);
      setContactDraft(found ? { ...emptyContactDraft, ...found } : emptyContactDraft);
    }

    if (vista === 'inspeccion' || section === 'inspecciones') {
      setInspectionDraft({
        ...emptyInspectionDraft,
        requestId: params.get('solicitud') || 'VG-007',
      });
    }
  }

  function open(nextSection, query = {}, nextNotice) {
    if (nextNotice !== undefined) setNotice(nextNotice);
    const search = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });
    const text = search.toString();
    navigate(`${getAdminPath(role, nextSection)}${text ? `?${text}` : ''}`);
  }

  function saveContact(visibility) {
    const id = editingId || nextContactId(contacts);
    const next = {
      ...contactDraft,
      id,
      visibility,
      reviewState: contactDraft.reviewer.trim().toLocaleLowerCase('es') === 'pendiente' || !contactDraft.reviewer.trim()
        ? 'Sin revisar'
        : 'Revisado',
      detail: [contactDraft.service || 'Servicio por confirmar', contactDraft.phone || 'Canal por confirmar'].join(' · '),
    };

    setContacts((current) => (
      editingId
        ? current.map((item) => (item.id === id ? { ...item, ...next } : item))
        : [next, ...current]
    ));
    open('contactos', {}, {
      tone: 'success',
      title: visibility === 'publico' ? 'Contacto publicado' : 'Borrador guardado',
      body: 'La ficha solo cambió en esta pantalla.',
    });
  }

  function hideContact() {
    if (!editingId) return;
    setContacts((current) => current.map((item) => (
      item.id === editingId ? { ...item, visibility: 'oculto' } : item
    )));
    open('contactos', {}, {
      tone: 'success',
      title: 'Contacto oculto',
      body: 'Dejó de mostrarse como canal público en este ejemplo.',
    });
  }

  function updateRequest(id, partial) {
    setRequests((current) => current.map((item) => (
      item.id === id ? { ...item, ...partial } : item
    )));
  }

  function confirmAssignment(id) {
    setRequests((current) => current.map((item) => {
      if (item.id !== id) return item;
      const code = item.assignee.split(' · ')[0];
      return {
        ...item,
        status: 'activa',
        detail: `${code} · Asignación de ejemplo`,
        history: [...item.history, 'Asignación confirmada en esta pantalla. No se avisó a nadie.'],
      };
    }));
    setNotice({
      tone: 'success',
      title: 'Asignación confirmada',
      body: 'La solicitud quedó activa solo en este ejemplo.',
    });
  }

  function reviewRequest(id, mode, note) {
    const rejecting = mode === 'rechazar';
    setRequests((current) => current.map((item) => {
      if (item.id !== id) return item;
      const line = rejecting
        ? `Solicitud rechazada en este ejemplo.${note ? ` ${note}` : ''}`
        : `Corrección solicitada.${note ? ` ${note}` : ''}`;
      return {
        ...item,
        status: rejecting ? 'rechazada' : item.status,
        history: [...item.history, line],
      };
    }));
    setNotice({
      tone: rejecting ? 'error' : 'success',
      title: rejecting ? 'Solicitud rechazada' : 'Corrección solicitada',
      body: 'El cambio solo se ve en esta pantalla.',
    });
  }

  function saveInspection(mode) {
    if (mode === 'borrador') {
      setNotice({
        tone: 'success',
        title: 'Borrador guardado',
        body: 'La inspección de ejemplo todavía no quedó registrada.',
      });
      return;
    }

    const receipt = `${inspectionDraft.at} — Comprobante de ejemplo. ${inspectionDraft.result}. Sin fotos.`;
    setInspections((current) => [{
      id: nextCode(current, 'IN'),
      ...inspectionDraft,
      receipt,
    }, ...current]);
    open('vigilancia', { vista: 'historial', solicitud: inspectionDraft.requestId }, {
      tone: 'success',
      title: 'Inspección registrada',
      body: 'El comprobante quedó en el historial autorizado. No se envió ninguna notificación.',
    });
  }

  const selectedRequest = requests.find((item) => item.id === requestId) ?? null;
  const selectedRecord = records.find((item) => item.id === recordId) ?? null;
  const showInspection = section === 'inspecciones' || vista === 'inspeccion';

  let page = (
    <Empty title="Esta sección no forma parte de ADM-CUID">
      <Button onClick={() => open('contactos', {}, null)}>Ir a contactos</Button>
    </Empty>
  );

  if (section === 'contactos' && vista === 'editar' && !contacts.some((item) => item.id === contactId)) {
    page = (
      <Empty title="No encontramos ese contacto">
        <Button onClick={() => open('contactos', {}, null)}>Volver al directorio</Button>
      </Empty>
    );
  } else if (section === 'contactos' && (vista === 'agregar' || vista === 'editar')) {
    page = (
      <EditContactPage
        draft={contactDraft}
        editing={Boolean(editingId)}
        onChange={(partial) => setContactDraft((current) => ({ ...current, ...partial }))}
        onSave={saveContact}
        onHide={hideContact}
        onCancel={() => open('contactos', {}, null)}
      />
    );
  } else if (section === 'contactos') {
    page = (
      <InstitutionalContactsPage
        contacts={contacts}
        onCreate={() => open('contactos', { vista: 'agregar' }, null)}
        onEdit={(id) => open('contactos', { vista: 'editar', id }, null)}
      />
    );
  } else if (section === 'vigilancia' && (vista === 'asignar' || vista === 'historial')) {
    page = (
      <AssignWatchPage
        request={selectedRequest}
        inspections={inspections}
        onChange={(partial) => updateRequest(requestId, partial)}
        onConfirm={() => confirmAssignment(requestId)}
        onReview={(mode, note) => reviewRequest(requestId, mode, note)}
        onBack={() => open('vigilancia', {}, null)}
        onInspect={() => open('vigilancia', { vista: 'inspeccion', solicitud: requestId }, null)}
      />
    );
  } else if (section === 'vigilancia' && !showInspection) {
    page = (
      <WatchRequestsPage
        requests={requests}
        onAssign={(id) => open('vigilancia', { vista: 'asignar', solicitud: id }, null)}
        onOpen={(id) => open('vigilancia', { vista: 'historial', solicitud: id }, null)}
      />
    );
  } else if (showInspection) {
    page = (
      <RegisterInspectionPage
        requests={requests}
        draft={inspectionDraft}
        onChange={(partial) => setInspectionDraft((current) => ({ ...current, ...partial }))}
        onSave={saveInspection}
        onCancel={() => open('vigilancia', { vista: 'historial', solicitud: inspectionDraft.requestId }, null)}
      />
    );
  } else if (section === 'apoyo' && vista === 'red') {
    page = (
      <AuthorizedSupportPage
        record={selectedRecord}
        contacts={authorized}
        onAdd={(id, draft) => {
          setAuthorized((current) => [...current, {
            id: `aut-${current.length + 1}`,
            recordId: id,
            name: draft.person,
            role: `${draft.scope} · ${draft.until}`,
            status: 'vigente',
          }]);
          setNotice({
            tone: 'success',
            title: 'Contacto autorizado',
            body: 'La persona quedó en la red de este ejemplo.',
          });
        }}
        onRevoke={(id) => {
          setAuthorized((current) => current.map((item) => (
            item.id === id ? { ...item, status: 'retirado' } : item
          )));
          setNotice({
            tone: 'success',
            title: 'Permiso retirado',
            body: 'La persona ya no figura como vigente en este ejemplo.',
          });
        }}
        onBack={() => open('apoyo', {}, null)}
      />
    );
  } else if (section === 'apoyo') {
    page = (
      <PrivateSupportPage
        records={records}
        onOpenNetwork={(id) => open('apoyo', { vista: 'red', registro: id }, null)}
        onReview={(id) => {
          setRecords((current) => current.map((item) => (
            item.id === id ? { ...item, permission: 'valido', detail: 'Acceso restringido' } : item
          )));
          setNotice({
            tone: 'success',
            title: 'Permiso revisado',
            body: 'El registro de ejemplo quedó con permiso válido.',
          });
        }}
        onCreate={(draft) => {
          setRecords((current) => [...current, {
            id: nextCode(current, 'R'),
            detail: draft.need,
            permission: 'pendiente',
          }]);
          setNotice({
            tone: 'success',
            title: 'Solicitud de apoyo registrada',
            body: 'Los datos no se publican y no salen de esta pantalla.',
          });
        }}
      />
    );
  }

  return (
    <div>
      {notice && (
        <NoticeBanner tone={notice.tone} title={notice.title} onDismiss={() => setNotice(null)}>
          {notice.body}
        </NoticeBanner>
      )}
      {page}
    </div>
  );
}
