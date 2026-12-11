import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { checkRateLimit, getClientIdentifier, RATE_LIMITS } from '@/lib/rate-limit';

/**
 * Authenticated account deletion.
 * Removes auth identity and personal account data. Order history may be
 * retained in anonymised/business form for tax and fulfilment records.
 */
export async function POST(request: Request) {
  try {
    const clientId = getClientIdentifier(request);
    const rate = checkRateLimit(`account-delete:${clientId}`, {
      maxRequests: 5,
      windowSeconds: 3600,
    });
    if (!rate.success) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const auth = await verifyAuth(request);
    if (!auth.authenticated || !auth.user) {
      return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    if (String(body?.confirm || '') !== 'DELETE') {
      return NextResponse.json({ error: 'Type DELETE to confirm account deletion.' }, { status: 400 });
    }

    const userId = auth.user.id as string;
    const email = (auth.user.email || '').toLowerCase();

    // Block staff/admin self-delete through the customer path
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (profile?.role === 'admin' || profile?.role === 'staff') {
      return NextResponse.json(
        { error: 'Staff accounts cannot be deleted here. Contact the store owner.' },
        { status: 403 }
      );
    }

    // Unlink orders (keep for accounting) and strip live account linkage
    await supabaseAdmin.from('orders').update({ user_id: null }).eq('user_id', userId);

    if (email) {
      await supabaseAdmin.from('customers').update({ user_id: null }).ilike('email', email);
      await supabaseAdmin.from('waitlist_signups').delete().ilike('email', email);
    }

    await Promise.all([
      supabaseAdmin.from('addresses').delete().eq('user_id', userId),
      supabaseAdmin.from('wishlist_items').delete().eq('user_id', userId),
      supabaseAdmin.from('cart_items').delete().eq('user_id', userId),
      supabaseAdmin.from('reviews').delete().eq('user_id', userId),
      supabaseAdmin.from('profiles').delete().eq('id', userId),
    ]);

    const { error: deleteAuthError } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (deleteAuthError) {
      console.error('[account/delete] auth delete failed:', deleteAuthError.message);
      return NextResponse.json(
        { error: 'Account data was cleared, but sign-in removal failed. Contact support.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message:
        'Your account has been deleted. Order records needed for accounting may be kept without your login.',
    });
  } catch (err: any) {
    console.error('[account/delete]', err?.message || err);
    return NextResponse.json({ error: 'Could not delete your account.' }, { status: 500 });
  }
}
