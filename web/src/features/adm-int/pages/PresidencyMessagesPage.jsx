import { useState } from 'react';
import { Empty, ErrorMessage, Loading } from '../../../shared/components/Feedback.jsx';
import { PageHeader } from '../../../shared/components/PageHeader.jsx';
import { SearchField } from '../../../shared/components/SearchField.jsx';
import { useToast } from '../../../shared/components/toastContext.js';
import { ChatPanel } from '../components/ChatPanel.jsx';
import { ConversationList } from '../components/ConversationList.jsx';
import { conversations, filterConversations, messagesByConversation } from '../data/mockMessages.js';
import { stack } from '../ui.js';

// ADM-INT 45 · Mensajes entre presidencias (+ 45A chat de solo lectura: `initialModal="readonly"`).
export default function PresidencyMessagesPage({ state = 'ready', initialModal = null }) {
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(initialModal === 'readonly' ? 'cv-03' : 'cv-01');
  const [sent, setSent] = useState({});

  if (state === 'loading') return <Loading message="Cargando conversaciones…" />;
  if (state === 'error') return <ErrorMessage onRetry={() => toast.show({ title: 'Reintento simulado' })}>No se pudieron cargar los mensajes.</ErrorMessage>;
  if (state === 'empty') return <div className={stack}><PageHeader code="ADM-INT 45" title="Mensajes entre presidencias" /><Empty title="Aún no tienes conversaciones"><p>Cuando te vincules con otro barrio, podrás escribirle aquí.</p></Empty></div>;

  const visible = filterConversations(conversations, query);
  const active = conversations.find((item) => item.id === activeId);
  const messages = [...(messagesByConversation[activeId] ?? []), ...(sent[activeId] ?? [])];
  const send = (text) => {
    setSent((current) => ({ ...current, [activeId]: [...(current[activeId] ?? []), { id: `s${Date.now()}`, author: 'me', text, time: 'Ahora' }] }));
    toast.show({ title: 'Mensaje de ejemplo agregado', message: 'No se envió a ningún barrio.' });
  };

  return (
    <div className={stack}>
      <PageHeader code="ADM-INT 45" title="Mensajes entre presidencias" description="Conversaciones con los barrios vinculados. Entorno visual: no hay mensajería real." />
      <div className="grid gap-4 [grid-template-columns:20rem_1fr] max-[800px]:grid-cols-1">
        <div className="grid content-start gap-3">
          <SearchField label="Buscar conversación" placeholder="Buscar barrio" value={query} onChange={setQuery} />
          <ConversationList conversations={visible} activeId={activeId} onSelect={setActiveId} />
        </div>
        {active ? <ChatPanel key={active.id} conversation={active} messages={messages} onSend={send} /> : <Empty title="Elige una conversación" />}
      </div>
    </div>
  );
}
