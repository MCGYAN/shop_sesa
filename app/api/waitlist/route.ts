import { NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const productId = String(body.productId || '').trim();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const phone = String(body.phone || '').trim() || null;

    if (!productId || !name || !email) {
      return NextResponse.json({ error: 'Name, email, and product are required.' }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Enter a valid email.' }, { status: 400 });
    }

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Store not configured.' }, { status: 503 });
    }

    const { data: product } = await supabase
      .from('products')
      .select('id, name, status')
      .eq('id', productId)
      .maybeSingle();

    if (!product) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    // Unique index is expression-based (product_id, lower(email)) — no PostgREST upsert target.
    const { data: existing } = await supabase
      .from('waitlist_signups')
      .select('id')
      .eq('product_id', productId)
      .ilike('email', email)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ success: true, alreadyJoined: true });
    }

    const { error } = await supabase.from('waitlist_signups').insert({
      product_id: productId,
      name,
      email,
      phone,
      status: 'waiting',
    });

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ success: true, alreadyJoined: true });
      }
      console.error('[waitlist]', error);
      return NextResponse.json({ error: 'Could not join waitlist.' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[waitlist]', err);
    return NextResponse.json({ error: 'Unexpected error.' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Store not configured.' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');

  let query = supabase
    .from('waitlist_signups')
    .select(
      'id, product_id, name, email, phone, status, notified_at, created_at, products(id, name, slug)'
    )
    .order('created_at', { ascending: false });

  if (productId) {
    query = query.eq('product_id', productId);
  }

  const { data, error } = await query.limit(500);
  if (error) {
    console.error('[waitlist get]', error);
    return NextResponse.json({ error: 'Failed to load waitlist.' }, { status: 500 });
  }

  return NextResponse.json(data || []);
}
