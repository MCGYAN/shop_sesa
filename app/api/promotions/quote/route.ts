import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import {
  calcCouponDiscountAmount,
  calcDealDiscounts,
  combineDiscounts,
  isCouponCurrentlyValid,
  type CartLineForPromo,
  type CouponRecord,
  type ProductDealRecord,
} from '@/lib/promotions';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    const lines: CartLineForPromo[] = Array.isArray(body.items)
      ? body.items.map((item: any) => ({
          productId: String(item.productId || item.id || ''),
          name: item.name || undefined,
          price: Number(item.price) || 0,
          quantity: Number(item.quantity) || 0,
        })).filter((l: CartLineForPromo) => l.productId && l.quantity > 0 && l.price >= 0)
      : [];

    const subtotal = Math.round(
      lines.reduce((sum, l) => sum + l.price * l.quantity, 0) * 100
    ) / 100;

    const now = Date.now();
    const { data: dealsRaw } = await supabaseAdmin
      .from('product_deals')
      .select('id, name, product_id, buy_quantity, discount_percent, start_date, end_date, products(name)')
      .eq('is_active', true);

    const activeDeals: ProductDealRecord[] = (dealsRaw || [])
      .filter((d: any) => {
        if (d.start_date && new Date(d.start_date).getTime() > now) return false;
        if (d.end_date && new Date(d.end_date).getTime() < now) return false;
        return true;
      })
      .map((d: any) => ({
        id: d.id,
        name: d.name,
        product_id: d.product_id,
        buy_quantity: Number(d.buy_quantity),
        discount_percent: Number(d.discount_percent),
        product_name: d.products?.name || null,
      }));

    const dealResult = calcDealDiscounts(activeDeals, lines);

    let coupon: CouponRecord | null = null;
    let couponDiscount = 0;
    let couponError: string | null = null;
    let freeShipping = false;

    if (code) {
      const { data: couponRow, error } = await supabaseAdmin
        .from('coupons')
        .select('*')
        .ilike('code', code)
        .maybeSingle();

      if (error) throw error;
      if (!couponRow) {
        couponError = 'Invalid coupon code';
      } else {
        const validityError = isCouponCurrentlyValid(couponRow as CouponRecord);
        if (validityError) {
          couponError = validityError;
        } else {
          const min = Number(couponRow.minimum_purchase) || 0;
          if (subtotal < min) {
            couponError = `Minimum purchase of GH₵${min.toFixed(2)} required`;
          } else {
            coupon = couponRow as CouponRecord;
            if (coupon.type === 'free_shipping') {
              freeShipping = true;
              couponDiscount = 0;
            } else {
              couponDiscount = calcCouponDiscountAmount(coupon, subtotal);
            }
          }
        }
      }
    }

    const discountTotal = combineDiscounts(couponDiscount, dealResult.total, subtotal);

    return NextResponse.json({
      ok: true,
      subtotal,
      coupon: coupon
        ? {
            id: coupon.id,
            code: coupon.code,
            type: coupon.type,
            value: Number(coupon.value),
            description: coupon.description,
            discountAmount: couponDiscount,
            freeShipping,
          }
        : null,
      couponError,
      deals: dealResult.applied,
      dealDiscount: dealResult.total,
      discountTotal,
      total: Math.max(0, Math.round((subtotal - discountTotal) * 100) / 100),
      // all active deals (for messaging which ones are close)
      availableDeals: activeDeals.map((d) => ({
        id: d.id,
        name: d.name,
        productId: d.product_id,
        productName: d.product_name,
        buyQuantity: d.buy_quantity,
        discountPercent: d.discount_percent,
      })),
      nowMs: now,
    });
  } catch (err: any) {
    console.error('[promotions/quote]', err);
    return NextResponse.json(
      { ok: false, error: err?.message || 'Could not calculate promotions' },
      { status: 500 }
    );
  }
}
