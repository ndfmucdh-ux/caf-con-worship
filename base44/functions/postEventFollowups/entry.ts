import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { notifyBooking } from '../../shared/notify.ts';

const APP = 'https://cafe-worship-connect.base44.app';
const H = 3600000;

// mode "no_show": we-missed-you note + this city's crews. mode "feedback": thank-you + rate your host.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { mode = 'feedback' } = await req.json().catch(() => ({}));
    const db = base44.asServiceRole.entities;
    const now = Date.now();
    const statuses = mode === 'no_show' ? ['no_show'] : ['paid', 'checked_in'];
    const { items: gs } = await db.Gathering.filter({ status: 'published', is_sample: { $ne: true }, ends_at: { $gte: new Date(now - 48 * H).toISOString(), $lte: new Date(now - 1 * H).toISOString() } }, { limit: 200 });
    let sent = 0;
    for (const g of gs) {
      const { items } = await db.Booking.filter({ gathering_id: g.id, status: { $in: statuses }, followup_sent: { $ne: true }, unsubscribed: { $ne: true } }, { limit: 500 });
      if (!items.length) continue;
      const link = `${APP}/gatherings/${g.id}`;
      let crewLine = { en: '', es: '' };
      if (mode === 'no_show') {
        const { items: crews } = await db.Crew.filter({ city: g.city }, { limit: 3, fields: ['name'] });
        if (crews.length) {
          const names = crews.map((c) => c.name).join(', ');
          crewLine = { en: `\n\nCrews in ${g.city} go to gatherings together: ${names}. ${APP}/crews`, es: `\n\nLos grupos de ${g.city} van juntos a los encuentros: ${names}. ${APP}/crews` };
        }
      }
      for (const b of items) {
        const msg = mode === 'no_show'
          ? { subjectEn: `We missed you at ${g.title}`, subjectEs: `Te extrañamos en ${g.title}`,
              bodyEn: `Hi ${b.guest_name}, we saved you a seat at ${g.title} and missed you. There's always another table. Find your next gathering: ${APP}/home${crewLine.en}`,
              bodyEs: `Hola ${b.guest_name}, te guardamos un lugar en ${g.title} y te extrañamos. Siempre hay otra mesa. Encuentra tu próximo encuentro: ${APP}/home${crewLine.es}`, skipSms: true }
          : { subjectEn: `How was ${g.title}?`, subjectEs: `¿Qué tal ${g.title}?`,
              bodyEn: `Hi ${b.guest_name}, thank you for gathering with us. Would you take a moment to rate ${g.host_name}? ${link}`,
              bodyEs: `Hola ${b.guest_name}, gracias por reunirte con nosotros. ¿Nos regalas un momento para calificar a ${g.host_name}? ${link}`, skipSms: true };
        await notifyBooking(base44, b, msg).catch((e) => console.error('followup', e.message));
        await db.Booking.update(b.id, { followup_sent: true });
        sent++;
      }
    }
    return Response.json({ mode, sent });
  } catch (error) {
    console.error('postEventFollowups', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}