import { useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
export default function BroadcastComposer({ eventId }) {
  const { t } = useLanguage();
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const send = async (e) => {
    e.preventDefault(); setBusy(true); setNote('');
    try {
      const { data } = await base44.functions.invoke('sendBroadcast', { gatheringId: eventId, body });
      setBody('');
      setNote(t('Sent to {n} guests.', { n: data.sent }) + (!data.smsConfigured ? ' ' + t('Text messages aren’t set up yet, so guests received email only.') : data.quietHours ? ' ' + t('Quiet hours: texts were skipped, email was sent.') : ''));
    } catch (err) { setNote(err?.response?.status === 429 ? t('You’ve reached 5 messages for this gathering today.') : t('Something went wrong. Please try again.')); }
    setBusy(false);
  };
  return <form onSubmit={send} className="mt-10 rounded-2xl border border-border bg-card p-5 sm:p-6">
    <h2 className="font-heading text-2xl">{t('Message your guests')}</h2>
    <p className="mt-2 text-sm text-muted-foreground">{t('Goes to every paid guest who hasn’t unsubscribed.')}</p>
    <textarea aria-label={t('Message your guests')} required maxLength={1000} rows={4} value={body} onChange={(e) => setBody(e.target.value)} className="mt-4 w-full rounded-lg border border-input bg-background px-3 py-3 text-base" />
    {note && <p role="status" className="mt-3 text-sm">{note}</p>}
    <button disabled={busy} className="pill-button mt-4">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}{t('Send message')}</button>
  </form>;
}