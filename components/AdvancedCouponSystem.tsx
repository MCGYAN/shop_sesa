'use client';

import { useEffect, useState } from 'react';

type AppliedCoupon = {
  id: string;
  code: string;
  type: string;
  value: number;
  discountAmount: number;
  freeShipping?: boolean;
  description?: string | null;
};

type AppliedDeal = {
  dealId: string;
  name: string;
  productName: string;
  buyQuantity: number;
  discountPercent: number;
  discountAmount: number;
};

type AvailableDeal = {
  id: string;
  name: string;
  productId: string;
  productName?: string | null;
  buyQuantity: number;
  discountPercent: number;
};

export type PromoQuote = {
  coupon: AppliedCoupon | null;
  couponError: string | null;
  deals: AppliedDeal[];
  dealDiscount: number;
  discountTotal: number;
  availableDeals: AvailableDeal[];
};

interface AdvancedCouponSystemProps {
  items: { id: string; name: string; price: number; quantity: number }[];
  subtotal: number;
  couponCode: string | null;
  onApplyCode: (code: string) => void;
  onRemoveCode: () => void;
  onQuote?: (quote: PromoQuote | null) => void;
}

export default function AdvancedCouponSystem({
  items,
  subtotal,
  couponCode,
  onApplyCode,
  onRemoveCode,
  onQuote,
}: AdvancedCouponSystemProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [quote, setQuote] = useState<PromoQuote | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadQuote() {
      if (items.length === 0) {
        setQuote(null);
        onQuote?.(null);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch('/api/promotions/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: couponCode || '',
            items: items.map((i) => ({
              productId: i.id,
              name: i.name,
              price: i.price,
              quantity: i.quantity,
            })),
          }),
        });
        const data = await res.json();
        if (cancelled) return;

        if (!data.ok) {
          setError(data.error || 'Could not check promotions');
          setQuote(null);
          onQuote?.(null);
          return;
        }

        const next: PromoQuote = {
          coupon: data.coupon,
          couponError: data.couponError,
          deals: data.deals || [],
          dealDiscount: data.dealDiscount || 0,
          discountTotal: data.discountTotal || 0,
          availableDeals: data.availableDeals || [],
        };
        setQuote(next);
        onQuote?.(next);
        setError(data.couponError && couponCode ? data.couponError : '');
        if (data.couponError && couponCode) {
          // Keep code visible so they can fix/remove, but discount won't apply
        }
      } catch {
        if (!cancelled) {
          setError('Could not check promotions');
          setQuote(null);
          onQuote?.(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadQuote();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onQuote identity shouldn't retrigger
  }, [items, couponCode, subtotal]);

  const handleApply = () => {
    const code = input.trim();
    if (!code) {
      setError('Enter a coupon code');
      return;
    }
    onApplyCode(code);
    setInput('');
  };

  const almostDeals = (quote?.availableDeals || []).filter((deal) => {
    const qty = items
      .filter((i) => i.id === deal.productId)
      .reduce((sum, i) => sum + i.quantity, 0);
    return qty > 0 && qty < deal.buyQuantity;
  });

  return (
    <div className="space-y-4">
      {!couponCode ? (
        <div>
          <label className="block text-sm font-medium text-brand-plum mb-2">Have a code?</label>
          <div className="flex space-x-2">
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value.toUpperCase());
                setError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleApply()}
              placeholder="Enter coupon code"
              className="boutique-input flex-1 uppercase tracking-wide"
            />
            <button
              type="button"
              onClick={handleApply}
              disabled={loading}
              className="boutique-btn-secondary whitespace-nowrap disabled:opacity-50"
            >
              Apply
            </button>
          </div>
          {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
        </div>
      ) : (
        <div className="border border-brand-burgundy/15 bg-brand-latte/30 px-4 py-3 rounded-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-brand-gold mb-1">
                {quote?.coupon ? 'Code applied' : 'Code'}
              </p>
              <p className="font-mono font-semibold text-brand-burgundy">{couponCode}</p>
              {quote?.coupon ? (
                <p className="text-sm text-brand-plum/60 mt-1">
                  {quote.coupon.freeShipping
                    ? 'Free shipping'
                    : `−GH₵${quote.coupon.discountAmount.toFixed(2)}`}
                </p>
              ) : (
                error && <p className="text-sm text-red-600 mt-1">{error}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onRemoveCode}
              className="text-sm text-brand-burgundy/60 hover:text-brand-burgundy underline"
            >
              Remove
            </button>
          </div>
        </div>
      )}

      {quote && quote.deals.length > 0 && (
        <div className="border border-brand-gold/25 bg-brand-latte/20 px-4 py-3 rounded-sm space-y-2">
          <p className="text-[10px] uppercase tracking-[0.18em] text-brand-gold">Buy-more savings</p>
          {quote.deals.map((deal) => (
            <div key={deal.dealId} className="flex justify-between gap-3 text-sm">
              <span className="text-brand-plum/70">
                {deal.name || `Buy ${deal.buyQuantity}+ of ${deal.productName}`}
              </span>
              <span className="font-medium text-brand-burgundy">−GH₵{deal.discountAmount.toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}

      {almostDeals.length > 0 && (
        <div className="text-xs text-brand-plum/55 space-y-1">
          {almostDeals.map((deal) => {
            const qty = items
              .filter((i) => i.id === deal.productId)
              .reduce((sum, i) => sum + i.quantity, 0);
            const need = deal.buyQuantity - qty;
            return (
              <p key={deal.id}>
                Add {need} more {deal.productName || 'item'}
                {need > 1 ? 's' : ''} for {deal.discountPercent}% off that piece.
              </p>
            );
          })}
        </div>
      )}

      {loading && <p className="text-xs text-brand-plum/45">Checking promotions…</p>}
    </div>
  );
}
