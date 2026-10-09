import { secrets } from 'base44:runtime';

const APP = 'https://cafe-worship-connect.base44.app';

// Sends a bilingual message to one booking in its locale. Email always; SMS when Twilio is configured.
export async function notifyBooking(base44, booking, msg) {
  const es = booking.locale === 'es';
  const unsub = `${APP}/unsubscribe?token=${booking.unsub_token || ''}`;
  const body = (es ? msg.bodyEs : msg.bodyEn) + (es ? `\n\nPara dejar de recibir mensajes: ${unsub}` : `\n\nTo stop these messages: ${unsub}`) + '\n\nCafé con Worship';
  await base44.asServiceRole.integrations.Core.SendEmail({ to: booking.guest_email, subject: es ? msg.subjectEs : msg.subjectEn, body });
  const sid = secrets.get('TWILIO_ACCOUNT_SID');
  const token = secrets.get('TWILIO_AUTH_TOKEN');
  const from = secrets.get('TWILIO_FROM_NUMBER');
  if (!sid || !token || !from || !booking.guest_phone || msg.skipSms) return 'email';
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + btoa(`${sid}:${token}`), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ To: booking.guest_phone, From: from, Body: (es ? msg.bodyEs : msg.bodyEn) + (es ? ' Responde STOP para salir.' : ' Reply STOP to opt out.') }),
    signal: AbortSignal.timeout(10000),
  });
  if (!r.ok) console.error('sms failed', await r.text());
  return r.ok ? 'sms+email' : 'email';
}

export function smsConfigured() {
  return !!(secrets.get('TWILIO_ACCOUNT_SID') && secrets.get('TWILIO_AUTH_TOKEN') && secrets.get('TWILIO_FROM_NUMBER'));
}

// True between 9pm and 8am in the given timezone.
export function inQuietHours(tz) {
  const h = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hour12: false, timeZone: tz || 'America/New_York' }).format(new Date()));
  return h >= 21 || h < 8;
}