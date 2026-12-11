import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { checkRateLimit, getClientIdentifier, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * Server-side order lookup for guests.
 * Requires either the payment key (pay_token) or the order email.
 */
export async function POST(request: Request) {
  try {
    const clientId = getClientIdentifier(request);
    const rate = checkRateLimit(`order-lookup:${clientId}`, RATE_LIMITS.payment);
    if (!rate.success) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const body = await request.json().catch(() => ({}));
    const orderId = String(body.orderId || '').trim();
    const orderNumber = String(body.orderNumber || '').trim();
    const payKey = String(body.key || body.payKey || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const includeItems = Boolean(body.includeItems);

    if (!orderId && !orderNumber) {
      return NextResponse.json({ error: 'Order id or order number is required.' }, { status: 400 });
    }

    if (!payKey && !email) {
      return NextResponse.json(
        { error: 'Provide your payment link key or the email used on the order.' },
        { status: 400 }
      );
    }

    const select = includeItems
      ? `id, order_number, status, payment_status, total, subtotal, shipping_total, discount_total, currency, email, phone, shipping_address, billing_address, metadata, created_at, payment_provider, user_id,
         order_items (id, product_name, variant_name, quantity, unit_price, metadata, products (product_images (url)))`
      : `id, order_number, status, payment_status, total, subtotal, shipping_total, discount_total, currency, email, phone, shipping_address, billing_address, metadata, created_at, payment_provider, user_id`;

    let query = supabaseAdmin.from('orders').select(select);
    if (orderId && orderNumber) {
      query = query.or(`id.eq.${orderId},order_number.eq.${orderNumber}`);
    } else if (orderId) {
      query = query.or(`id.eq.${orderId},order_number.eq.${orderId}`);
    } else {
      query = query.eq('order_number', orderNumber);
    }

    const { data: order, error } = await query.maybeSingle();
    if (error) {
      console.error('[orders/lookup] query error:', error.message);
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }
    if (!order || typeof order !== 'object') {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    const row = order as Record<string, unknown>;
    const rawMeta =
      row.metadata && typeof row.metadata === 'object' && !Array.isArray(row.metadata)
        ? (row.metadata as Record<string, unknown>)
        : {};
    const token = typeof rawMeta.pay_token === 'string' ? rawMeta.pay_token : undefined;
    const orderEmail = String(row.email || '').toLowerCase();

    let authorised = false;
    if (payKey && token && payKey === token) authorised = true;
    if (email && orderEmail && email === orderEmail) authorised = true;

    if (!authorised) {
      return NextResponse.json({ error: 'Could not verify this order.' }, { status: 403 });
    }

    // Never return pay_token back to the client in tracking mode without the key
    const metadata = { ...rawMeta };
    if (!payKey) {
      delete metadata.pay_token;
    }

    return NextResponse.json({
      ...row,
      metadata,
    });
  } catch (err: any) {
    console.error('[orders/lookup]', err?.message || err);
    return NextResponse.json({ error: 'Could not look up this order.' }, { status: 500 });
  }
}
