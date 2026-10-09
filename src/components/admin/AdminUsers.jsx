import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import QueryState from '@/components/gatherings/QueryState';
import RoleSelect from '@/components/admin/RoleSelect';
import { useLanguage } from '@/i18n/LanguageContext';
export default function AdminUsers() {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('user');
  const [msg, setMsg] = useState('');
  const q = useQuery({ queryKey: ['admin-users'], queryFn: () => base44.entities.User.list('-created_date', 100) });
  const invite = async (e) => { e.preventDefault(); setMsg(''); try { await base44.users.inviteUser(email, role); setMsg(t('Invitation sent.')); setEmail(''); } catch { setMsg(t('Something went wrong. Please try again.')); } };
  const changeRole = async (u, r) => { await base44.entities.User.update(u.id, { role: r }); q.refetch(); };
  return <div className="space-y-6">
    <form onSubmit={invite} className="flex flex-wrap items-end gap-3 rounded-2xl border border-border bg-card p-5"><label className="form-label flex-1">{t('Invite by email')}<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label><RoleSelect value={role} onChange={setRole} /><button className="pill-button">{t('Invite')}</button>{msg && <p role="status" className="w-full text-sm">{msg}</p>}</form>
    <QueryState loading={q.isPending} error={q.isError} retry={q.refetch}><ul className="space-y-2">{(q.data || []).map((u) => <li key={u.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-4 text-sm"><span>{u.full_name || '—'} · <span className="text-muted-foreground">{u.email}</span></span><RoleSelect value={u.role} onChange={(r) => changeRole(u, r)} /></li>)}</ul></QueryState>
  </div>;
}