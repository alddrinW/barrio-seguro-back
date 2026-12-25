import { useState } from 'react';
import { Info, Send } from 'lucide-react';
import { Button } from '../../../shared/components/Button.jsx';
import { TextArea } from '../../../shared/components/TextArea.jsx';
import { MAX_MESSAGE_LENGTH, validateMessage } from '../data/mockMessages.js';
import { MessageBubble } from './MessageBubble.jsx';

// Chat entre presidencias. Si `conversation.readOnly`, la entrada se deshabilita y se explica el motivo con texto (45A).
export function ChatPanel({ conversation, messages, onSend }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const result = validateMessage(text);
    if (!result.ok) { setError(result.error); return; }
    setError('');
    setText('');
    onSend(result.text);
  };

  return (
    <section aria-label={`Chat con ${conversation.neighborhoodName}`} className="grid min-h-[28rem] grid-rows-[auto_1fr_auto] rounded-xl border border-line bg-surface">
      <header className="border-b border-line p-3"><h2 className="m-0 text-lg">{conversation.neighborhoodName}</h2></header>
      <ul aria-label="Mensajes" className="m-0 grid max-h-[26rem] list-none content-start gap-2 overflow-y-auto p-3">
        {messages.map((message) => <MessageBubble key={message.id} message={message} authorName={conversation.neighborhoodName} />)}
      </ul>
      {conversation.readOnly ? (
        <div role="note" className="flex items-start gap-2 border-t border-line bg-canvas p-3">
          <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
          <p className="m-0">{conversation.readOnlyReason}</p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="border-t border-line p-3">
          <TextArea label="Escribe un mensaje" rows={2} maxLength={MAX_MESSAGE_LENGTH} value={text} onChange={(event) => setText(event.target.value)} error={error} hint="Entorno visual: el mensaje no se envía a nadie." className="mb-2" />
          <Button type="submit"><Send size={18} aria-hidden="true" />Enviar</Button>
        </form>
      )}
    </section>
  );
}
