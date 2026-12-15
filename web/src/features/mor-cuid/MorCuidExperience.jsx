import { useMemo, useState } from 'react';
import {
  useNavigate,
  useSearchParams,
} from 'react-router';

import { getResidentPath } from '../../app/navigation/residentNavigation.js';
import { mockWatchRequests } from './data/mockWatchRequests.js';
import {
  createWatchRequest,
  exampleAbsenceDraft,
  nextRequestId,
} from './data/watchFormat.js';
import HomeCarePage from './pages/HomeCarePage.jsx';
import RegisterAbsencePage from './pages/RegisterAbsencePage.jsx';
import RequestWatchPage from './pages/RequestWatchPage.jsx';
import PrivateTrackingPage from './pages/PrivateTrackingPage.jsx';
import PrivateHelpPage from './pages/PrivateHelpPage.jsx';
import './styles/mor-cuid.css';

const views = new Set([
  'hogar',
  'ausencia',
  'vigilancia',
  'seguimiento',
  'ayuda',
]);

export default function MorCuidExperience({ onEmergency }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [draft, setDraft] = useState(exampleAbsenceDraft);
  const [requests, setRequests] = useState(mockWatchRequests);
  const [notice, setNotice] = useState(null);

  const requestedView = params.get('vista');
  const vista = views.has(requestedView) ? requestedView : 'hogar';
  const solicitudId = params.get('solicitud');

  function openView(nextView, extra = {}) {
    const nextParams = new URLSearchParams();

    if (nextView !== 'hogar') {
      nextParams.set('vista', nextView);
    }

    if (extra.solicitud) {
      nextParams.set('solicitud', extra.solicitud);
    }

    const query = nextParams.toString();
    navigate(`${getResidentPath('cuidado')}${query ? `?${query}` : ''}`);
  }

  const activeRequest = useMemo(() => {
    if (vista !== 'seguimiento') return null;

    const requestedId = solicitudId || 'CV-015';
    return requests.find((request) => request.id === requestedId) || null;
  }, [requests, solicitudId, vista]);

  function updateDraft(partial) {
    setDraft((current) => ({ ...current, ...partial }));
  }

  function handleSend(selection) {
    const created = createWatchRequest(draft, {
      id: nextRequestId(requests),
      includeCoordinator: selection.includeCoordinator,
      extraContact: selection.extraContact,
    });

    setRequests((current) => [created, ...current]);
    setNotice({
      tone: 'success',
      title: 'Solicitud enviada',
      body: 'Quedó «En revisión». La vigilancia no empieza hasta que se confirme la asignación.',
    });
    openView('seguimiento', { solicitud: created.id });
  }

  function handleRevoke(personId) {
    if (!activeRequest) return;

    setRequests((current) => current.map((request) => {
      if (request.id !== activeRequest.id) return request;

      return {
        ...request,
        people: request.people.map((person) => (
          person.id === personId
            ? { ...person, granted: false }
            : person
        )),
      };
    }));
  }

  if (vista === 'ausencia') {
    return (
      <RegisterAbsencePage
        draft={draft}
        onChange={updateDraft}
        onContinue={() => openView('vigilancia')}
        onCancel={() => openView('hogar')}
      />
    );
  }

  if (vista === 'vigilancia') {
    return (
      <RequestWatchPage
        draft={draft}
        onEdit={() => openView('ausencia')}
        onSubmit={handleSend}
      />
    );
  }

  if (vista === 'seguimiento') {
    return (
      <PrivateTrackingPage
        request={activeRequest}
        notice={notice}
        onDismissNotice={() => setNotice(null)}
        onBack={() => openView('hogar')}
        onRevoke={handleRevoke}
      />
    );
  }

  if (vista === 'ayuda') {
    return (
      <PrivateHelpPage
        onEmergency={onEmergency}
        onGoHome={() => navigate(getResidentPath('inicio'))}
        onBack={() => openView('hogar')}
      />
    );
  }

  return (
    <HomeCarePage
      requests={requests}
      onRegister={() => {
        setDraft(exampleAbsenceDraft);
        setNotice(null);
        openView('ausencia');
      }}
      onOpen={(id) => {
        setNotice(null);
        openView('seguimiento', { solicitud: id });
      }}
      onHelp={() => openView('ayuda')}
    />
  );
}
