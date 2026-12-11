import { NextResponse } from 'next/server';
import { checkRateLimit, getClientIdentifier, RATE_LIMITS } from '@/lib/rate-limit';
import { lookupOrderSecure } from '@/lib/order-lookup';

/**
 * Server-side order lookup for guests.
 * Requires either the payment key (pay_token) or the order email.
 */
export async function POST(request: Request) {
  try {
    const clientId = getClientIdentifier(request);
    const rate = checkRateLimit(`order-lookup:${clientId}`, RATE_LIMITS.payment);
    if (!rate.success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const result = await lookupOrderSecure({
      orderId: body.orderId,
      orderNumber: body.orderNumber,
      payKey: body.key || body.payKey,
      email: body.email,
      includeItems: Boolean(body.includeItems),
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json(result.order);
  } catch (err: any) {
    console.error('[orders/lookup]', err?.message || err);
    return NextResponse.json(
      { error: 'Could not look up this order right now. Please try again.' },
      { status: 500 }
    );
  }
}
