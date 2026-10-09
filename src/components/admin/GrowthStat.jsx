import { motion } from 'framer-motion';
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';
import CountUp from '@/components/admin/CountUp';
import { useLanguage } from '@/i18n/LanguageContext';
// series: [{ label, value }]; color: CSS color string
export default function GrowthStat({ label, value, hint, series, color = 'hsl(var(--primary))', index = 0, format }) {
  const { t } = useLanguage();
  const id = `g-${label.replace(/\W/g, '')}`;
  const last = series?.at(-1)?.value || 0, prev = series?.at(-2)?.value || 0;
  const delta = prev ? Math.round(((last - prev) / prev) * 100) : null;
  return <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08, duration: 0.5 }} whileHover={{ y: -3 }}
    className="group overflow-hidden rounded-3xl border border-border bg-card transition-shadow hover:shadow-[0_12px_30px_-18px_hsl(var(--espresso)/0.45)]">
    <div className="flex items-start justify-between p-5 pb-0">
      <div><p className="eyebrow text-muted-foreground">{t(label)}</p><p className="mt-2 font-heading text-4xl"><CountUp value={value} format={format} /></p></div>
      {delta !== null && <span className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.15em] ${delta >= 0 ? 'bg-olive text-cream' : 'bg-muted text-foreground'}`}>{delta >= 0 ? '+' : ''}{delta}%</span>}
    </div>
    {hint && <p className="px-5 pt-1 text-xs text-muted-foreground">{t(hint)}</p>}
    {series && <div className="h-20 w-full"><ResponsiveContainer><AreaChart data={series} margin={{ top: 10, right: 0, bottom: 0, left: 0 }}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={0.35} /><stop offset="100%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
      <Tooltip cursor={false} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 12, fontSize: 12 }} labelFormatter={(_, p) => p?.[0]?.payload.label} formatter={(v) => [v, t(label)]} />
      <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#${id})`} animationDuration={1400} animationBegin={index * 120} />
    </AreaChart></ResponsiveContainer></div>}
  </motion.div>;
}