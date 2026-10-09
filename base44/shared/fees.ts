// All money in cents. Only computed server-side.
export function consumerFee(subtotal) {
  const d = subtotal / 100;
  let fee;
  if (d < 40) fee = 49 + subtotal * 0.069;
  else if (d < 100) fee = 99 + subtotal * 0.059;
  else if (d < 250) fee = 99 + subtotal * 0.039;
  else fee = 99 + subtotal * 0.019;
  return Math.round(Math.min(fee, subtotal * 0.12));
}

export function computeFees(subtotal, source, isFirstWithHost) {
  const consumerFeeCents = subtotal > 0 ? consumerFee(subtotal) : 0;
  const total = subtotal + consumerFeeCents;
  const processingFeeCents = subtotal > 0 ? Math.round(total * 0.029 + 30) : 0;
  const discoveryFeeCents = source === 'platform' && isFirstWithHost ? Math.round(subtotal * 0.15) : 0;
  const hostNetCents = subtotal - processingFeeCents - discoveryFeeCents;
  return { subtotalCents: subtotal, consumerFeeCents, processingFeeCents, discoveryFeeCents, hostNetCents, totalCents: total };
}