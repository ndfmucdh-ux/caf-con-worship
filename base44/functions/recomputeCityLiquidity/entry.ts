import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

const DAY = 86400000;
const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { cityId, gatheringId } = await req.json().catch(() => ({}));
    const db = base44.asServiceRole.entities;
    let cities;
    if (gatheringId) {
      const g = await db.Gathering.get(gatheringId);
      cities = g ? (await db.City.filter({ nameEn: g.city }, { limit: 1 })).items : [];
    } else cities = cityId ? [await db.City.get(cityId)] : (await db.City.filter({}, { limit: 100 })).items;
    const now = Date.now();
    const results = [];
    for (const city of cities) {
      const page = await db.Gathering.filter({ city: city.nameEn, status: 'published', is_sample: { $ne: true }, starts_at: { $gte: new Date(now - 30 * DAY).toISOString() } }, { limit: 1000, fields: ['created_by_id', 'starts_at', 'category', 'capacity'] });
      const events = page.items;
      const activeHosts = new Set(events.map((e) => e.created_by_id)).size;
      const upcoming = events.filter((e) => { const t = new Date(e.starts_at).getTime(); return t > now && t < now + 14 * DAY; });
      const categories = new Set(upcoming.map((e) => e.category)).size;
      const started = events.filter((e) => new Date(e.starts_at).getTime() <= now && e.capacity >= 5);
      const fills = [];
      for (const e of started) {
        const going = await db.RSVP.count({ gathering_id: e.id, status: 'going' });
        fills.push(Math.min(1, going / e.capacity));
      }
      const medianFill30d = median(fills);
      const live = activeHosts >= 8 && upcoming.length >= 25 && categories >= 3 && medianFill30d >= 0.4;
      const status = city.overrideReason ? city.status : live ? (activeHosts >= 50 ? 'dense' : 'live') : 'dark';
      const data = { activeHosts, bookableNext14: upcoming.length, categories, medianFill30d, status, liquidityUpdatedAt: new Date().toISOString() };
      await db.City.update(city.id, data);
      results.push({ id: city.id, ...data });
    }
    return Response.json({ results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}