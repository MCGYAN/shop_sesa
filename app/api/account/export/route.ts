import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { checkRateLimit, getClientIdentifier, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * Authenticated data export for the signed-in customer.
 */
export async function GET(request: Request) {
  try {
    const clientId = getClientIdentifier(request);
    const rate = checkRateLimit(`account-export:${clientId}`, RATE_LIMITS.notification);
    if (!rate.success) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const auth = await verifyAuth(request);
    if (!auth.authenticated || !auth.user) {
      return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
    }

    const userId = auth.user.id as string;
    const email = (auth.user.email || '').toLowerCase();

    const [profileRes, addressesRes, ordersRes, waitlistRes, reviewsRes, customerRes] =
      await Promise.all([
        supabaseAdmin.from('profiles').select('id, email, role, created_at, updated_at').eq('id', userId).maybeSingle(),
        supabaseAdmin.from('addresses').select('*').eq('user_id', userId),
        email
          ? supabaseAdmin
              .from('orders')
              .select(
                'id, order_number, status, payment_status, total, subtotal, shipping_total, discount_total, currency, email, phone, shipping_address, billing_address, created_at, order_items(id, product_name, variant_name, quantity, unit_price)'
              )
              .or(`user_id.eq.${userId},email.eq.${email}`)
              .order('created_at', { ascending: false })
              .limit(100)
          : supabaseAdmin
              .from('orders')
              .select(
                'id, order_number, status, payment_status, total, subtotal, shipping_total, discount_total, currency, email, phone, shipping_address, billing_address, created_at, order_items(id, product_name, variant_name, quantity, unit_price)'
              )
              .eq('user_id', userId)
              .order('created_at', { ascending: false })
              .limit(100),
        email
          ? supabaseAdmin
              .from('waitlist_signups')
              .select('id, product_id, name, email, phone, status, created_at')
              .ilike('email', email)
          : Promise.resolve({ data: [], error: null }),
        supabaseAdmin
          .from('reviews')
          .select('id, product_id, rating, title, content, status, created_at')
          .eq('user_id', userId),
        email
          ? supabaseAdmin
              .from('customers')
              .select('id, email, phone, full_name, first_name, last_name, created_at')
              .ilike('email', email)
              .maybeSingle()
          : Promise.resolve({ data: null, error: null }),
      ]);

    const payload = {
      exportedAt: new Date().toISOString(),
      account: {
        id: userId,
        email: auth.user.email || null,
        phone: auth.user.phone || auth.user.user_metadata?.phone || null,
        firstName: auth.user.user_metadata?.first_name || null,
        lastName: auth.user.user_metadata?.last_name || null,
        newsletter: Boolean(auth.user.user_metadata?.newsletter),
        createdAt: auth.user.created_at || null,
      },
      profile: profileRes.data || null,
      customerRecord: customerRes.data || null,
      addresses: addressesRes.data || [],
      orders: ordersRes.data || [],
      waitlist: waitlistRes.data || [],
      reviews: reviewsRes.data || [],
      notes: [
        'Order records may be retained for accounting and dispute resolution even after account deletion.',
        'Browser-only data such as cart and wishlist stored in localStorage is not included.',
      ],
    };

    return NextResponse.json(payload, {
      headers: {
        'Content-Disposition': `attachment; filename="sesa-data-export-${Date.now()}.json"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    console.error('[account/export]', err?.message || err);
    return NextResponse.json({ error: 'Could not export your data.' }, { status: 500 });
  }
}
