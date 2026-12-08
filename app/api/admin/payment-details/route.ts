import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { formatMomoDisplay, type PaymentDetails } from '@/lib/admin-permissions';
import { getPaymentDetails } from '@/lib/payment-details';

async function assertPaymentsAccess(request: Request) {
  const auth = await verifyAuth(request, { requireAdminAccess: true });
  if (!auth.authenticated || !auth.user) {
    return { error: NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 }) };
  }
  if (auth.role !== 'admin' && !auth.permissions?.includes('payments')) {
    return { error: NextResponse.json({ error: 'Payment details access required' }, { status: 403 }) };
  }
  return { auth };
}

export async function GET(request: Request) {
  const gate = await assertPaymentsAccess(request);
  if (gate.error) return gate.error;
  const details = await getPaymentDetails();
  return NextResponse.json(details);
}

export async function PUT(request: Request) {
  const gate = await assertPaymentsAccess(request);
  if (gate.error) return gate.error;

  try {
    const body = await request.json();
    const number = String(body.momo_number || '')
      .replace(/\D/g, '')
      .trim();
    const accountName = String(body.momo_account_name || '').trim();

    if (!number || number.length < 9) {
      return NextResponse.json({ error: 'Enter a valid MoMo number.' }, { status: 400 });
    }
    if (!accountName) {
      return NextResponse.json({ error: 'Enter the exact name on the MoMo wallet.' }, { status: 400 });
    }

    const value: PaymentDetails = {
      momo_network: String(body.momo_network || 'MTN').trim() || 'MTN',
      momo_number: number,
      momo_number_display: formatMomoDisplay(number),
      momo_account_name: accountName,
      bank_name: String(body.bank_name || '').trim(),
      bank_account_number: String(body.bank_account_number || '').trim(),
      bank_account_name: String(body.bank_account_name || '').trim(),
      notes: String(body.notes || '').trim().slice(0, 500),
    };

    const { error } = await supabaseAdmin.from('store_settings').upsert(
      {
        key: 'payment_details',
        value,
        description: 'MoMo and bank details shown to customers at payment',
        updated_at: new Date().toISOString(),
        updated_by: gate.auth!.user.id,
      },
      { onConflict: 'key' }
    );

    if (error) {
      console.error('[payment-details]', error);
      return NextResponse.json({ error: 'Could not save payment details.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, details: value });
  } catch (err: any) {
    console.error('[payment-details]', err);
    return NextResponse.json({ error: err.message || 'Unexpected error' }, { status: 500 });
  }
}
