export type CouponRecord = {
  id: string;
  code: string;
  description?: string | null;
  type: 'percentage' | 'fixed_amount' | 'free_shipping';
  value: number;
  minimum_purchase?: number | null;
  maximum_discount?: number | null;
  usage_limit?: number | null;
  usage_count?: number | null;
  start_date?: string | null;
  end_date?: string | null;
  is_active?: boolean | null;
};

export type ProductDealRecord = {
  id: string;
  name: string;
  product_id: string;
  buy_quantity: number;
  discount_percent: number;
  product_name?: string | null;
};

export type CartLineForPromo = {
  productId: string;
  name?: string;
  price: number;
  quantity: number;
};

export type AppliedDeal = {
  dealId: string;
  name: string;
  productId: string;
  productName: string;
  buyQuantity: number;
  discountPercent: number;
  discountAmount: number;
};

export function isCouponCurrentlyValid(coupon: CouponRecord, now = new Date()): string | null {
  if (!coupon.is_active) return 'This code is not active';
  if (coupon.start_date && new Date(coupon.start_date) > now) return 'This code is not active yet';
  if (coupon.end_date && new Date(coupon.end_date) < now) return 'This code has expired';
  if (
    coupon.usage_limit != null &&
    coupon.usage_count != null &&
    coupon.usage_count >= coupon.usage_limit
  ) {
    return 'This code has reached its usage limit';
  }
  return null;
}

export function calcCouponDiscountAmount(coupon: CouponRecord, subtotal: number): number {
  const min = Number(coupon.minimum_purchase) || 0;
  if (subtotal < min) return 0;

  let amount = 0;
  if (coupon.type === 'percentage') {
    amount = subtotal * (Number(coupon.value) / 100);
    const max = coupon.maximum_discount != null ? Number(coupon.maximum_discount) : null;
    if (max != null && !Number.isNaN(max)) amount = Math.min(amount, max);
  } else if (coupon.type === 'fixed_amount') {
    amount = Number(coupon.value) || 0;
  } else {
    // free_shipping handled separately as shipping=0; no cart $ discount
    amount = 0;
  }

  amount = Math.max(0, Math.min(amount, subtotal));
  return Math.round(amount * 100) / 100;
}

export function calcDealDiscounts(
  deals: ProductDealRecord[],
  lines: CartLineForPromo[]
): { total: number; applied: AppliedDeal[] } {
  const qtyByProduct = new Map<string, { qty: number; lineTotal: number; name: string }>();

  for (const line of lines) {
    const existing = qtyByProduct.get(line.productId) || {
      qty: 0,
      lineTotal: 0,
      name: line.name || 'Product',
    };
    existing.qty += line.quantity;
    existing.lineTotal += line.price * line.quantity;
    if (line.name) existing.name = line.name;
    qtyByProduct.set(line.productId, existing);
  }

  const applied: AppliedDeal[] = [];
  let total = 0;

  for (const deal of deals) {
    const row = qtyByProduct.get(deal.product_id);
    if (!row) continue;
    if (row.qty < Number(deal.buy_quantity)) continue;

    const discountAmount =
      Math.round(row.lineTotal * (Number(deal.discount_percent) / 100) * 100) / 100;
    if (discountAmount <= 0) continue;

    applied.push({
      dealId: deal.id,
      name: deal.name,
      productId: deal.product_id,
      productName: deal.product_name || row.name,
      buyQuantity: Number(deal.buy_quantity),
      discountPercent: Number(deal.discount_percent),
      discountAmount,
    });
    total += discountAmount;
  }

  return { total: Math.round(total * 100) / 100, applied };
}

export function combineDiscounts(couponAmount: number, dealAmount: number, subtotal: number) {
  const combined = Math.max(0, Math.min(subtotal, couponAmount + dealAmount));
  return Math.round(combined * 100) / 100;
}
