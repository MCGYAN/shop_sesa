import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAuthToken, verifyAuth } from '@/lib/auth';
import { checkRateLimit, getClientIdentifier, RATE_LIMITS } from '@/lib/rate-limit';
import { MOMO_PAYMENT_WINDOW_MINUTES } from '@/lib/site-brand';
import { getPaymentDetails } from '@/lib/payment-details';
import { sendPaymentLink, sendAdminNewOrderAlert } from '@/lib/notifications';

type CartLine = {
  id?: string;
  productId?: string;
  name?: string;
  variant?: string;
  price?: number;
  quantity?: number;
  image?: string;
  slug?: string;
};

function isValidUUID(str: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
}

/**
 * Create a MoMo checkout order with the service role.
 * Keeps guest checkout working after guest order SELECT was locked down.
 */
export async function POST(request: Request) {
  try {
    const clientId = getClientIdentifier(request);
    const rate = checkRateLimit(`order-create:${clientId}`, RATE_LIMITS.payment);
    if (!rate.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const shipping = body.shipping || {};
    const deliveryMethod = String(body.deliveryMethod || 'pickup').trim() || 'pickup';
    const outsideGhana = Boolean(body.outsideGhana);
    const couponCode = String(body.couponCode || '').trim();
    const cart: CartLine[] = Array.isArray(body.items) ? body.items : [];

    const firstName = String(shipping.firstName || '').trim();
    const lastName = String(shipping.lastName || '').trim();
    const email = String(shipping.email || '').trim().toLowerCase();
    const phone = String(shipping.phone || '').trim();
    const address = String(shipping.address || '').trim();
    const city = String(shipping.city || '').trim();
    const region = String(shipping.region || '').trim();
    const country = String(shipping.country || (outsideGhana ? '' : 'Ghana')).trim() || 'Ghana';

    if (!firstName || !lastName || !email || !phone) {
      return NextResponse.json(
        { error: 'Name, email, and phone are required.' },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Enter a valid email.' }, { status: 400 });
    }
    if (deliveryMethod !== 'pickup' && (!address || !city || !region)) {
      return NextResponse.json(
        { error: 'Delivery address, city, and region are required.' },
        { status: 400 }
      );
    }
    if (!cart.length) {
      return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
    }

    // Optional auth — if logged in, attach their user id
    let userId: string | null = null;
    const token = getAuthToken(request);
    if (token) {
      const auth = await verifyAuth(request);
      if (auth.authenticated && auth.user?.id) {
        userId = auth.user.id;
      }
    }

    // Resolve products and build line items from DB where possible
    const orderItems: Array<{
      product_id: string | null;
      product_name: string;
      variant_name: string | null;
      quantity: number;
      unit_price: number;
      total_price: number;
      metadata: Record<string, unknown>;
    }> = [];

    let subtotal = 0;
    let isPreorder = false;

    for (const item of cart) {
      const qty = Math.max(1, Math.min(99, Number(item.quantity) || 1));
      const rawId = String(item.productId || item.id || '').trim();
      const name = String(item.name || 'Item').trim().slice(0, 200);
      const variant = String(item.variant || '').trim().slice(0, 120) || null;
      let unitPrice = Number(item.price);

      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        return NextResponse.json({ error: `Invalid price for ${name}` }, { status: 400 });
      }

      let productId: string | null = null;
      let prodMeta: { availability?: string; preorder_shipping?: string } | null = null;

      if (rawId) {
        const productQuery = isValidUUID(rawId)
          ? supabaseAdmin.from('products').select('id, name, price, metadata').eq('id', rawId).maybeSingle()
          : supabaseAdmin
              .from('products')
              .select('id, name, price, metadata')
              .or(`slug.eq.${rawId},id.eq.${rawId}`)
              .maybeSingle();

        const { data: product } = await productQuery;
        if (product?.id) {
          productId = product.id;
          prodMeta =
            (product.metadata as { availability?: string; preorder_shipping?: string } | null) ||
            null;

          // Prefer variant price when the cart line names a size/color variant
          let catalogPrice: number | null =
            typeof product.price === 'number' && Number.isFinite(product.price)
              ? product.price
              : null;

          if (variant) {
            const { data: variantRow } = await supabaseAdmin
              .from('product_variants')
              .select('price')
              .eq('product_id', product.id)
              .eq('name', variant)
              .maybeSingle();
            if (
              variantRow &&
              typeof variantRow.price === 'number' &&
              Number.isFinite(variantRow.price)
            ) {
              catalogPrice = variantRow.price;
            }
          }

          if (catalogPrice != null) unitPrice = catalogPrice;
        }
      }

      if (prodMeta?.availability === 'preorder') isPreorder = true;

      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      orderItems.push({
        product_id: productId,
        product_name: name,
        variant_name: variant,
        quantity: qty,
        unit_price: unitPrice,
        total_price: lineTotal,
        metadata: {
          image: item.image || null,
          slug: item.slug || null,
          preorder_shipping: prodMeta?.preorder_shipping || null,
        },
      });
    }

    // Server-side promo quote
    let discountTotal = 0;
    let couponMeta: Record<string, unknown> = {};
    let dealsMeta: unknown[] = [];
    try {
      const origin = new URL(request.url).origin;
      const quoteRes = await fetch(`${origin}/api/promotions/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponCode,
          items: orderItems.map((item) => ({
            productId: item.product_id,
            name: item.product_name,
            price: item.unit_price,
            quantity: item.quantity,
          })),
        }),
      });
      const quoteData = await quoteRes.json();
      if (quoteData?.ok) {
        discountTotal = Number(quoteData.discountTotal) || 0;
        if (quoteData.coupon) {
          couponMeta = {
            coupon_id: quoteData.coupon.id,
            coupon_code: quoteData.coupon.code,
            coupon_type: quoteData.coupon.type,
            coupon_value: quoteData.coupon.value,
            coupon_discount: quoteData.coupon.discountAmount,
          };
        }
        dealsMeta = quoteData.deals || [];
      }
    } catch (err) {
      console.warn('[orders/create] promo quote failed', err);
    }

    const shippingCost = deliveryMethod === 'pickup' ? 0 : Number(body.shippingCost) || 0;
    const tax = 0;
    const total = Math.max(0, subtotal - discountTotal + shippingCost + tax);

    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const trackingId = Array.from(
      { length: 6 },
      () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]
    ).join('');
    const trackingNumber = `SLI-${trackingId}`;
    const payToken = crypto.randomUUID();
    const paymentDueAt = new Date(
      Date.now() + MOMO_PAYMENT_WINDOW_MINUTES * 60 * 1000
    ).toISOString();

    let paymentSnap: Record<string, string | null> = {};
    try {
      const pay = await getPaymentDetails();
      paymentSnap = {
        momo_network: pay.momo_network || null,
        momo_number: pay.momo_number || null,
        momo_number_display: pay.momo_number_display || null,
        momo_account_name: pay.momo_account_name || null,
        bank_name: pay.bank_name || null,
        bank_account_number: pay.bank_account_number || null,
        bank_account_name: pay.bank_account_name || null,
      };
    } catch {
      /* pay page has defaults */
    }

    const shippingAddress = {
      firstName,
      lastName,
      email,
      phone,
      address,
      city,
      region,
      country: outsideGhana ? country : 'Ghana',
      outside_ghana: outsideGhana,
    };

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        order_number: orderNumber,
        user_id: userId,
        email,
        phone,
        status: 'awaiting_payment',
        payment_status: 'pending',
        currency: 'GHS',
        subtotal,
        tax_total: tax,
        shipping_total: shippingCost,
        discount_total: discountTotal,
        total,
        shipping_method: deliveryMethod,
        payment_method: 'momo',
        payment_provider: 'manual_momo',
        shipping_address: shippingAddress,
        billing_address: shippingAddress,
        metadata: {
          guest_checkout: !userId,
          first_name: firstName,
          last_name: lastName,
          tracking_number: trackingNumber,
          pay_token: payToken,
          payment_due_at: paymentDueAt,
          payment_deadline: paymentDueAt,
          outside_ghana: outsideGhana,
          country: outsideGhana ? country : 'Ghana',
          ...couponMeta,
          applied_deals: dealsMeta,
          ...paymentSnap,
          ...(isPreorder ? { is_preorder: true } : {}),
        },
      })
      .select('*')
      .single();

    if (orderError || !order) {
      console.error('[orders/create] order insert failed:', orderError?.message);
      return NextResponse.json(
        { error: orderError?.message || 'Could not create order.' },
        { status: 500 }
      );
    }

    const { error: itemsError } = await supabaseAdmin.from('order_items').insert(
      orderItems.map((row) => ({ ...row, order_id: order.id }))
    );
    if (itemsError) {
      console.error('[orders/create] items insert failed:', itemsError.message);
      // Best-effort cleanup
      await supabaseAdmin.from('orders').delete().eq('id', order.id);
      return NextResponse.json({ error: 'Could not save order items.' }, { status: 500 });
    }

    const fullName = `${firstName} ${lastName}`.trim();
    try {
      await supabaseAdmin.rpc('upsert_customer_from_order', {
        p_email: email,
        p_phone: phone,
        p_full_name: fullName,
        p_first_name: firstName,
        p_last_name: lastName,
        p_user_id: userId,
        p_address: shippingAddress,
      });
    } catch (err) {
      console.warn('[orders/create] customer upsert failed', err);
    }

    // Phase 1 emails: customer pay instructions + admin new order
    try {
      await sendPaymentLink(order);
      await sendAdminNewOrderAlert(order);
    } catch (err) {
      console.warn('[orders/create] notification failed', err);
    }

    return NextResponse.json({
      ok: true,
      id: order.id,
      order_number: order.order_number,
      pay_token: payToken,
      pay_path: `/pay/${order.id}?key=${encodeURIComponent(payToken)}`,
      total,
    });
  } catch (err: any) {
    console.error('[orders/create]', err?.message || err);
    return NextResponse.json({ error: 'Could not place order.' }, { status: 500 });
  }
}
