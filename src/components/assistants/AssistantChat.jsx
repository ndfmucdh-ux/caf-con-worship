import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Loader2, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import MessageBubble from '@/components/assistants/MessageBubble';
export default function AssistantChat({ assistant, onBack }) {
  const { t } = useLanguage();
  const [conv, setConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const end = useRef(null);
  useEffect(() => { base44.agents.createConversation({ agent_name: assistant.id, metadata: { name: assistant.name } }).then(setConv); }, [assistant.id]);
  useEffect(() => { if (!conv) return; return base44.agents.subscribeToConversation(conv.id, (d) => setMessages(d.messages || [])); }, [conv?.id]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || !conv) return;
    setSending(true); const content = text.trim(); setText('');
    await base44.agents.addMessage(conv, { role: 'user', content });
    setSending(false);
  };
  const thinking = sending || (messages.length > 0 && messages[messages.length - 1].role === 'user');
  return <div className="flex h-[70vh] flex-col rounded-2xl border border-border bg-muted/40">
    <div className="flex items-center gap-3 border-b border-border p-4"><button onClick={onBack} aria-label={t('Back')} className="min-h-11 min-w-11"><ArrowLeft className="h-5 w-5" /></button><p className="eyebrow">{t(assistant.name)}</p></div>
    <div className="flex-1 space-y-3 overflow-y-auto p-4">
      {!conv ? <Loader2 className="mx-auto h-5 w-5 animate-spin" /> : messages.length === 0 && <p className="text-center text-sm text-muted-foreground">{t(assistant.blurb)}</p>}
      {messages.map((m, i) => <MessageBubble key={i} message={m} />)}
      {thinking && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
      <div ref={end} />
    </div>
    <form onSubmit={send} className="flex gap-2 border-t border-border p-3">
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder={t('Type your question')} className="min-h-11 flex-1 rounded-full border border-input bg-card px-4 text-base" />
      <button disabled={!conv || !text.trim()} aria-label={t('Send')} className="pill-button !px-4"><Send className="h-4 w-4" /></button>
    </form>
  </div>;
}