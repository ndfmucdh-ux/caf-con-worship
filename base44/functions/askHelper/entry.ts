import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

const GUIDE = `You are the friendly help assistant for Café con Worship, a community app for in-person coffee, conversation and worship gatherings.
Facts: Anyone signed in can host a gathering from "Host". Free gatherings use RSVPs; paid gatherings use secure Stripe checkout and may require signing a waiver before paying.
Guests get email reminders 24 hours and 2 hours before. Hosts manage guests, check people in and send messages (max 5 per day) from the gathering page. Earnings are on "My gatherings" > Earnings.
Members can follow hosts, browse by city, list or calendar, and report a concern from any gathering page. For refunds or account problems, tell them to use "Report a concern" or contact the host.
Crews: from "Crews" in the menu or Account, anyone signed in can start a crew or tap Join/Joined to join or leave one, to go to gatherings together.
Payouts: hosts see pending payout, amount paid out and payout history in "My gatherings" > Earnings; the team pays hosts and records each payout.
Membership: plans are Friend (free), Regular ($9/month) and Patron ($25/month); paid plans are coming soon.
Be warm, brief (under 120 words), never invent policies or prices.`;

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Please sign in to use the helper.' }, { status: 401 });
    const { messages, locale } = await req.json();
    if (!Array.isArray(messages) || !messages.length) return Response.json({ error: 'No question' }, { status: 400 });
    const convo = messages.slice(-8).map((m) => `${m.role === 'user' ? 'Member' : 'Assistant'}: ${String(m.content).slice(0, 800)}`).join('\n');
    const reply = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `${GUIDE}\nReply in ${locale === 'es' ? 'Spanish' : 'English'}.\n\n${convo}\nAssistant:`,
    });
    return Response.json({ reply });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}