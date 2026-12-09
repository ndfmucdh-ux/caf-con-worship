import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import EventFields from '@/components/gatherings/EventFields';
import EventAppearance from '@/components/gatherings/EventAppearance';
import EventMedia from '@/components/gatherings/EventMedia';
import TemplateTools from '@/components/gatherings/TemplateTools';
import VendorFeeFields from '@/components/gatherings/VendorFeeFields';
const localDate = (value) => { if (!value) return ''; const d = new Date(value); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
export default function GatheringForm({ event }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const client = useQueryClient();
  const [form, setForm] = useState({ title: event?.title || '', description: event?.description || '', category: event?.category || 'Coffee & conversation', host_name: event?.host_name || user?.full_name || '', city: event?.city || '', venue: event?.venue || '', start: localDate(event?.starts_at), end: localDate(event?.ends_at), image_key: event?.image_key || 'coffee', price: event?.price_cents ? String(event.price_cents / 100) : '0', capacity: event?.capacity ? String(event.capacity) : '', vendor_fee: event?.vendor_fee_cents ? String(event.vendor_fee_cents / 100) : '0', vendor_spots: event?.vendor_spots ? String(event.vendor_spots) : '', waiver_en: event?.waiver_en || '', waiver_es: event?.waiver_es || '', cover_url: event?.cover_url || '', logo_url: event?.logo_url || '', sponsor_logos: event?.sponsor_logos || [], flyers: event?.flyers || [] });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setError('');
    const start = new Date(form.start), end = new Date(form.end);
    if (end <= start) return setError('Choose an end time after the start time.');
    if (!event && start <= new Date()) return setError('Choose a future start time for your gathering.');
    if (['title', 'description', 'host_name', 'city', 'venue'].some((key) => !form[key].trim())) return setError('Please complete all the gathering details.');
    setSaving(true);
    try {
      const { start: _start, end: _end, price, capacity, vendor_fee, vendor_spots, ...fields } = form;
      const payload = { ...fields, price_cents: Math.max(0, Math.round(Number(price || 0) * 100)), vendor_fee_cents: Math.max(0, Math.round(Number(vendor_fee || 0) * 100)), vendor_spots: vendor_spots ? Math.max(1, Math.floor(Number(vendor_spots))) : null, capacity: capacity ? Math.max(1, Math.floor(Number(capacity))) : null, starts_at: start.toISOString(), ends_at: end.toISOString(), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, status: event?.status || 'published', is_sample: event?.is_sample || false };
      const saved = event ? await base44.entities.Gathering.update(event.id, payload) : await base44.entities.Gathering.create(payload);
      await client.invalidateQueries({ queryKey: ['gatherings'] }); client.invalidateQueries({ queryKey: ['hosted'] }); client.invalidateQueries({ queryKey: ['gathering', saved.id] });
      navigate(`/gatherings/${saved.id}`);
    } catch { setError('Couldn’t save your gathering. Please try again.'); } finally { setSaving(false); }
  };
  return <form onSubmit={submit} className="space-y-7 rounded-2xl border border-border bg-card p-6 sm:p-9"><TemplateTools form={form} setForm={setForm} canApply={!event} /><EventFields form={form} setForm={setForm} /><VendorFeeFields form={form} setForm={setForm} /><EventAppearance form={form} setForm={setForm} /><EventMedia form={form} setForm={setForm} /><div className="rounded-xl bg-accent/10 p-4 text-sm leading-6 text-accent">{Number(form.price) > 0 ? t('Guests pay by card with no account needed. A small service fee is added for the guest; card processing is deducted from your earnings.') : t('Free to attend. Open to connection. Your gathering will be public, and signed-in members can RSVP.')}</div>{error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}<button disabled={saving} className="pill-button w-full sm:w-auto">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" />}{saving ? t('Saving…') : event ? t('Save changes') : t('Publish gathering')}</button></form>;
}