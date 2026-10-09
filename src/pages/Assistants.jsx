import { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { assistants } from '@/components/assistants/agents';
import AssistantChat from '@/components/assistants/AssistantChat';
export default function Assistants() {
  const { t } = useLanguage();
  const [active, setActive] = useState(null);
  return <div className="page-shell py-12 sm:py-16">
    <div className="mx-auto max-w-2xl text-center"><p className="eyebrow text-primary">{t('Assistants')}</p><h1 className="mt-3 font-heading text-4xl sm:text-5xl">{t('How can we help?')}</h1></div>
    <div className="mx-auto mt-10 max-w-3xl">
      {active ? <AssistantChat assistant={active} onBack={() => setActive(null)} /> : <div className="grid gap-4 sm:grid-cols-2">
        {assistants.map((a) => <button key={a.id} onClick={() => setActive(a)} className="flex gap-4 rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:border-foreground">
          <a.icon className="mt-1 h-5 w-5 shrink-0" /><span><span className="block font-medium">{t(a.name)}</span><span className="mt-1 block text-sm text-muted-foreground">{t(a.blurb)}</span></span>
        </button>)}
      </div>}
    </div>
  </div>;
}