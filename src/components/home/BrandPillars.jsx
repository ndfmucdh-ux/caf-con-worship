import { useLanguage } from '@/i18n/LanguageContext';
const pillars = [
  ['Coffee', 'Crafted with care. The warm invitation that brings people through the door.'],
  ['Music', 'Live worship that sets the atmosphere and lifts the whole room.'],
  ['Community', 'A place to belong, where strangers become friends over a shared table.'],
  ['People', 'Good people are the heart of every gathering. We serve them first.'],
  ['Presence', 'We make room for something greater than ourselves in every moment.'],
];
export default function BrandPillars() {
  const { t } = useLanguage();
  return <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{pillars.map(([title, text], i) => <div key={title} className="rounded-xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">0{i + 1}</p><h3 className="mt-3 text-lg">{t(title)}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{t(text)}</p></div>)}</div>;
}