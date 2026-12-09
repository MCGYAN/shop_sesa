'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useParams } from 'next/navigation';
import Link from 'next/link';

function isUsableEmail(email?: string | null) {
  if (!email) return false;
  const lower = email.toLowerCase();
  if (lower.endsWith('@pos.local') || lower.endsWith('@store.local')) return false;
  if (lower === 'pos-walkin@store.local') return false;
  return true;
}

export default function CustomerDetailsPage() {
  const params = useParams();
  const customerId = params.id as string;

  const [customer, setCustomer] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCustomerData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: row, error: customerError } = await supabase
        .from('customers')
        .select('*')
        .eq('id', customerId)
        .maybeSingle();

      if (customerError) throw customerError;
      if (!row) {
        setCustomer(null);
        return;
      }

      setCustomer(row);

      const orderQueries: PromiseLike<{ data: any[] | null }>[] = [];
      if (row.email) {
        orderQueries.push(
          supabase
            .from('orders')
            .select('id, order_number, created_at, status, payment_status, total, email')
            .eq('email', row.email)
            .order('created_at', { ascending: false })
        );
      }
      if (row.user_id) {
        orderQueries.push(
          supabase
            .from('orders')
            .select('id, order_number, created_at, status, payment_status, total, email')
            .eq('user_id', row.user_id)
            .order('created_at', { ascending: false })
        );
      }

      const results = await Promise.all(orderQueries);
      const byId = new Map<string, any>();
      for (const res of results) {
        for (const order of res.data || []) {
          byId.set(order.id, order);
        }
      }
      const merged = Array.from(byId.values()).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setOrders(merged);
    } catch (err: any) {
      console.error('Error fetching customer:', err);
      setError(err?.message || 'Could not load customer');
      setCustomer(null);
    } finally {
      setLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    if (customerId) fetchCustomerData();
  }, [customerId, fetchCustomerData]);

  if (loading) {
    return <div className="p-8 text-center text-brand-burgundy/45">Loading customer details...</div>;
  }

  if (!customer) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-brand-burgundy/60">{error || 'Customer not found'}</p>
        <Link href="/admin/customers" className="text-brand-burgundy font-medium underline">
          Back to customers
        </Link>
      </div>
    );
  }

  const displayName =
    customer.full_name ||
    [customer.first_name, customer.last_name].filter(Boolean).join(' ') ||
    'No Name';
  const initial = (displayName !== 'No Name' ? displayName : customer.email || '?').charAt(0).toUpperCase();
  const paidOrders = orders.filter((o) => o.payment_status === 'paid' || o.status === 'delivered' || o.status === 'processing' || o.status === 'shipped');
  const totalSpent =
    Number(customer.total_spent) > 0
      ? Number(customer.total_spent)
      : paidOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const canEmail = isUsableEmail(customer.email);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center space-x-4 min-w-0">
          <Link
            href="/admin/customers"
            className="p-2 hover:bg-brand-burgundy/5 rounded-lg text-brand-burgundy/45 transition-colors shrink-0"
          >
            <i className="ri-arrow-left-line text-xl"></i>
          </Link>
          <div className="w-16 h-16 bg-brand-burgundy/10 rounded-full flex items-center justify-center text-brand-burgundy text-2xl font-bold shrink-0">
            {initial}
          </div>
          <div className="min-w-0">
            <h1 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light truncate">
              {displayName}
            </h1>
            <p className="text-brand-burgundy/45 truncate">{customer.email}</p>
            {!customer.user_id && (
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-brand-burgundy/5 text-brand-burgundy/60">
                Guest
              </span>
            )}
          </div>
        </div>
        <div className="flex space-x-3 shrink-0">
          {canEmail ? (
            <a
              href={`mailto:${encodeURIComponent(customer.email)}`}
              className="px-4 py-2 border border-brand-burgundy/15 rounded-lg text-brand-burgundy/80 font-medium hover:bg-brand-burgundy/[0.03]"
            >
              <i className="ri-mail-send-line mr-2"></i>
              Send Email
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="px-4 py-2 border border-brand-burgundy/10 rounded-lg text-brand-burgundy/35 font-medium cursor-not-allowed"
              title="No real email on file"
            >
              <i className="ri-mail-send-line mr-2"></i>
              Send Email
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-brand-ivory p-6 rounded-xl shadow-sm border border-brand-burgundy/10">
          <p className="text-sm font-medium text-brand-burgundy/45 mb-1">Total Spent</p>
          <p className="text-2xl font-bold text-brand-burgundy">GH₵{totalSpent.toFixed(2)}</p>
        </div>
        <div className="bg-brand-ivory p-6 rounded-xl shadow-sm border border-brand-burgundy/10">
          <p className="text-sm font-medium text-brand-burgundy/45 mb-1">Total Orders</p>
          <p className="text-2xl font-bold text-brand-burgundy">
            {customer.total_orders || orders.length}
          </p>
        </div>
        <div className="bg-brand-ivory p-6 rounded-xl shadow-sm border border-brand-burgundy/10">
          <p className="text-sm font-medium text-brand-burgundy/45 mb-1">Last Order</p>
          <p className="text-xl font-bold text-brand-burgundy">
            {orders[0]
              ? new Date(orders[0].created_at).toLocaleDateString()
              : customer.last_order_at
                ? new Date(customer.last_order_at).toLocaleDateString()
                : 'Never'}
          </p>
        </div>
        <div className="bg-brand-ivory p-6 rounded-xl shadow-sm border border-brand-burgundy/10">
          <p className="text-sm font-medium text-brand-burgundy/45 mb-1">Phone</p>
          <p className="text-lg font-bold text-brand-burgundy">{customer.phone || 'N/A'}</p>
        </div>
      </div>

      {(customer.default_address || customer.notes) && (
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {customer.default_address && (
            <div className="bg-brand-ivory border border-brand-burgundy/10 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-brand-burgundy mb-2">Address on file</h2>
              <p className="text-sm text-brand-burgundy/70 whitespace-pre-line">
                {[
                  customer.default_address.address,
                  [customer.default_address.city, customer.default_address.region]
                    .filter(Boolean)
                    .join(', '),
                ]
                  .filter(Boolean)
                  .join('\n') || 'No address details'}
              </p>
            </div>
          )}
          {customer.notes && (
            <div className="bg-brand-ivory border border-brand-burgundy/10 rounded-xl p-6">
              <h2 className="text-sm font-semibold text-brand-burgundy mb-2">Notes</h2>
              <p className="text-sm text-brand-burgundy/70">{customer.notes}</p>
            </div>
          )}
        </div>
      )}

      <div className="bg-brand-ivory border border-brand-burgundy/10 overflow-hidden">
        <div className="px-6 py-4 border-b border-brand-burgundy/10">
          <h2 className="text-lg font-bold text-brand-burgundy">Order History</h2>
        </div>

        {orders.length === 0 ? (
          <div className="p-8 text-center text-brand-burgundy/45">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-brand-cream text-brand-burgundy/60 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Order</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-burgundy/5">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-brand-burgundy/[0.03]">
                    <td className="px-6 py-4 text-sm font-medium text-brand-burgundy">
                      <Link href={`/admin/orders/${order.id}`}>
                        #{order.order_number || order.id.slice(0, 8)}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-brand-burgundy/60">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                                            ${
                                              order.status === 'completed' || order.status === 'delivered'
                                                ? 'bg-brand-burgundy/10 text-brand-burgundy'
                                                : order.status === 'pending' || order.status === 'awaiting_payment'
                                                  ? 'bg-brand-gold/15 text-brand-gold'
                                                  : order.status === 'cancelled'
                                                    ? 'bg-brand-burgundy/10 text-brand-burgundy/70'
                                                    : 'bg-brand-burgundy/10 text-brand-burgundy'
                                            }`}
                      >
                        {String(order.status || '').replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-brand-burgundy">
                      GH₵{(Number(order.total) || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="text-brand-burgundy/35 hover:text-brand-burgundy"
                        title="View order"
                      >
                        <i className="ri-eye-line text-lg"></i>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
