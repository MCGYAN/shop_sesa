import { supabaseAdmin } from '@/lib/supabase-admin';

export type OrderLookupAuth =
  | { payKey: string; email?: string }
  | { email: string; payKey?: string };

export type OrderLookupResult =
  | { ok: true; order: Record<string, unknown> }
  | { ok: false; status: 400 | 403 | 404 | 500; error: string };

/**
 * Secure guest/customer order fetch.
 * Uses broad `*` select so column renames cannot break payment/tracking pages,
 * then optionally loads line items in a separate resilient query.
 */
export async function lookupOrderSecure(params: {
  orderId?: string;
  orderNumber?: string;
  payKey?: string;
  email?: string;
  includeItems?: boolean;
}): Promise<OrderLookupResult> {
  const orderId = String(params.orderId || '').trim();
  const orderNumber = String(params.orderNumber || '').trim();
  const payKey = String(params.payKey || '').trim();
  const email = String(params.email || '').trim().toLowerCase();

  if (!orderId && !orderNumber) {
    return { ok: false, status: 400, error: 'Order id or order number is required.' };
  }

  if (!payKey && !email) {
    return {
      ok: false,
      status: 400,
      error: 'Provide your payment link key or the email used on the order.',
    };
  }

  try {
    let query = supabaseAdmin.from('orders').select('*');
    if (orderId && orderNumber) {
      query = query.or(`id.eq.${orderId},order_number.eq.${orderNumber}`);
    } else if (orderId) {
      // Pay links use UUID id; also accept order_number pasted in the same slot
      query = query.or(`id.eq.${orderId},order_number.eq.${orderId}`);
    } else {
      query = query.eq('order_number', orderNumber);
    }

    const { data: order, error } = await query.maybeSingle();

    if (error) {
      console.error('[order-lookup] orders query failed:', error.message, error.code, error.details);
      return { ok: false, status: 500, error: 'Could not look up this order right now. Please try again.' };
    }

    if (!order || typeof order !== 'object') {
      return { ok: false, status: 404, error: 'Order not found.' };
    }

    const row = order as Record<string, unknown>;
    const rawMeta =
      row.metadata && typeof row.metadata === 'object' && !Array.isArray(row.metadata)
        ? ({ ...(row.metadata as Record<string, unknown>) } as Record<string, unknown>)
        : {};

    const token = typeof rawMeta.pay_token === 'string' ? rawMeta.pay_token : undefined;
    const orderEmail = String(row.email || '').toLowerCase();

    let authorised = false;
    if (payKey && token && payKey === token) authorised = true;
    if (email && orderEmail && email === orderEmail) authorised = true;

    if (!authorised) {
      return { ok: false, status: 403, error: 'Could not verify this order.' };
    }

    // Hide pay_token unless the caller already proved they have it
    const metadata = { ...rawMeta };
    if (!payKey) {
      delete metadata.pay_token;
    }

    const result: Record<string, unknown> = {
      ...row,
      metadata,
      // Compatibility aliases used by older UI code
      shipping_cost: row.shipping_total ?? 0,
      discount: row.discount_total ?? 0,
    };

    if (params.includeItems && row.id) {
      result.order_items = await loadOrderItems(String(row.id));
    }

    return { ok: true, order: result };
  } catch (err: any) {
    console.error('[order-lookup] unexpected:', err?.message || err);
    return { ok: false, status: 500, error: 'Could not look up this order right now. Please try again.' };
  }
}

async function loadOrderItems(orderId: string): Promise<unknown[]> {
  // Prefer richer payload, but never fail the whole order page if embeds break
  const rich = await supabaseAdmin
    .from('order_items')
    .select('id, product_name, variant_name, quantity, unit_price, metadata, products (product_images (url))')
    .eq('order_id', orderId);

  if (!rich.error && Array.isArray(rich.data)) {
    return rich.data;
  }

  if (rich.error) {
    console.warn('[order-lookup] rich items failed, falling back:', rich.error.message);
  }

  const basic = await supabaseAdmin
    .from('order_items')
    .select('id, product_name, variant_name, quantity, unit_price, metadata')
    .eq('order_id', orderId);

  if (basic.error) {
    console.warn('[order-lookup] basic items failed:', basic.error.message);
    return [];
  }

  return basic.data || [];
}
