// All money in cents. Computed strictly server-side from PlatformSettings.
// Fixed ordering: member service fee waiver is applied BEFORE computing processing fee recovery.
export function consumerFee(subtotal) {
  const d = subtotal / 100;
  let fee;
  if (d < 40) fee = 49 + subtotal * 0.069;
  else if (d < 100) fee = 99 + subtotal * 0.059;
  else if (d < 250) fee = 99 + subtotal * 0.039;
  else fee = 99 + subtotal * 0.019;
  return Math.round(Math.min(fee, subtotal * 0.12));
}

export function computeFees(subtotal, settings, opts = {}) {
  const waiveConsumer = !!opts.waiveConsumerFee;
  const consumerFeeCents = !waiveConsumer && subtotal > 0 && settings.consumer_fee_enabled ? consumerFee(subtotal) : 0;
  const total = subtotal + consumerFeeCents;
  const processingFeeCents = subtotal > 0 && settings.processing_to_host ? Math.round(total * 0.029 + 30) : 0;
  const discoveryFeeCents = Math.round(subtotal * (Number(settings.commission_pct) || 0) / 100);
  const hostNetCents = Math.max(0, subtotal - processingFeeCents - discoveryFeeCents);
  return {
    subtotalCents: subtotal,
    consumerFeeCents,
    processingFeeCents,
    discoveryFeeCents,
    hostNetCents,
    totalCents: total,
  };
}
