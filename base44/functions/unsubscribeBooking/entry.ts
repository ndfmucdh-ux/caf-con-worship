import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const { token } = await req.json();
    if (!token || typeof token !== 'string' || token.length < 30) return Response.json({ error: 'Invalid link' }, { status: 400 });
    const db = base44.asServiceRole.entities;
    const { items } = await db.Booking.filter({ unsub_token: token }, { limit: 1 });
    if (!items[0]) return Response.json({ error: 'Invalid link' }, { status: 404 });
    await db.Booking.updateMany({ guest_email: items[0].guest_email, unsubscribed: { $ne: true } }, { $set: { unsubscribed: true } });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}