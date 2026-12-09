interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  variant?: string;
}

interface OrderSummaryProps {
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  discount?: number;
  discountLabel?: string;
}

export default function OrderSummary({
  items,
  subtotal,
  shipping,
  tax,
  total,
  discount = 0,
  discountLabel = 'Discounts',
}: OrderSummaryProps) {
  return (
    <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-6 sticky top-4">
      <h2 className="font-serif italic text-xl text-brand-burgundy mb-6">Order Summary</h2>

      <div className="space-y-4 mb-6">
        {items.map((item) => (
          <div key={`${item.id}-${item.variant || 'novar'}`} className="flex space-x-4">
            <div className="relative w-20 h-20 bg-brand-latte/40 rounded-sm overflow-hidden flex-shrink-0">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute -top-2 -right-2 w-6 h-6 flex items-center justify-center bg-brand-burgundy text-brand-cream text-xs font-semibold rounded-full">
                {item.quantity}
              </div>
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-brand-plum text-sm line-clamp-2">{item.name}</h3>
              {item.variant && <p className="text-xs text-brand-plum/50 mt-0.5">{item.variant}</p>}
              <p className="text-brand-burgundy font-semibold mt-1">GH₵ {item.price.toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-brand-burgundy/15 pt-4 space-y-3">
        <div className="flex justify-between text-brand-plum/70">
          <span>Subtotal</span>
          <span className="font-medium text-brand-plum">GH₵ {subtotal.toFixed(2)}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-brand-burgundy">
            <span>{discountLabel}</span>
            <span className="font-medium">−GH₵ {discount.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between text-brand-plum/70">
          <span>Shipping</span>
          <span className="font-medium text-brand-plum">
            {shipping === 0 ? 'FREE' : `GH₵ ${shipping.toFixed(2)}`}
          </span>
        </div>

      </div>

      <div className="border-t border-brand-burgundy/15 mt-4 pt-4">
        <div className="flex justify-between items-center">
          <span className="text-lg font-serif italic text-brand-burgundy">Total</span>
          <span className="text-2xl font-serif italic text-brand-burgundy">GH₵ {total.toFixed(2)}</span>
        </div>
      </div>

      <div className="mt-6 p-4 bg-brand-latte/30 border border-brand-burgundy/15 rounded-sm">
        <div className="flex items-center space-x-2 text-brand-burgundy">
          <i className="ri-shield-check-line text-xl"></i>
          <p className="text-sm font-medium">Secure Checkout</p>
        </div>
      </div>
    </div>
  );
}
