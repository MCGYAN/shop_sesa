'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: string;
  total: number;
  items: {
    id: string;
    name: string;
    image: string;
    quantity: number;
    price: number;
  }[];
}

export default function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;

        const { data, error } = await supabase
          .from('orders')
          .select(`
                    *,
                    order_items (*)
                `)
          .eq('user_id', session.user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (data) {
          const formattedOrders = data.map((order: any) => ({
            id: order.id,
            orderNumber: order.order_number,
            date: order.created_at,
            status: order.status,
            total: order.total,
            items: order.order_items.map((item: any) => ({
              id: item.id,
              name: item.product_name,
              image: item.metadata?.image || 'https://via.placeholder.com/150',
              quantity: item.quantity,
              price: item.unit_price
            }))
          }));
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-700';
      case 'shipped':
        return 'bg-brand-latte/50 text-brand-burgundy';
      case 'processing':
        return 'bg-yellow-100 text-yellow-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default: // pending
        return 'bg-brand-latte/40 text-gray-700';
    }
  };

  const handleReorder = (order: Order) => {
    // Implement reorder logic (add items back to cart)
    console.log('Reordering:', order);
    alert('Reorder feature coming soon!');
  };

  const handleDownloadInvoice = (orderId: string) => {
    console.log('Downloading invoice for order:', orderId);
    alert('Invoice download coming soon!');
  };

  if (loading) {
    return (
      <div className="py-8 text-center">
        <i className="ri-loader-4-line animate-spin text-3xl text-brand-burgundy"></i>
        <p className="mt-2 text-brand-plum/50">Loading orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="py-12 text-center bg-white rounded-lg border border-brand-burgundy/15">
        <div className="w-16 h-16 bg-brand-latte/40 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="ri-shopping-bag-line text-3xl text-brand-plum/35"></i>
        </div>
        <h3 className="font-serif text-lg italic text-brand-plum mb-1">No orders yet</h3>
        <p className="text-brand-plum/50 mb-6">Start shopping to see your orders here.</p>
        <Link href="/shop" className="boutique-btn-primary">
          Go to Shop
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif text-2xl italic text-brand-burgundy">Order History</h2>
        <div className="text-sm text-brand-plum/60">
          Total Orders: <span className="font-bold text-brand-plum">{orders.length}</span>
        </div>
      </div>

      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="bg-white border-2 border-brand-burgundy/15 rounded-lg overflow-hidden">
            <div className="bg-gray-50 border-b border-brand-burgundy/15 px-6 py-4">
              <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-4 sm:gap-6 w-full sm:w-auto">
                  <div className="w-full sm:w-auto">
                    <p className="text-xs text-brand-plum/60 mb-1">Order Number</p>
                    <p className="font-bold text-brand-plum">{order.orderNumber}</p>
                  </div>
                  <div className="w-full sm:w-auto">
                    <p className="text-xs text-brand-plum/60 mb-1">Date</p>
                    <p className="font-semibold text-brand-plum">
                      {new Date(order.date).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  <div className="w-full sm:w-auto">
                    <p className="text-xs text-brand-plum/60 mb-1">Total</p>
                    <p className="font-bold text-brand-burgundy">GH₵{order.total.toFixed(2)}</p>
                  </div>
                </div>
                <div className="w-full sm:w-auto">
                  <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${getStatusColor(order.status)}`}>
                    {order.status === 'shipped' ? 'Packaged' : order.status.replace('_', ' ').replace(/^\w/, (c: string) => c.toUpperCase())}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6">
              <div className="space-y-4 mb-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex space-x-4">
                    <div className="w-20 h-20 bg-brand-latte/40 rounded-lg overflow-hidden flex-shrink-0 border border-brand-burgundy/15">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-brand-plum mb-1">{item.name}</h4>
                      <p className="text-sm text-brand-plum/60">Quantity: {item.quantity}</p>
                      <p className="text-sm font-bold text-brand-plum mt-1">GH₵{item.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-4 border-t border-brand-burgundy/15">
                <Link
                  href={`/order-tracking?order=${order.orderNumber}`}
                  className="flex-1 sm:flex-none text-center boutique-btn-primary"
                >
                  <i className="ri-map-pin-line mr-2"></i>
                  Track Order
                </Link>
                <button
                  onClick={() => handleReorder(order)}
                  className="flex-1 sm:flex-none px-4 py-2 border-2 border-brand-burgundy/20 text-brand-plum font-medium hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  <i className="ri-refresh-line mr-2"></i>
                  Reorder
                </button>
                <button
                  onClick={() => handleDownloadInvoice(order.id)}
                  className="flex-1 sm:flex-none px-4 py-2 border-2 border-brand-burgundy/20 text-brand-plum font-medium hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  <i className="ri-download-line mr-2"></i>
                  Invoice
                </button>
                <Link
                  href="/contact"
                  className="flex-1 sm:flex-none text-center px-4 py-2 border-2 border-brand-burgundy/20 text-brand-plum font-medium hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  <i className="ri-customer-service-line mr-2"></i>
                  Get Help
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
