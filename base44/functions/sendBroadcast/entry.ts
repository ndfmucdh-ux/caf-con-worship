import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { notifyBooking, inQuietHours, smsConfigured } from '../../shared/notify.ts';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { gatheringId, body } = await req.json();
    const text = (body || '').trim().slice(0, 1000);
    if (!text) return Response.json({ error: 'Message is empty' }, { status: 400 });
    const db = base44.asServiceRole.entities;
    const g = await db.Gathering.get(gatheringId);
    if (!g || (g.created_by_id !== user.id && user.role !== 'admin')) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const since = new Date(Date.now() - 86400000).toISOString();
    if (await db.Broadcast.count({ gathering_id: g.id, created_date: { $gte: since } }) >= 5) return Response.json({ error: 'rate_limited' }, { status: 429 });
    const { items } = await db.Booking.filter({ gathering_id: g.id, status: { $in: ['paid', 'checked_in'] }, unsubscribed: { $ne: true } }, { limit: 500 });
    const quiet = inQuietHours(g.timezone);
    let sent = 0;
    for (let i = 0; i < items.length; i += 6) {
      const res = await Promise.allSettled(items.slice(i, i + 6).map((b) => notifyBooking(base44, b, { subjectEn: `Message from ${g.host_name}: ${g.title}`, subjectEs: `Mensaje de ${g.host_name}: ${g.title}`, bodyEn: text, bodyEs: text, skipSms: quiet })));
      sent += res.filter((r) => r.status === 'fulfilled').length;
    }
    await db.Broadcast.create({ gathering_id: g.id, host_id: g.created_by_id, body: text, sent_count: sent });
    return Response.json({ sent, smsConfigured: smsConfigured(), quietHours: quiet });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}