'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/context/CartContext';

interface OrderItem {
  id: string;
  productId: string | null;
  name: string;
  image: string;
  quantity: number;
  price: number;
  slug: string | null;
  variant?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  email: string;
  date: string;
  status: string;
  paymentStatus: string;
  metadata: Record<string, unknown>;
  total: number;
  items: OrderItem[];
}

function statusLabel(order: Order): string {
  if (order.status === 'awaiting_payment') return 'Awaiting MoMo';
  if (order.status === 'shipped') return 'Packaged';
  return order.status.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

function statusStyles(order: Order): string {
  if (order.status === 'awaiting_payment') {
    return 'border-brand-burgundy/40 text-brand-burgundy bg-brand-latte/30';
  }
  switch (order.status) {
    case 'delivered':
      return 'border-green-200 text-green-800 bg-green-50/80';
    case 'shipped':
      return 'border-brand-burgundy/25 text-brand-burgundy bg-white';
    case 'processing':
      return 'border-brand-gold/35 text-brand-mocha bg-brand-latte/20';
    case 'cancelled':
      return 'border-red-200 text-red-700 bg-red-50/80';
    default:
      return 'border-brand-burgundy/15 text-brand-plum bg-white';
  }
}

function needsPayment(order: Order): boolean {
  const token = order.metadata?.pay_token as string | undefined;
  if (!token || order.paymentStatus === 'paid') return false;
  return order.status === 'awaiting_payment' || order.paymentStatus === 'pending';
}

type LiveProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  moq: number | null;
  metadata: { availability?: string; preorder_shipping?: string } | null;
  product_images?: { url: string; position: number }[] | null;
};

