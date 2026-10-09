import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { UserPlus, UserCheck } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
export default function FollowHostButton({ event }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const qc = useQueryClient();
  const key = ['follow', event.created_by_id];
  const q = useQuery({ queryKey: key, enabled: !!user, queryFn: async () => (await base44.entities.Follow.filter({ host_id: event.created_by_id, created_by_id: user.id }, { limit: 1 })).items[0] || null });
  if (event.is_sample || user?.id === event.created_by_id) return null;
  if (!user) return <Link to="/login" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-xs uppercase tracking-[0.15em]"><UserPlus className="h-4 w-4" />{t('Follow host')}</Link>;
  const toggle = async () => {
    if (q.data) await base44.entities.Follow.delete(q.data.id);
    else await base44.entities.Follow.create({ host_id: event.created_by_id, host_name: event.host_name });
    qc.invalidateQueries({ queryKey: key }); qc.invalidateQueries({ queryKey: ['following'] });
  };
  const on = !!q.data;
  return <button onClick={toggle} disabled={q.isPending} aria-pressed={on} className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs uppercase tracking-[0.15em] ${on ? 'border-olive bg-olive text-cream' : 'border-border'}`}>{on ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}{on ? t('Following') : t('Follow host')}</button>;
}