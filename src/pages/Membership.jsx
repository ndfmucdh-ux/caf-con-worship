import { Check } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { plans } from '@/components/membership/plans';
import { money } from '@/components/admin/money';
export default function Membership() {
  const { t, locale } = useLanguage();
  return <div className="page-shell py-12 sm:py-16">
    <div className="mx-auto max-w-2xl text-center"><p className="eyebrow text-primary">{t('Membership')}</p><h1 className="mt-3 font-heading text-4xl sm:text-5xl">{t('Good people. Greater presence.')}</h1><p className="mt-4 text-sm text-muted-foreground">{t('Choose how you want to belong.')}</p></div>
    <div className="mt-12 grid gap-5 md:grid-cols-3">{plans.map((p) => <article key={p.id} className={`flex flex-col rounded-2xl border p-7 ${p.featured ? 'border-foreground bg-foreground text-background' : 'border-border bg-card'}`}>
      <p className="eyebrow">{t(p.name)}</p>
      <p className="mt-4 font-heading text-4xl">{p.price_cents ? money(p.price_cents, locale) : t('Free')}{p.price_cents > 0 && <span className="text-sm opacity-70"> / {t('month')}</span>}</p>
      <ul className="mt-6 space-y-3 text-sm">{p.perks.map((perk) => <li key={perk} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0" />{t(perk)}</li>)}</ul>
      <p className={`mt-8 rounded-full border px-5 py-3 text-center text-xs uppercase tracking-[0.15em] ${p.featured ? 'border-background/40' : 'border-border'}`}>{p.price_cents ? t('Coming soon') : t('Your current plan')}</p>
    </article>)}</div>
  </div>;
}