export default function OrderHistory() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [reorderingId, setReorderingId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) return;

        const { data, error } = await supabase
          .from('orders')
          .select(
            `
                    *,
                    order_items (*)
                `
          )
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (data) {
          const formattedOrders = data.map(
            (order: {
              id: string;
              order_number: string;
              email?: string | null;
              created_at: string;
              status: string;
              payment_status: string;
              metadata?: Record<string, unknown>;
              total: number;
              order_items: Array<{
                id: string;
                product_id: string | null;
                product_name: string;
                variant_name?: string | null;
                metadata?: { image?: string; slug?: string };
                quantity: number;
                unit_price: number;
              }>;
            }) => ({
              id: order.id,
              orderNumber: order.order_number,
              email: order.email || session.user.email || '',
              date: order.created_at,
              status: order.status,
              paymentStatus: order.payment_status,
              metadata: order.metadata || {},
              total: order.total,
              items: order.order_items.map((item) => ({
                id: item.id,
                productId: item.product_id,
                name: item.product_name,
                image: item.metadata?.image || 'https://via.placeholder.com/150',
                quantity: item.quantity,
                price: item.unit_price,
                slug: item.metadata?.slug || null,
                variant: item.variant_name || undefined,
              })),
            })
          );
          setOrders(formattedOrders);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  const resolveProduct = async (item: OrderItem): Promise<LiveProduct | null> => {
    if (item.productId) {
      const { data } = await supabase
        .from('products')
        .select('id, name, slug, price, quantity, moq, metadata, product_images(url, position)')
        .eq('id', item.productId)
        .maybeSingle();
      if (data) return data as LiveProduct;
    }

    if (item.slug) {
      const { data } = await supabase
        .from('products')
        .select('id, name, slug, price, quantity, moq, metadata, product_images(url, position)')
        .eq('slug', item.slug)
        .maybeSingle();
      if (data) return data as LiveProduct;
    }

    return null;
  };

  const isPurchasable = (product: LiveProduct) => {
    const availability = product.metadata?.availability || 'instock';
    if (availability === 'waitlist') return false;
    if (availability === 'preorder') return true;
    return (product.quantity || 0) > 0;
  };

  const handleReorder = async (order: Order) => {
    if (!order.items.length) {
      alert('This order has no items to reorder.');
      return;
    }

    setReorderingId(order.id);

    try {
      // Single item → product page (customer sets quantity / sees stock)
      if (order.items.length === 1) {
        const item = order.items[0];
        const product = await resolveProduct(item);

        if (!product) {
          alert('This product is no longer available.');
          return;
        }

        if (!isPurchasable(product)) {
          alert(
            product.metadata?.availability === 'waitlist'
              ? 'This piece is on the waitlist only right now.'
              : 'This piece is currently out of stock.'
          );
          return;
        }

        router.push(`/product/${product.slug}`);
        return;
      }

      // Multiple items → add what’s in stock to cart, then go to cart
      let added = 0;
      let skipped = 0;

      for (const item of order.items) {
        const product = await resolveProduct(item);
        if (!product || !isPurchasable(product)) {
          skipped += 1;
          continue;
        }

        const availability = product.metadata?.availability || 'instock';
        const stock = availability === 'preorder' ? 99 : product.quantity || 0;
        const moq = product.moq || 1;
        const qty = Math.max(moq, Math.min(item.quantity, stock));
        const image =
          product.product_images?.sort((a, b) => a.position - b.position)?.[0]?.url ||
          item.image;

        addToCart({
          id: product.id,
          name: product.name,
          price: product.price,
          image,
          quantity: qty,
          variant: item.variant,
          slug: product.slug,
          maxStock: stock,
          moq,
        });
        added += 1;
      }

      if (added === 0) {
        alert(
          skipped > 0
            ? 'None of these pieces are available to reorder right now.'
            : 'Could not reorder these items.'
        );
        return;
      }

      if (skipped > 0) {
        alert(
          `${added} item${added === 1 ? '' : 's'} added to your cart. ${skipped} unavailable and skipped.`
        );
      }

      router.push('/cart');
    } catch (err) {
      console.error('Reorder error:', err);
      alert('Something went wrong while reordering. Please try again.');
    } finally {
      setReorderingId(null);
    }
  };

  if (loading) {
    return (
      <div className="py-8 text-center">
        <i className="ri-loader-4-line animate-spin text-3xl text-brand-burgundy"></i>
        <p className="mt-2 text-brand-plum/50 text-sm">Loading orders…</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="py-12 text-center bg-white/60 border border-brand-burgundy/15 rounded-sm">
        <div className="w-14 h-14 bg-brand-latte/40 border border-brand-burgundy/10 flex items-center justify-center mx-auto mb-4">
          <i className="ri-shopping-bag-line text-2xl text-brand-plum/35"></i>
        </div>
        <h3 className="font-serif text-lg italic text-brand-burgundy mb-1">No orders yet</h3>
        <p className="text-brand-plum/50 mb-6 text-sm">Start shopping to see your orders here.</p>
        <Link href="/shop" className="boutique-btn-primary">
          Go to Shop
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-brand-plum/55 mb-6">
        {orders.length} order{orders.length === 1 ? '' : 's'}
      </p>

      <div className="space-y-5">
        {orders.map((order) => {
          const payToken = order.metadata?.pay_token as string | undefined;
          const payHref = payToken
            ? `/pay/${order.id}?key=${encodeURIComponent(payToken)}`
            : null;
          const isReordering = reorderingId === order.id;

          return (
            <article
              key={order.id}
              className="bg-white/70 border border-brand-burgundy/15 rounded-sm overflow-hidden"
            >
              <header className="border-b border-brand-burgundy/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex flex-wrap gap-x-8 gap-y-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.15em] text-brand-plum/50 mb-0.5">
                      Order
                    </p>
                    <p className="font-medium text-brand-plum">{order.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.15em] text-brand-plum/50 mb-0.5">
                      Date
                    </p>
                    <p className="text-sm text-brand-plum">
                      {new Date(order.date).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.15em] text-brand-plum/50 mb-0.5">
                      Total
                    </p>
                    <p className="font-serif italic text-brand-burgundy">
                      GH₵{order.total.toFixed(2)}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center px-3 py-1 text-xs font-medium border rounded-sm whitespace-nowrap ${statusStyles(order)}`}
                >
                  {statusLabel(order)}
                </span>
              </header>

              <div className="p-5">
                <div className="space-y-4 mb-5">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <div className="w-16 h-16 bg-brand-latte/30 overflow-hidden flex-shrink-0 border border-brand-burgundy/10">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif text-brand-plum mb-0.5">{item.name}</h4>
                        <p className="text-xs text-brand-plum/55">Qty {item.quantity}</p>
                        <p className="text-sm text-brand-plum mt-1">GH₵{item.price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row flex-wrap gap-2 pt-4 border-t border-brand-burgundy/10">
                  {needsPayment(order) && payHref && (
                    <Link
                      href={payHref}
                      className="boutique-btn-primary flex-1 sm:flex-none text-center"
                    >
                      Complete payment
                    </Link>
                  )}
                  <Link
                    href={`/order-tracking?order=${encodeURIComponent(order.orderNumber)}${
                      order.email ? `&email=${encodeURIComponent(order.email)}` : ''
                    }`}
                    className="flex-1 sm:flex-none text-center boutique-btn-secondary"
                  >
                    Track order
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleReorder(order)}
                    disabled={!!reorderingId}
                    className="flex-1 sm:flex-none boutique-btn-ghost border border-brand-burgundy/15 text-sm disabled:opacity-50"
                  >
                    {isReordering ? 'Reordering…' : 'Reorder'}
                  </button>
                  <Link
                    href="/contact"
                    className="flex-1 sm:flex-none text-center boutique-btn-ghost border border-brand-burgundy/15 text-sm"
                  >
                    Get help
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
