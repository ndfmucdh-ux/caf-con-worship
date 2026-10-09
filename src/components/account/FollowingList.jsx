import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
export default function FollowingList() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const q = useQuery({ queryKey: ['following', user?.id], enabled: !!user, queryFn: async () => (await base44.entities.Follow.filter({ created_by_id: user.id }, { sort: 'host_name', limit: 50 })).items });
  if (!user) return null;
  return <section className="mt-8"><h2 className="eyebrow text-muted-foreground">{t('Hosts you follow')}</h2>
    <div className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">{q.data?.length ? q.data.map((f) => <div key={f.id} className="flex min-h-12 items-center px-4">{f.host_name || t('Host')}</div>) : <p className="px-4 py-4 text-sm text-muted-foreground">{q.isPending ? t('One moment…') : t('Follow a host from any gathering page to keep up with them.')}</p>}</div>
  </section>;
}