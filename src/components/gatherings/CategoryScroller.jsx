import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { categories } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';

export default function CategoryScroller({ category, setCategory }) {
  const { t } = useLanguage();
  const ref = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    ref.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [category]);
  return <div className="relative -mx-5 sm:mx-0">
    <div ref={ref} aria-label={t('Gathering categories')} className="flex snap-x gap-6 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:px-0 [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-40px),transparent)]">
      {['All gatherings', ...categories].map((item, i) => {
        const active = category === item;
        return <span key={item} className="flex shrink-0 snap-start items-center gap-6">{i > 0 && <span aria-hidden="true" className="h-3.5 w-px bg-caramel/50" />}<button aria-pressed={active} onClick={() => setCategory(item)} className={`relative shrink-0 snap-start whitespace-nowrap py-3 text-[11px] uppercase tracking-[0.2em] transition-colors ${active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
          {t(item)}
          {active && <motion.span layoutId="category-underline" className="absolute inset-x-0 bottom-1 h-px bg-caramel" transition={{ type: 'spring', stiffness: 400, damping: 35 }} />}
        </button></span>;
      })}
    </div>
    <div className="h-px bg-border" />
  </div>;
}