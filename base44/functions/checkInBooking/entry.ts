import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { bookingId, undo } = await req.json();
    const db = base44.asServiceRole.entities;
    const b = await db.Booking.get(bookingId);
    if (!b) return Response.json({ error: 'Not found' }, { status: 404 });
    if (b.host_id !== user.id && user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    if (!['paid', 'checked_in'].includes(b.status)) return Response.json({ error: 'Booking is not paid' }, { status: 400 });
    const updated = await db.Booking.update(b.id, { status: undo ? 'paid' : 'checked_in' });
    return Response.json({ id: updated.id, status: updated.status });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}