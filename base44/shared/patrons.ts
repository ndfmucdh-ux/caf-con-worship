// Returns a Set of lowercase emails (from the given list) that belong to active Patron members.
export async function patronEmails(db, emails) {
  const list = [...new Set(emails.map((e) => (e || '').toLowerCase()).filter(Boolean))];
  if (!list.length) return new Set();
  const users = await db.User.filter({ email: { $in: list } });
  const byId = Object.fromEntries((users.items || users).map((u) => [u.id, u.email.toLowerCase()]));
  const ids = Object.keys(byId);
  if (!ids.length) return new Set();
  const { items } = await db.Membership.filter({ user_id: { $in: ids }, plan: 'patron', status: 'active' }, { limit: 1000 });
  return new Set(items.map((m) => byId[m.user_id]));
}