import { Check } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { money } from '@/components/admin/money';
import PlanAction from '@/components/membership/PlanAction';
export default function PlanCard({ plan, interval, promo, user, current, onChanged }) {
  const { t, lang, locale } = useLanguage();
  const yearly = interval === 'year' && plan.annual_cents > 0;
  const cents = yearly ? plan.annual_cents : plan.monthly_cents;
  const perks = (lang === 'es' && plan.perks_es?.length ? plan.perks_es : plan.perks_en) || [];
  return <article className={`flex flex-col rounded-2xl border p-7 ${plan.featured ? 'border-foreground bg-foreground text-background' : 'border-border bg-card'}`}>
    <p className="eyebrow">{(lang === 'es' && plan.name_es) || plan.name}</p>
    <p className="mt-4 font-heading text-4xl">{cents ? money(cents, locale) : t('Free')}{cents > 0 && <span className="text-sm opacity-70"> / {yearly ? t('year') : t('month')}</span>}</p>
    {plan.trial_days > 0 && <p className="mt-2 text-xs opacity-80">{t('{days}-day free trial', { days: plan.trial_days })}</p>}
    <ul className="mt-6 flex-1 space-y-3 text-sm">{perks.map((perk) => <li key={perk} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0" />{perk}</li>)}</ul>
    <PlanAction plan={plan} interval={interval} promo={promo} user={user} current={current} featured={plan.featured} onChanged={onChanged} />
  </article>;
}