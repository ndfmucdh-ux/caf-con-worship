import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Creates or cancels the caller's RSVP after re-checking the gathering server-side.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
    const { gatheringId, going } = await req.json();
    if (!gatheringId) return Response.json({ error: 'gatheringId required' }, { status: 400 });
    const db = base44.asServiceRole.entities;
    const g = await db.Gathering.get(gatheringId).catch(() => null);
    if (!g || g.status !== 'published' || g.is_sample || g.price_cents > 0 || new Date(g.starts_at) <= new Date()) {
      return Response.json({ error: 'closed' }, { status: 409 });
    }
    const rows = await db.RSVP.filter({ gathering_id: g.id, created_by_id: user.id });
    const existing = (rows.items || rows)[0];
    const status = going ? 'going' : 'cancelled';
    if (existing) {
      await db.RSVP.update(existing.id, { status, attendee_name: user.full_name || 'Community member', host_id: g.created_by_id });
    } else if (going) {
      await db.RSVP.create({ gathering_id: g.id, host_id: g.created_by_id, attendee_name: user.full_name || 'Community member', status, created_by_id: user.id });
    }
    return Response.json({ status });
  } catch (error) {
    console.error('setRsvp', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}