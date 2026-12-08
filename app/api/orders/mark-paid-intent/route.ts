import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { checkRateLimit, getClientIdentifier, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * Guest/customer tells us "I've paid" via manual MoMo transfer.
 * This does NOT mark the order as paid - it only records the customer's
 * claim so staff can verify against the MTN MoMo statement and confirm
 * the order from the admin panel (which calls the real mark-paid flow).
 */
export async function POST(request: Request) {
    try {
        const clientId = getClientIdentifier(request);
        const rateLimitResult = checkRateLimit(`mark-paid-intent:${clientId}`, RATE_LIMITS.notification);
        if (!rateLimitResult.success) {
            return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
        }

        const body = await request.json();
        const { orderId, payKey, payerName } = body || {};

        if (!orderId) {
            return NextResponse.json({ error: 'Missing orderId' }, { status: 400 });
        }

        const { data: order, error: fetchError } = await supabaseAdmin
            .from('orders')
            .select('id, order_number, payment_status, status, metadata')
            .or(`id.eq.${orderId},order_number.eq.${orderId}`)
            .single();

        if (fetchError || !order) {
            return NextResponse.json({ error: 'Order not found' }, { status: 404 });
        }

        if (order.payment_status === 'paid') {
            return NextResponse.json({ ok: true, message: 'Order already paid' });
        }

        // If the order has a pay_token, require it to match (prevents randoms
        // marking someone else's order as "paid" just by guessing the order id)
        const existingToken = order.metadata?.pay_token;
        if (existingToken && payKey && existingToken !== payKey) {
            return NextResponse.json({ error: 'Invalid payment key' }, { status: 403 });
        }
        if (existingToken && !payKey) {
            return NextResponse.json({ error: 'Missing payment key' }, { status: 403 });
        }

        const safePayerName = typeof payerName === 'string' ? payerName.trim().slice(0, 120) : undefined;

        const updatedMetadata = {
            ...(order.metadata || {}),
            momo_marked_paid_at: new Date().toISOString(),
            ...(safePayerName ? { momo_payer_name: safePayerName } : {}),
        };

        const { error: updateError } = await supabaseAdmin
            .from('orders')
            .update({
                status: 'awaiting_payment',
                metadata: updatedMetadata,
            })
            .eq('id', order.id);

        if (updateError) {
            console.error('[mark-paid-intent] Update failed:', updateError.message);
            return NextResponse.json({ error: 'Failed to record payment notice' }, { status: 500 });
        }

        return NextResponse.json({ ok: true });
    } catch (error: any) {
        console.error('[mark-paid-intent] Error:', error.message);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
