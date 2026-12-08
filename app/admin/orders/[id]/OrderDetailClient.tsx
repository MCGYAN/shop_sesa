'use client';

import { SITE_NAME, SITE_TAGLINE, LOGO_PATH, CONTACT_EMAIL, CONTACT_PHONE, BUSINESS_ADDRESS, SOCIAL_INSTAGRAM, SOCIAL_TIKTOK, CATALOG_PDF_PREFIX, OG_IMAGE_PATH, HERO_IMAGE_PATH, DEFAULT_PRODUCT_BRAND } from '@/lib/site-brand';
import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import FraudDetectionAlert from '@/components/FraudDetectionAlert';

interface OrderDetailClientProps {
  orderId: string;
}

type RiskLevel = 'low' | 'medium' | 'high';

interface FraudAnalysis {
  riskLevel: RiskLevel;
  reasons: string[];
}

export default function OrderDetailClient({ orderId }: OrderDetailClientProps) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [confirmingMoMo, setConfirmingMoMo] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  // Inject print styles
  useEffect(() => {
    const styleId = 'order-print-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = '@media print { body * { visibility: hidden; } .print-section.print-section * { visibility: visible; } .print-section { position: absolute; left: 0; top: 0; width: 100%; padding: 20px; } .no-print { display: none !important; } }';
      document.head.appendChild(style);
    }
    return () => {
      const el = document.getElementById(styleId);
      if (el) el.remove();
    };
  }, []);

  const fetchOrderDetails = useCallback(async () => {
    try {
      setLoading(true);
      // Try to fetch by ID or order_number
      let query = supabase
        .from('orders')
        .select(`
          *,
          order_items (
            id,
            product_id,
            product_name,
            variant_name,
            sku,
            quantity,
            unit_price,
            total_price,
            metadata,
            products (
              product_images (url)
            )
          )
        `)
        .eq('id', orderId);

      let { data, error } = await query.single();

      if (error && error.code === 'PGRST116') {
        // Not found by ID, try order_number
        const { data: dataByNum, error: errorByNum } = await supabase
          .from('orders')
          .select(`
            *,
            order_items (
              id,
              product_id,
              product_name,
              variant_name,
              sku,
              quantity,
              unit_price,
              total_price,
              metadata,
              products (
                product_images (url)
              )
            )
          `)
          .eq('order_number', orderId)
          .single();

        if (dataByNum) {
          data = dataByNum;
          error = null;
        } else {
          error = errorByNum;
        }
      }

      if (error) throw error;
      setOrder(data);
      setTrackingNumber(data.metadata?.tracking_number || '');
      setAdminNotes(data.notes || '');

    } catch (err: any) {
      console.error('Error fetching order:', err);
      setError('Failed to load order details');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrderDetails();
  }, [fetchOrderDetails]);

  const handleUpdateStatus = async (newStatus?: string) => {
    try {
      setStatusUpdating(true);
      const statusToUpdate = newStatus || order.status;

      const { error } = await supabase
        .from('orders')
        .update({
          status: statusToUpdate,
          notes: adminNotes,
          metadata: {
            ...order.metadata,
            tracking_number: trackingNumber
          }
        })
        .eq('id', order.id);

      if (error) throw error;

      // Update local state
      setOrder({
        ...order,
        status: statusToUpdate,
        notes: adminNotes,
        metadata: { ...order.metadata, tracking_number: trackingNumber }
      });

      // Send Notification (Email + SMS)
      // Only send if status changed OR tracking number was added/changed
      const statusChanged = statusToUpdate !== order.status;
      const trackingChanged = trackingNumber !== order.metadata?.tracking_number;

      if (statusChanged || (trackingChanged && trackingNumber)) {
        // Get auth token for notification API
        const { data: { session } } = await supabase.auth.getSession();
        const authToken = session?.access_token;

        fetch('/api/notifications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(authToken && { 'Authorization': `Bearer ${authToken}` })
          },
          body: JSON.stringify({
            type: 'order_status',
            payload: {
              email: order.email,
              name: customerName,
              orderId: orderId,
              orderNumber: order.order_number || orderId,
              status: statusToUpdate,
              trackingNumber: trackingNumber,
              phone: shippingAddress.phone || order.phone // Ensure phone is passed for SMS
            }
          })
        }).catch(err => console.error('Notification error:', err));
      }

      alert('Order updated successfully');
      setShowStatusMenu(false);
    } catch (err) {
      console.error('Error updating order:', err);
      alert('Failed to update order');
    } finally {
      setStatusUpdating(false);
    }
  };

  const [resendingNotification, setResendingNotification] = useState(false);

  const handleResendNotification = async () => {
    if (!order) return;

    try {
      setResendingNotification(true);

      // Get auth token
      const { data: { session } } = await supabase.auth.getSession();
      const authToken = session?.access_token;

      const shippingAddress = order.shipping_address || {};
      const customerName = (shippingAddress.firstName && shippingAddress.lastName)
        ? `${shippingAddress.firstName.trim()} ${shippingAddress.lastName.trim()}`
        : shippingAddress.full_name || shippingAddress.firstName || order.email?.split('@')[0] || 'Customer';

      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken && { 'Authorization': `Bearer ${authToken}` })
        },
        body: JSON.stringify({
          type: 'order_status',
          payload: {
            email: order.email,
            name: customerName,
            orderNumber: order.order_number || order.id,
            status: order.status,
            trackingNumber: order.metadata?.tracking_number || '',
            phone: order.phone || shippingAddress.phone
          }
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to send notification');
      }

      alert('Notification sent successfully! (Email + SMS if phone available)');
    } catch (err: any) {
      console.error('Error resending notification:', err);
      alert(`Failed to resend notification: ${err.message || 'Unknown error'}`);
    } finally {
      setResendingNotification(false);
    }
  };

  const handleConfirmMoMo = async () => {
    if (!order) return;
    if (!confirm('Confirm this MoMo payment was received? This marks the order as paid and reduces stock.')) {
      return;
    }
    const addr = order.shipping_address || {};
    const name =
      addr.firstName && addr.lastName
        ? `${addr.firstName.trim()} ${addr.lastName.trim()}`
        : addr.full_name || addr.firstName || order.email?.split('@')[0] || 'Customer';
    try {
      setConfirmingMoMo(true);
      const { error: rpcError } = await supabase.rpc('mark_order_paid', {
        order_ref: order.order_number,
        moolre_ref: order.metadata?.momo_payer_name
          ? `momo:${order.metadata.momo_payer_name}`
          : 'momo:manual',
      });
      if (rpcError) throw rpcError;
      await fetchOrderDetails();
      alert('Payment confirmed. Order is now paid.');
      const { data: { session } } = await supabase.auth.getSession();
      fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token && { Authorization: `Bearer ${session.access_token}` }),
        },
        body: JSON.stringify({
          type: 'order_status',
          payload: {
            email: order.email,
            name,
            orderNumber: order.order_number,
            status: 'processing',
            trackingNumber: order.metadata?.tracking_number || '',
            phone: order.phone || addr.phone,
          },
        }),
      }).catch(() => {});
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to confirm payment');
    } finally {
      setConfirmingMoMo(false);
    }
  };

  const statusOptions = ['pending', 'awaiting_payment', 'processing', 'shipped', 'delivered', 'cancelled'];
  const statusLabel = (s: string) =>
    s === 'shipped' ? 'Packaged' : s === 'awaiting_payment' ? 'Awaiting MoMo' : s.charAt(0).toUpperCase() + s.slice(1);
  const statusColors: any = {
    'pending': 'bg-brand-gold/15 text-brand-gold border-brand-gold/25',
    'processing': 'bg-brand-burgundy/10 text-brand-burgundy border-brand-burgundy/15',
    'shipped': 'bg-brand-burgundy/10 text-brand-burgundy border-brand-burgundy/15',
    'delivered': 'bg-brand-burgundy/10 text-brand-burgundy border-brand-burgundy/15',
    'cancelled': 'bg-brand-burgundy/10 text-brand-burgundy/70 border-brand-burgundy/20',
    'awaiting_payment': 'bg-brand-burgundy/5 text-brand-burgundy/80 border-brand-burgundy/10'
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (error || !order) return <div className="p-8 text-center text-brand-burgundy/60">{error || 'Order not found'}</div>;

  const currentStatus = order.status || 'pending';
  const shippingAddress = order.shipping_address || {};
  const customerName = (shippingAddress.firstName && shippingAddress.lastName)
    ? `${shippingAddress.firstName.trim()} ${shippingAddress.lastName.trim()}`
    : shippingAddress.full_name || shippingAddress.firstName || order.email?.split('@')[0] || 'Customer';

  // Derive timeline from status (simplified logic as we don't have full history table joined here yet)
  const timeline = [
    { status: 'Order Placed', date: new Date(order.created_at).toLocaleString(), completed: true },
    { status: 'Payment', date: order.payment_status, completed: order.payment_status === 'paid' },
    { status: 'Processing', date: '', completed: ['processing', 'shipped', 'delivered'].includes(order.status) },
    { status: 'Packaged', date: '', completed: ['shipped', 'delivered'].includes(order.status) },
    { status: 'Delivered', date: '', completed: order.status === 'delivered' }
  ];

  // Mock fraud analysis for now (or implement real logic later)
  const fraudAnalysis: FraudAnalysis = {
    riskLevel: 'low',
    reasons: []
  };

  return (
    <div>
      {/* Print styles injected via useEffect */}

      {/* Printable Order Slip */}
      <div className="print-section hidden print:block bg-brand-ivory p-8">
        <div className="border-2 border-gray-800 p-6">
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-gray-800 pb-4 mb-4">
            <div>
              <h1 className="text-2xl font-bold">{SITE_NAME}</h1>
              <p className="text-sm text-brand-burgundy/60">Order Packing Slip</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-lg">{order?.order_number}</p>
              <p className="text-sm">{order ? new Date(order.created_at).toLocaleDateString() : ''}</p>
            </div>
          </div>

          {/* Ship To */}
          <div className="mb-6">
            <h2 className="font-bold text-lg mb-2 bg-brand-burgundy/10 px-2 py-1">SHIP TO:</h2>
            <div className="pl-2">
              <p className="font-bold text-lg">{customerName}</p>
              <p>{shippingAddress.phone || order?.phone}</p>
              <p>{shippingAddress.address || shippingAddress.address_line1}</p>
              <p>{shippingAddress.city}{(shippingAddress.region || shippingAddress.state) && `, ${shippingAddress.region || shippingAddress.state}`}</p>
            </div>
          </div>

          {/* Order Items */}
          <div className="mb-6">
            <h2 className="font-bold text-lg mb-2 bg-brand-burgundy/10 px-2 py-1">ORDER ITEMS:</h2>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-400">
                  <th className="text-left py-2 px-2">Product</th>
                  <th className="text-left py-2 px-2">Variant</th>
                  <th className="text-center py-2 px-2">Qty</th>
                  <th className="text-right py-2 px-2">Price</th>
                </tr>
              </thead>
              <tbody>
                {order?.order_items?.map((item: any) => (
                  <tr key={item.id} className="border-b border-brand-burgundy/10">
                    <td className="py-2 px-2 font-medium">{item.product_name}</td>
                    <td className="py-2 px-2 text-sm">{item.variant_name || '-'}</td>
                    <td className="py-2 px-2 text-center font-bold">{item.quantity}</td>
                    <td className="py-2 px-2 text-right">GH₵ {item.unit_price?.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Order Summary */}
          <div className="flex justify-between mb-6">
            <div>
              <p><span className="font-semibold">Shipping Method:</span> {order?.shipping_method || 'Standard'}</p>
              <p><span className="font-semibold">Payment:</span> {order?.payment_method} ({order?.payment_status})</p>
              {trackingNumber && <p><span className="font-semibold">Tracking #:</span> {trackingNumber}</p>}
            </div>
            <div className="text-right">
              <p>Subtotal: GH₵ {order?.subtotal?.toFixed(2)}</p>
              <p>Shipping: GH₵ {order?.shipping_total?.toFixed(2)}</p>
              <p className="font-bold text-lg border-t border-gray-400 pt-1 mt-1">Total: GH₵ {order?.total?.toFixed(2)}</p>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t-2 border-gray-800 pt-4 text-center text-sm text-brand-burgundy/60">
            <p>Thank you for shopping with {SITE_NAME}!</p>
            <p>Questions? Call CONTACT_PHONE or WhatsApp CONTACT_PHONE, CONTACT_EMAIL</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 no-print">
        {/* Page Header with Print Button */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Link href="/admin/orders" className="text-brand-burgundy/60 hover:text-brand-burgundy">
              <i className="ri-arrow-left-line text-2xl"></i>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-brand-burgundy">{order?.order_number}</h1>
              <p className="text-sm text-brand-burgundy/60">Order placed on {order ? new Date(order.created_at).toLocaleDateString() : ''}</p>
            </div>
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center space-x-2 bg-brand-burgundy hover:bg-brand-burgundy text-brand-cream px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <i className="ri-printer-line text-lg"></i>
            <span>Print Order</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {fraudAnalysis.riskLevel !== 'low' && (
              <FraudDetectionAlert
                riskLevel={fraudAnalysis.riskLevel}
                reasons={fraudAnalysis.reasons}
                orderId={orderId}
              />
            )}

            <div className="bg-brand-ivory border border-brand-burgundy/10 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-brand-burgundy">Order Items</h2>
                <span className="text-brand-burgundy/60">{order.order_items?.length || 0} items</span>
              </div>

              <div className="space-y-4">
                {order.order_items?.map((item: any) => (
                  <div key={item.id} className="flex items-start space-x-4 p-4 bg-brand-cream rounded-lg">
                    <div className="w-20 h-20 bg-brand-ivory rounded-lg overflow-hidden border border-brand-burgundy/10 flex items-center justify-center relative">
                      {item.products?.product_images?.[0]?.url ? (
                        <img
                          src={item.products.product_images[0].url}
                          alt={item.product_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <i className="ri-image-line text-2xl text-brand-burgundy/20"></i>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-brand-burgundy mb-1">{item.product_name}</h3>
                      <p className="text-sm text-brand-burgundy/60 mb-1">{item.variant_name}</p>
                      <p className="text-xs text-brand-burgundy/45">SKU: {item.sku}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-brand-burgundy mb-1">GH₵ {item.unit_price?.toFixed(2)}</p>
                      <p className="text-sm text-brand-burgundy/60">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-brand-burgundy/10 space-y-3">
                <div className="flex justify-between text-brand-burgundy/80">
                  <span>Subtotal</span>
                  <span>GH₵ {order.subtotal?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-brand-burgundy/80">
                  <span>Shipping</span>
                  <span>GH₵ {order.shipping_total?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-brand-burgundy/80">
                  <span>Tax</span>
                  <span>GH₵ {order.tax_total?.toFixed(2)}</span>
                </div>
                {order.discount_total > 0 && (
                  <div className="flex justify-between text-brand-burgundy font-semibold">
                    <span>Discount</span>
                    <span>-GH₵ {order.discount_total?.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-bold text-brand-burgundy pt-3 border-t border-brand-burgundy/10">
                  <span>Total</span>
                  <span>GH₵ {order.total?.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="bg-brand-ivory border border-brand-burgundy/10 p-6">
              <h2 className="text-xl font-bold text-brand-burgundy mb-6">Order Timeline</h2>
              <div className="space-y-4">
                {timeline.map((event, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className={`w-10 h-10 flex items-center justify-center rounded-full border-2 ${event.completed ? 'bg-brand-burgundy border-brand-burgundy' : 'bg-brand-ivory border-brand-burgundy/15'
                      }`}>
                      {event.completed ? (
                        <i className="ri-check-line text-white text-xl"></i>
                      ) : (
                        <span className="w-3 h-3 bg-gray-300 rounded-full"></span>
                      )}
                    </div>
                    <div className="flex-1 pb-6 border-b border-brand-burgundy/10 last:border-0">
                      <p className={`font-semibold ${event.completed ? 'text-brand-burgundy' : 'text-brand-burgundy/45'}`}>
                        {event.status}
                      </p>
                      {event.date && (
                        <p className="text-sm text-brand-burgundy/60 mt-1">{event.date}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-brand-ivory border border-brand-burgundy/10 p-6">
              <h2 className="text-lg font-bold text-brand-burgundy mb-4">Order Status</h2>
              <div className="relative">
                <button
                  onClick={() => setShowStatusMenu(!showStatusMenu)}
                  className={`w-full px-4 py-3 rounded-lg border-2 font-semibold text-left flex items-center justify-between ${statusColors[currentStatus] || 'bg-brand-burgundy/5'}`}
                >
                  <span>{statusLabel(currentStatus)}</span>
                  <i className="ri-arrow-down-s-line text-xl"></i>
                </button>
                {showStatusMenu && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-brand-ivory border-2 border-brand-burgundy/10 rounded-lg shadow-lg overflow-hidden z-10">
                    {statusOptions.map((status) => (
                      <button
                        key={status}
                        onClick={() => {
                          handleUpdateStatus(status);
                        }}
                        className={`w-full px-4 py-3 text-left hover:bg-brand-burgundy/[0.03] transition-colors ${status === currentStatus ? 'bg-brand-burgundy/5 font-semibold' : ''
                          }`}
                      >
                        {statusLabel(status)}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4">
                <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                  Tracking Number
                </label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy"
                />
              </div>

              <button
                onClick={() => handleUpdateStatus()}
                disabled={statusUpdating}
                className="w-full mt-4 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream py-3 font-medium tracking-wide transition-colors whitespace-nowrap disabled:opacity-50"
              >
                {statusUpdating ? 'Updating...' : 'Update Status'}
              </button>
            </div>

            <div className="bg-brand-ivory border border-brand-burgundy/10 p-6">
              <h2 className="text-lg font-bold text-brand-burgundy mb-4">Customer</h2>
              <div className="flex items-start space-x-3 mb-4">
                <div className="w-12 h-12 flex items-center justify-center bg-brand-burgundy/10 text-brand-burgundy rounded-full font-semibold uppercase">
                  {customerName.substring(0, 2)}
                </div>
                <div>
                  <p className="font-semibold text-brand-burgundy">{customerName}</p>
                  <p className="text-sm text-brand-burgundy/60">{order.email}</p>
                  <p className="text-sm text-brand-burgundy/60">{shippingAddress.phone || order.phone}</p>
                </div>
              </div>
            </div>

            <div className="bg-brand-ivory border border-brand-burgundy/10 p-6">
              <h2 className="text-lg font-bold text-brand-burgundy mb-4">Shipping Address</h2>
              <div className="text-brand-burgundy/80 space-y-1">
                {/* Support both old field names (address_line1) and new (address) */}
                <p>{shippingAddress.address || shippingAddress.address_line1}</p>
                {(shippingAddress.address_line2) && <p>{shippingAddress.address_line2}</p>}
                <p>
                  {shippingAddress.city}
                  {(shippingAddress.region || shippingAddress.state) && `, ${shippingAddress.region || shippingAddress.state}`}
                </p>
                {shippingAddress.postal_code && <p>{shippingAddress.postal_code}</p>}
                {shippingAddress.country && <p className="font-semibold">{shippingAddress.country}</p>}
              </div>
            </div>

            <div className="bg-brand-ivory border border-brand-burgundy/10 p-6">
              <h2 className="text-lg font-bold text-brand-burgundy mb-4">Payment Info</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-brand-burgundy/60">Method</span>
                  <span className="font-semibold text-brand-burgundy capitalize">
                    {order.payment_method === 'momo' ? 'MTN MoMo' : order.payment_method}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-brand-burgundy/60">Status</span>
                  <span className="px-3 py-1 bg-brand-burgundy/10 text-brand-burgundy text-sm font-semibold whitespace-nowrap capitalize">
                    {order.payment_status}
                  </span>
                </div>
                {order.metadata?.momo_marked_paid_at && (
                  <div className="border border-brand-gold/30 bg-brand-gold/10 px-3 py-2 text-sm text-brand-burgundy">
                    Customer marked paid
                    {order.metadata?.momo_payer_name ? ` · ${order.metadata.momo_payer_name}` : ''}
                    <br />
                    <span className="text-xs text-brand-burgundy/60">
                      {new Date(order.metadata.momo_marked_paid_at).toLocaleString()}
                    </span>
                  </div>
                )}
                {(order.metadata?.payment_deadline || order.metadata?.payment_due_at) &&
                  order.payment_status !== 'paid' && (
                  <div className="flex justify-between text-sm">
                    <span className="text-brand-burgundy/60">Pay by</span>
                    <span className="text-brand-burgundy">
                      {new Date(
                        order.metadata.payment_deadline || order.metadata.payment_due_at
                      ).toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-brand-burgundy/60">Reference</span>
                  <span className="text-sm text-brand-burgundy font-mono truncate max-w-[150px]">
                    {order.metadata?.moolre_reference || order.order_number || 'N/A'}
                  </span>
                </div>
                {order.payment_status !== 'paid' && (
                  <button
                    type="button"
                    onClick={handleConfirmMoMo}
                    disabled={confirmingMoMo}
                    className="w-full mt-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream py-3 text-[11px] uppercase tracking-[0.16em] disabled:opacity-50"
                  >
                    {confirmingMoMo ? 'Confirming…' : 'Confirm MoMo received'}
                  </button>
                )}
              </div>
            </div>

            <div className="bg-brand-ivory border border-brand-burgundy/10 p-6">
              <h2 className="text-lg font-bold text-brand-burgundy mb-4">Notifications</h2>
              <p className="text-sm text-brand-burgundy/60 mb-4">
                Resend email and SMS notifications to the customer about the current order status.
              </p>
              <button
                onClick={handleResendNotification}
                disabled={resendingNotification}
                className="w-full bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream py-3 font-medium tracking-wide transition-colors whitespace-nowrap disabled:opacity-50 flex items-center justify-center"
              >
                {resendingNotification ? (
                  <>
                    <i className="ri-loader-4-line animate-spin mr-2"></i>
                    Sending...
                  </>
                ) : (
                  <>
                    <i className="ri-notification-3-line mr-2"></i>
                    Resend Notifications
                  </>
                )}
              </button>
              <p className="text-xs text-brand-burgundy/45 mt-2">
                Phone: {order.phone || shippingAddress.phone || 'Not provided'}
              </p>
            </div>

            <div className="bg-brand-ivory border border-brand-burgundy/10 p-6">
              <h2 className="text-lg font-bold text-brand-burgundy mb-4">Admin Notes</h2>
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add internal notes about this order..."
                rows={4}
                maxLength={500}
                className="w-full px-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy resize-none"
              />
              <button
                onClick={() => handleUpdateStatus()}
                disabled={statusUpdating}
                className="w-full mt-3 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream py-2 rounded-lg font-medium transition-colors whitespace-nowrap disabled:opacity-50"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
