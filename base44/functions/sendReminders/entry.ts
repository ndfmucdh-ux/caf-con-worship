import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { notifyBooking } from '../../shared/notify.ts';

const H = 3600000;
const fmt = (g, es) => new Intl.DateTimeFormat(es ? 'es-MX' : 'en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit', timeZone: g.timezone || 'America/New_York' }).format(new Date(g.starts_at));

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const db = base44.asServiceRole.entities;
    const now = Date.now();
    let sent = 0;
    for (const [flag, from, to] of [['reminded_24h', 23 * H, 24 * H], ['reminded_2h', 1 * H, 2 * H]]) {
      const { items: gs } = await db.Gathering.filter({ status: 'published', starts_at: { $gt: new Date(now + from).toISOString(), $lte: new Date(now + to).toISOString() } }, { limit: 200 });
      for (const g of gs) {
        const { items } = await db.Booking.filter({ gathering_id: g.id, status: 'paid', [flag]: { $ne: true }, unsubscribed: { $ne: true } }, { limit: 500 });
        for (const b of items) {
          await notifyBooking(base44, b, {
            subjectEn: `Reminder: ${g.title}`, subjectEs: `Recordatorio: ${g.title}`,
            bodyEn: `See you ${fmt(g, false)} at ${g.venue}, ${g.city}. — ${g.host_name}`,
            bodyEs: `Te esperamos el ${fmt(g, true)} en ${g.venue}, ${g.city}. — ${g.host_name}`,
          }).catch((e) => console.error('reminder', e.message));
          await db.Booking.update(b.id, { [flag]: true });
          sent++;
        }
      }
    }
    return Response.json({ sent });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}