import { Check } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { plans } from '@/components/membership/plans';
import { money } from '@/components/admin/money';
import PlanAction from '@/components/membership/PlanAction';
export default function Membership() {
  const { t, locale } = useLanguage();
  const { user } = useAuth();
  const joined = new URLSearchParams(window.location.search).get('joined');
  const q = useQuery({ queryKey: ['my-membership', user?.id], enabled: !!user, refetchInterval: (query) => (joined && !query.state.data ? 3000 : false),
    queryFn: async () => (await base44.entities.Membership.filter({ user_id: user.id, status: { $in: ['active', 'past_due'] } }, { limit: 1 })).items[0] || null });
  return <div className="page-shell py-12 sm:py-16">
    <div className="mx-auto max-w-2xl text-center"><p className="eyebrow text-primary">{t('Membership')}</p><h1 className="mt-3 font-heading text-4xl sm:text-5xl">{t('Gather with us')}</h1><p className="mt-4 text-sm text-muted-foreground">{t('Choose how you want to belong.')}</p>
      {joined && <p role="status" className="mt-6 rounded-xl bg-accent/10 p-4 text-sm text-accent">{q.data ? t('Welcome in. Your membership is active.') : t('Confirming your membership…')}</p>}</div>
    <div className="mt-12 grid gap-5 md:grid-cols-3">{plans.map((p) => <article key={p.id} className={`flex flex-col rounded-2xl border p-7 ${p.featured ? 'border-foreground bg-foreground text-background' : 'border-border bg-card'}`}>
      <p className="eyebrow">{t(p.name)}</p>
      <p className="mt-4 font-heading text-4xl">{p.price_cents ? money(p.price_cents, locale) : t('Free')}{p.price_cents > 0 && <span className="text-sm opacity-70"> / {t('month')}</span>}</p>
      <ul className="mt-6 flex-1 space-y-3 text-sm">{p.perks.map((perk) => <li key={perk} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0" />{t(perk)}</li>)}</ul>
      <PlanAction plan={p} user={user} current={q.data} featured={p.featured} onChanged={() => q.refetch()} />
    </article>)}</div>
  </div>;
}