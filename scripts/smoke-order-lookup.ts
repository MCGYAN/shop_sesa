import { readFileSync } from 'fs';
import { resolve } from 'path';

function loadEnvLocal() {
  const raw = readFileSync(resolve(process.cwd(), '.env.local'), 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const i = trimmed.indexOf('=');
    if (i < 0) continue;
    const key = trimmed.slice(0, i).trim();
    const value = trimmed.slice(i + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

async function main() {
  loadEnvLocal();
  const { lookupOrderSecure } = await import('../lib/order-lookup');

  const orderId = process.argv[2] || '8669c0cd-e695-498f-99ab-a2bc3056278e';
  const payKey = process.argv[3] || '1e356848-8462-4c0c-9e06-c4dd44f71c15';

  const good = await lookupOrderSecure({ orderId, payKey, includeItems: true });
  console.log(
    'good',
    JSON.stringify(
      {
        ok: good.ok,
        status: good.ok ? 200 : good.status,
        error: good.ok ? null : good.error,
        order_number: good.ok ? good.order.order_number : null,
        total: good.ok ? good.order.total : null,
        items: good.ok ? (good.order.order_items as unknown[])?.length : null,
      },
      null,
      2
    )
  );

  const badKey = await lookupOrderSecure({ orderId, payKey: 'wrong-key' });
  console.log('bad_key', badKey.ok ? 'UNEXPECTED_OK' : `${badKey.status} ${badKey.error}`);

  const byEmail = await lookupOrderSecure({
    orderNumber: String(good.ok ? good.order.order_number : ''),
    email: 'admin@sesa.store',
    includeItems: true,
  });
  console.log(
    'email_auth',
    byEmail.ok ? `ok ${byEmail.order.order_number}` : `${byEmail.status} ${byEmail.error}`
  );

  if (!good.ok || badKey.ok || !byEmail.ok) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
