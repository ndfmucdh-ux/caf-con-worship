import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

const APP = 'https://cafe-worship-connect.base44.app';

// Emails every admin when a new report comes in. Safety and harassment reports are flagged urgent.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { incidentId } = await req.json();
    if (!incidentId) return Response.json({ error: 'incidentId required' }, { status: 400 });
    const db = base44.asServiceRole.entities;
    const inc = await db.Incident.get(incidentId);
    if (!inc) return Response.json({ error: 'Not found' }, { status: 404 });
    const g = await db.Gathering.get(inc.gathering_id).catch(() => null);
    const urgent = ['safety', 'harassment'].includes(inc.category);
    const admins = await db.User.filter({ role: 'admin' });
    const list = (admins.items || admins).filter((a) => a.email);
    for (const a of list) {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: a.email,
        subject: `${urgent ? 'URGENT: ' : ''}New ${inc.category} report · ${inc.gathering_title || g?.title || 'gathering'}`,
        // Plain-text only: report text is user-submitted, so it must never be rendered as HTML
        text: `A new report needs review.\n\nCategory: ${inc.category}\nGathering: ${g?.title || inc.gathering_title || inc.gathering_id}${g ? ` (${g.city}, host ${g.host_name})` : ''}\n\n${inc.details}\n\nReview it in Admin → Reports: ${APP}/admin`,
      }).catch((e) => console.error('escalate email', e.message));
    }
    return Response.json({ notified: list.length, urgent });
  } catch (error) {
    console.error('escalateIncident', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}