import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import GatheringForm from '@/components/gatherings/GatheringForm';
import QueryState from '@/components/gatherings/QueryState';
export default function HostGathering() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const id = new URLSearchParams(window.location.search).get('edit');
  const query = useQuery({ queryKey: ['gathering', id], queryFn: () => base44.entities.Gathering.get(id), enabled: !!id });
  const permitted = !id || (query.data && (query.data.created_by_id === user.id || user.role === 'admin'));
  return <div className="page-shell max-w-3xl py-10 sm:py-14"><Link to="/my-gatherings" className="mb-7 inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4" />{t('My gatherings')}</Link><p className="eyebrow text-primary">{t('Make room for connection')}</p><h1 className="mt-4 font-heading text-4xl tracking-tight sm:text-5xl">{id ? t('Shape your gathering.') : t('Bring your people together.')}</h1><p className="mb-9 mt-4 text-sm leading-7 text-muted-foreground">{t('Your team, your community, or just you. Everyone can host a free gathering.')}</p><QueryState loading={!!id && query.isPending} error={!!id && query.isError} retry={query.refetch}>{permitted ? <GatheringForm key={id || 'new'} event={query.data} /> : <p role="alert" className="rounded-xl border border-border p-6">{t('Only the host or an administrator can edit this gathering.')}</p>}</QueryState></div>;
}