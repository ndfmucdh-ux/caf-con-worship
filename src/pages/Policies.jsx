import { useLanguage } from '@/i18n/LanguageContext';
const sections = [
  ['privacy', 'Privacy policy', ['We collect only what we need to run gatherings: your name, email, optional phone number, city and the gatherings you join or host.', 'We use it to confirm RSVPs and tickets, send reminders and host messages, and improve the experience. We never sell your personal information.', 'Hosts see the names of guests attending their gatherings. Payments are processed securely by Stripe; we never store full card numbers.', 'You can unsubscribe from messages at any time, and you can ask us to delete your account and data.']],
  ['cookies', 'Cookies', ['We use essential cookies and local storage to keep you signed in and remember your language. We may use basic, anonymous analytics to understand how the app is used. You can clear cookies in your browser settings at any time.']],
  ['terms', 'Terms of use', ['Gatherings are organized by independent hosts. Café con Worship helps you discover and book them but is not responsible for the content, safety or conduct at events it does not host.', 'Hosts are responsible for accurate listings, any waivers they require, and following local laws. Ticket refunds follow the host’s policy unless the event is cancelled.', 'Please treat everyone with kindness. We may remove listings or accounts that are unsafe or abusive.']],
  ['disclaimer', 'Disclaimer', ['Wellness and fitness gatherings are not medical advice. Check with a health professional before starting any new physical activity.']],
];
export default function Policies() {
  const { t } = useLanguage();
  return <div className="page-shell max-w-3xl py-16"><h1 className="text-3xl sm:text-4xl">{t('Policies')}</h1><p className="mt-3 text-xs text-muted-foreground">{t('Last updated: October 2026')}</p>
    {sections.map(([id, title, paras]) => <section key={id} id={id} className="mt-12 border-t border-border pt-6"><h2 className="text-xl">{t(title)}</h2>{paras.map((p) => <p key={p} className="mt-4 leading-7 text-muted-foreground">{t(p)}</p>)}</section>)}
  </div>;
}