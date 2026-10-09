import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BookmarkPlus, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import BrandSelect from '@/components/ui/BrandSelect';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
const FIELDS = ['title', 'description', 'category', 'host_name', 'city', 'venue', 'image_key', 'waiver_en', 'waiver_es'];
const toLocal = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
export default function TemplateTools({ form, setForm, canApply }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [picked, setPicked] = useState('');
  const [name, setName] = useState('');
  const [state, setState] = useState('');
  const q = useQuery({ queryKey: ['templates', user.id], queryFn: async () => (await base44.entities.GatheringTemplate.filter({ created_by_id: user.id }, { sort: '-created_date', limit: 50 })).items });
  const apply = (id) => {
    setPicked(id);
    const tp = q.data.find((x) => x.id === id);
    const next = { ...form, ...Object.fromEntries(FIELDS.filter((k) => tp[k] != null).map((k) => [k, tp[k]])), price: String((tp.price_cents || 0) / 100), capacity: tp.capacity ? String(tp.capacity) : '' };
    if (form.start && tp.duration_minutes) next.end = toLocal(new Date(new Date(form.start).getTime() + tp.duration_minutes * 60000));
    setForm(next);
  };
  const save = async () => {
    if (!name.trim()) return;
    setState('saving');
    const mins = form.start && form.end ? Math.round((new Date(form.end) - new Date(form.start)) / 60000) : null;
    await base44.entities.GatheringTemplate.create({ name: name.trim(), ...Object.fromEntries(FIELDS.map((k) => [k, form[k]])), price_cents: Math.max(0, Math.round(Number(form.price || 0) * 100)), capacity: form.capacity ? Number(form.capacity) : null, duration_minutes: mins > 0 ? mins : null });
    setName(''); setState('saved'); qc.invalidateQueries({ queryKey: ['templates'] });
  };
  const remove = async () => { await base44.entities.GatheringTemplate.delete(picked); setPicked(''); qc.invalidateQueries({ queryKey: ['templates'] }); };
  return <div className="space-y-4 rounded-xl border border-dashed border-border p-4">
    {canApply && q.data?.length > 0 && <div className="form-label">{t('Start from a template')}<div className="flex gap-2"><BrandSelect label={t('Start from a template')} value={picked} onChange={apply} options={q.data.map((x) => [x.id, x.name])} />{picked && <button type="button" onClick={remove} aria-label={t('Delete template')} className="min-h-11 rounded-full border border-border px-4"><Trash2 className="h-4 w-4" /></button>}</div></div>}
    <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <label className="form-label flex-1">{t('Save this setup as a template')}<input maxLength={80} value={name} placeholder={t('e.g. Friday worship night')} onChange={(e) => { setName(e.target.value); setState(''); }} /></label>
      <button type="button" disabled={!name.trim() || state === 'saving'} onClick={save} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-foreground px-5 text-xs uppercase tracking-[0.15em] disabled:opacity-50"><BookmarkPlus className="h-4 w-4" />{state === 'saving' ? t('Saving…') : t('Save template')}</button>
    </div>
    {state === 'saved' && <p role="status" className="text-sm text-accent">{t('Template saved.')}</p>}
  </div>;
}