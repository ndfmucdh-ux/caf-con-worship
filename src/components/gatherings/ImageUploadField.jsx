import { useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import { useLanguage } from '@/i18n/LanguageContext';
// value: string (single) or string[] (multiple)
export default function ImageUploadField({ label, hint, value, onChange, multiple = false, max = 1 }) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const list = multiple ? value || [] : value ? [value] : [];
  const upload = async (e) => {
    const files = [...e.target.files].slice(0, max - (multiple ? list.length : 0));
    e.target.value = '';
    if (!files.length) return;
    setBusy(true);
    const urls = await Promise.all(files.map((file) => base44.integrations.Core.UploadPublicFile({ file }).then((r) => r.file_url)));
    setBusy(false);
    onChange(multiple ? [...list, ...urls] : urls[0]);
  };
  const remove = (url) => onChange(multiple ? list.filter((u) => u !== url) : '');
  return <div><p className="text-sm font-medium">{t(label)}</p>{hint && <p className="mt-1 text-xs text-muted-foreground">{t(hint)}</p>}
    <div className="mt-3 flex flex-wrap gap-3">{list.map((url) => <div key={url} className="relative h-24 w-24 overflow-hidden rounded-lg border border-border bg-muted"><Image src={url} alt="" fittingType="fit" className="h-full w-full object-contain" /><button type="button" aria-label={t('Remove')} onClick={() => remove(url)} className="absolute right-1 top-1 rounded-full bg-card p-1"><X className="h-3 w-3" /></button></div>)}
      {list.length < max && <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-input text-xs text-muted-foreground hover:border-foreground/40">{busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}{t('Upload')}<input type="file" accept="image/*" multiple={multiple} className="sr-only" onChange={upload} disabled={busy} /></label>}
    </div></div>;
}