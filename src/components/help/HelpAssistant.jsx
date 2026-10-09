import { useState } from 'react';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
export default function HelpAssistant() {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async (e) => {
    e.preventDefault(); if (!text.trim() || busy) return;
    const next = [...msgs, { role: 'user', content: text.trim() }];
    setMsgs(next); setText(''); setBusy(true);
    try { const r = await base44.functions.invoke('askHelper', { messages: next, locale: lang }); setMsgs([...next, { role: 'assistant', content: r.data.reply }]); }
    catch { setMsgs([...next, { role: 'assistant', content: t('Sorry, I couldn’t answer just now. Please try again.') }]); }
    setBusy(false);
  };
  if (!open) return <button aria-label={t('Help')} onClick={() => setOpen(true)} className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-foreground text-background shadow-lg lg:bottom-6"><MessageCircle className="h-6 w-6" /></button>;
  return <div role="dialog" aria-label={t('Help')} className="fixed bottom-24 right-4 z-40 flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl lg:bottom-6">
    <div className="flex items-center justify-between bg-foreground px-4 py-3 text-background"><p className="eyebrow">{t('How can we help?')}</p><button aria-label={t('Close')} onClick={() => setOpen(false)} className="flex h-9 w-9 items-center justify-center"><X className="h-4 w-4" /></button></div>
    <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">{!msgs.length && <p className="text-muted-foreground">{t('Ask about hosting, tickets, waivers or reminders.')}</p>}
      {msgs.map((m, i) => <p key={i} className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 ${m.role === 'user' ? 'ml-auto bg-primary text-primary-foreground' : 'bg-muted'}`}>{m.content}</p>)}
      {busy && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}</div>
    <form onSubmit={send} className="flex gap-2 border-t border-border p-3"><input value={text} onChange={(e) => setText(e.target.value)} maxLength={800} placeholder={t('Type your question')} className="flex-1 rounded-full border border-input bg-background px-4 text-base" /><button aria-label={t('Send')} disabled={busy} className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground text-background"><Send className="h-4 w-4" /></button></form>
  </div>;
}