import { supabaseAdmin } from '@/lib/supabase-admin';
import {
  DEFAULT_PAYMENT_DETAILS,
  formatMomoDisplay,
  type PaymentDetails,
} from '@/lib/admin-permissions';

export async function getPaymentDetails(): Promise<PaymentDetails> {
  try {
    const { data, error } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'payment_details')
      .maybeSingle();

    if (error || !data?.value) {
      return { ...DEFAULT_PAYMENT_DETAILS };
    }

    const v = data.value as Partial<PaymentDetails>;
    const number = (v.momo_number || DEFAULT_PAYMENT_DETAILS.momo_number).replace(/\D/g, '') ||
      DEFAULT_PAYMENT_DETAILS.momo_number;

    return {
      momo_network: v.momo_network || DEFAULT_PAYMENT_DETAILS.momo_network,
      momo_number: number,
      momo_number_display:
        v.momo_number_display || formatMomoDisplay(number) || DEFAULT_PAYMENT_DETAILS.momo_number_display,
      momo_account_name:
        (v.momo_account_name || DEFAULT_PAYMENT_DETAILS.momo_account_name).trim() ||
        DEFAULT_PAYMENT_DETAILS.momo_account_name,
      bank_name: v.bank_name || '',
      bank_account_number: v.bank_account_number || '',
      bank_account_name: v.bank_account_name || '',
      notes: v.notes || '',
    };
  } catch {
    return { ...DEFAULT_PAYMENT_DETAILS };
  }
}

/** Fields to stamp onto order.metadata at checkout. */
export function paymentSnapshotForOrder(details: PaymentDetails) {
  return {
    momo_network: details.momo_network,
    momo_number: details.momo_number,
    momo_number_display: details.momo_number_display,
    momo_account_name: details.momo_account_name,
    bank_name: details.bank_name || null,
    bank_account_number: details.bank_account_number || null,
    bank_account_name: details.bank_account_name || null,
  };
}
