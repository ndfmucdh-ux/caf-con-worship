import { Users, MapPin } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { covers } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
export default function CrewCard({ crew, count, joined, onToggle, busy, canJoin }) {
  const { t } = useLanguage();
  return <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
    <Image src={covers[crew.image_key] || covers.community} alt="" className="h-40 w-full object-cover" />
    <div className="flex flex-1 flex-col p-5">
      <p className="eyebrow flex items-center gap-1 text-primary"><MapPin className="h-3 w-3" />{crew.city}{crew.interest && <span> · {t(crew.interest)}</span>}</p>
      <h3 className="mt-2 font-heading text-xl">{crew.name}</h3>
      {crew.description && <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{crew.description}</p>}
      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Users className="h-4 w-4" />{t('{n} members', { n: count || 0 })}</span>
        {canJoin && <button disabled={busy} onClick={onToggle} aria-pressed={joined} className={`min-h-10 rounded-full border px-4 text-xs uppercase tracking-[0.15em] ${joined ? 'border-olive bg-olive text-cream' : 'border-foreground'}`}>{joined ? t('Joined') : t('Join')}</button>}
      </div>
    </div>
  </article>;
}