import { useState } from 'react';
import BrandSelect from '@/components/ui/BrandSelect';
import { categories } from '@/components/brand/brand';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
export default function CrewForm({ onDone }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [f, setF] = useState({ name: '', city: '', description: '', interest: categories[0], image_key: 'community' });
  const [state, setState] = useState('idle');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setState('saving');
    try {
      const crew = await base44.entities.Crew.create({ ...f, owner_name: user.full_name || '' });
      await base44.entities.CrewMember.create({ crew_id: crew.id, member_name: user.full_name || '' });
      onDone();
    } catch { setState('error'); }
  };
  return <form onSubmit={submit} className="mb-10 grid gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-2">
    <label className="form-label">{t('Crew name')}<input required maxLength={80} value={f.name} onChange={set('name')} /></label>
    <label className="form-label">{t('City')}<input required maxLength={100} value={f.city} onChange={set('city')} /></label>
    <label className="form-label sm:col-span-2">{t('What brings you together?')}<textarea rows={3} maxLength={600} value={f.description} onChange={set('description')} /></label>
    <div className="form-label">{t('Interest')}<BrandSelect label={t('Interest')} value={f.interest} onChange={(v) => setF({ ...f, interest: v })} options={categories.map((k) => [k, t(k)])} /></div>
    <div className="form-label">{t('Cover')}<BrandSelect label={t('Cover')} value={f.image_key} onChange={(v) => setF({ ...f, image_key: v })} options={['coffee', 'worship', 'music', 'community'].map((k) => [k, t(k[0].toUpperCase() + k.slice(1))])} /></div>
    {state === 'error' && <p role="alert" className="text-sm text-destructive sm:col-span-2">{t('We couldn’t create your crew. Please try again.')}</p>}
    <div className="sm:col-span-2"><button disabled={state === 'saving'} className="pill-button">{t('Create crew')}</button></div>
  </form>;
}