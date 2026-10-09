import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
export default function HostControls({ event }) {
  const { t } = useLanguage();
  const client = useQueryClient();
  const mutation = useMutation({ mutationFn: () => base44.entities.Gathering.update(event.id, { status: 'cancelled' }), onSuccess: () => { client.invalidateQueries({ queryKey: ['gathering', event.id] }); client.invalidateQueries({ queryKey: ['gatherings'] }); client.invalidateQueries({ queryKey: ['hosted'] }); } });
  return <div className="mt-8 rounded-xl border border-border bg-muted/50 p-5"><p className="eyebrow text-muted-foreground">{t('Host controls')}</p><div className="mt-3 flex flex-wrap items-center gap-5"><Link className="min-h-11 py-3 text-sm text-primary underline" to={`/host?edit=${event.id}`}>{t('Edit gathering')}</Link>{event.status !== 'cancelled' && <button disabled={mutation.isPending} className="min-h-11 text-sm text-destructive underline" onClick={() => { if (window.confirm(t('Cancel this gathering? It will be removed from discovery and marked cancelled for everyone who RSVP’d.'))) mutation.mutate(); }}>{mutation.isPending ? t('Cancelling…') : t('Cancel gathering')}</button>}</div>{mutation.isError && <p role="alert" className="mt-2 text-sm text-destructive">{t('Couldn’t cancel this gathering. Please try again.')}</p>}</div>;
}