import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { patronEmails } from '../../shared/patrons.ts';

const APP = 'https://cafe-worship-connect.base44.app';

// tier "patron" emails Patron members first; tier "rest" emails everyone else still waiting.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { cityId, tier = 'rest' } = await req.json();
    if (!cityId) return Response.json({ error: 'cityId required' }, { status: 400 });
    const db = base44.asServiceRole.entities;
    const city = await db.City.get(cityId);
    if (!city || city.status === 'dark') return Response.json({ sent: 0, skipped: 'city not open' });
    const { items } = await db.CityWaitlist.filter({ cityId, notified: { $ne: true } }, { limit: 1000 });
    const patrons = await patronEmails(db, items.map((w) => w.email));
    const targets = items.filter((w) => (tier === 'patron') === patrons.has(w.email.toLowerCase()));
    let sent = 0;
    for (const w of targets) {
      const es = w.locale === 'es';
      const name = es ? city.nameEs : city.nameEn;
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: w.email,
        subject: es ? `${name} ya está abierta en Café con Worship` : `${name} is now open on Café con Worship`,
        body: es ? `¡Buenas noticias! Ya hay encuentros cada semana en ${name}. Encuentra tu lugar: ${APP}/cities/${city.slug}${w.wantsToHost ? `\n\n¿Listo para organizar? ${APP}/host` : ''}\n\nCafé con Worship`
          : `Good news! There are gatherings every week in ${name} now. Find your seat: ${APP}/cities/${city.slug}${w.wantsToHost ? `\n\nReady to host? ${APP}/host` : ''}\n\nCafé con Worship`,
      }).catch((e) => console.error('waitlist email', e.message));
      await db.CityWaitlist.update(w.id, { notified: true });
      sent++;
    }
    return Response.json({ tier, sent });
  } catch (error) {
    console.error('notifyCityWaitlist', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}