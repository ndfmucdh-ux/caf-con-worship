import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { patronEmails } from '../../shared/patrons.ts';

const APP = 'https://cafe-worship-connect.base44.app';

// When a paid spot frees up, tell the host's followers. tier "patron" goes first, "rest" later.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { gatheringId, tier = 'rest' } = await req.json();
    if (!gatheringId) return Response.json({ error: 'gatheringId required' }, { status: 400 });
    const db = base44.asServiceRole.entities;
    const g = await db.Gathering.get(gatheringId);
    if (!g || g.status !== 'published' || new Date(g.starts_at) <= new Date()) return Response.json({ sent: 0, skipped: 'not bookable' });
    if (g.capacity) {
      const sold = await db.Booking.aggregate({ query: { gathering_id: g.id, status: { $in: ['paid', 'checked_in'] } }, sum: 'qty' });
      if ((sold.rows?.[0]?.sum_qty || 0) >= g.capacity) return Response.json({ sent: 0, skipped: 'still full' });
    }
    const { items: follows } = await db.Follow.filter({ host_id: g.created_by_id }, { limit: 1000, fields: ['created_by_id'] });
    const ids = [...new Set(follows.map((f) => f.created_by_id))];
    if (!ids.length) return Response.json({ sent: 0 });
    const users = await db.User.filter({ id: { $in: ids } });
    const list = (users.items || users).filter((u) => u.email);
    const patrons = await patronEmails(db, list.map((u) => u.email));
    const targets = list.filter((u) => (tier === 'patron') === patrons.has(u.email.toLowerCase()));
    for (const u of targets) {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: u.email,
        subject: `A spot opened up: ${g.title} · Se liberó un lugar`,
        body: `A seat just opened at ${g.title} with ${g.host_name} (${g.city}). Grab it: ${APP}/gatherings/${g.id}\n\nSe liberó un lugar en ${g.title} con ${g.host_name}. Resérvalo: ${APP}/gatherings/${g.id}\n\nCafé con Worship`,
      }).catch((e) => console.error('spot email', e.message));
    }
    return Response.json({ tier, sent: targets.length });
  } catch (error) {
    console.error('offerOpenSpot', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}