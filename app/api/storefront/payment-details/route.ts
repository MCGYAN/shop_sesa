import { NextResponse } from 'next/server';
import { getPaymentDetails } from '@/lib/payment-details';

/** Public: customers need MoMo/bank details to pay. */
export async function GET() {
  const details = await getPaymentDetails();
  return NextResponse.json({
    momo_network: details.momo_network,
    momo_number: details.momo_number,
    momo_number_display: details.momo_number_display,
    momo_account_name: details.momo_account_name,
    bank_name: details.bank_name || null,
    bank_account_number: details.bank_account_number || null,
    bank_account_name: details.bank_account_name || null,
  });
}
