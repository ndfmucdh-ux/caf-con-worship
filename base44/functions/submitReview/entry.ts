import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Creates a host review only for verified attendees of an ended gathering, once per person.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
    const { gatheringId, rating, comment = '' } = await req.json();
    const stars = Math.round(Number(rating));
    if (!gatheringId || !(stars >= 1 && stars <= 5)) return Response.json({ error: 'Invalid review' }, { status: 400 });
    const db = base44.asServiceRole.entities;
    const g = await db.Gathering.get(gatheringId).catch(() => null);
    if (!g || g.is_sample || new Date(g.ends_at) > new Date() || g.created_by_id === user.id) {
      return Response.json({ error: 'Not eligible' }, { status: 403 });
    }
    const [reviewed, rsvps, bookings] = await Promise.all([
      db.Review.count({ gathering_id: g.id, created_by_id: user.id }),
      db.RSVP.count({ gathering_id: g.id, created_by_id: user.id, status: 'going' }),
      db.Booking.count({ gathering_id: g.id, member_id: user.id, status: { $in: ['paid', 'checked_in'] } }),
    ]);
    if (reviewed > 0) return Response.json({ error: 'Already reviewed' }, { status: 409 });
    if (rsvps + bookings === 0) return Response.json({ error: 'Not eligible' }, { status: 403 });
    await db.Review.create({ gathering_id: g.id, host_id: g.created_by_id, rating: stars, comment: String(comment).trim().slice(0, 1000), reviewer_name: user.full_name || '', created_by_id: user.id });
    return Response.json({ ok: true });
  } catch (error) {
    console.error('submitReview', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}