'use client';

import {
  SITE_NAME,
  LOGO_PATH,
  WHATSAPP_URL,
  MOMO_NETWORK,
  MOMO_NUMBER,
  MOMO_NUMBER_DISPLAY,
  MOMO_ACCOUNT_NAME,
  MOMO_PAYMENT_WINDOW_MINUTES,
} from '@/lib/site-brand';
import { useState, useEffect, useCallback, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { usePageTitle } from '@/hooks/usePageTitle';

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function PayOrderPageContent() {
  usePageTitle('Complete Payment');
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = params.orderId as string;
  const payKey = searchParams.get('key') || '';

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [copied, setCopied] = useState<string | null>(null);
  const [momo, setMomo] = useState({
    network: MOMO_NETWORK,
    number: MOMO_NUMBER,
    display: MOMO_NUMBER_DISPLAY,
    accountName: MOMO_ACCOUNT_NAME,
  });

  // "I've paid" form state
  const [payerName, setPayerName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [markedPaid, setMarkedPaid] = useState(false);

  const fetchOrder = useCallback(async () => {
    try {
      if (!payKey) {
        setError('This payment link is missing its security key. Use the link from your email or order confirmation.');
        setLoading(false);
        return;
      }

      const res = await fetch('/api/orders/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, key: payKey }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.id) {
        if (res.status === 403) {
          setError(
            data?.error ||
              'This payment link is invalid. Use the full link from your email or order confirmation.'
          );
        } else if (res.status === 429) {
          setError('Too many attempts. Please wait a moment and try again.');
        } else if (res.status >= 500) {
          setError(
            data?.error ||
              'We could not load this payment page right now. Please refresh or message us on WhatsApp.'
          );
        } else {
          setError(
            data?.error ||
              'We could not find this order. Please check your link.'
          );
        }
        setLoading(false);
        return;
      }

      setOrder(data);

      const meta = data.metadata || {};
      if (meta.momo_number || meta.momo_account_name) {
        setMomo({
          network: meta.momo_network || MOMO_NETWORK,
          number: meta.momo_number || MOMO_NUMBER,
          display: meta.momo_number_display || MOMO_NUMBER_DISPLAY,
          accountName: meta.momo_account_name || MOMO_ACCOUNT_NAME,
        });
      } else {
        try {
          const payRes = await fetch('/api/storefront/payment-details');
          if (payRes.ok) {
            const pay = await payRes.json();
            setMomo({
              network: pay.momo_network || MOMO_NETWORK,
              number: pay.momo_number || MOMO_NUMBER,
              display: pay.momo_number_display || MOMO_NUMBER_DISPLAY,
              accountName: pay.momo_account_name || MOMO_ACCOUNT_NAME,
            });
          }
        } catch {
          /* keep defaults */
        }
      }

      if (data.payment_status === 'paid') {
        router.push(
          `/order-success?order=${encodeURIComponent(data.order_number)}&key=${encodeURIComponent(payKey)}`
        );
        return;
      }

      if (data.metadata?.momo_marked_paid_at) {
        setMarkedPaid(true);
      }
    } catch (err) {
      console.error('[Pay] Error fetching order:', err);
      setError('Something went wrong loading your order.');
    } finally {
      setLoading(false);
    }
  }, [orderId, payKey, router]);

  useEffect(() => {
    if (orderId) fetchOrder();
  }, [orderId, fetchOrder]);

  // Countdown clock
  useEffect(() => {
    if (!order) return;

    const deadline =
      order.metadata?.payment_deadline || order.metadata?.payment_due_at;
    const dueAt = deadline
      ? new Date(deadline).getTime()
      : new Date(order.created_at).getTime() + MOMO_PAYMENT_WINDOW_MINUTES * 60 * 1000;

    const tick = () => setRemainingMs(dueAt - Date.now());
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [order]);

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // Clipboard not available, fail silently
    }
  };

  const handleMarkedPaid = async () => {
    if (!order) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/orders/mark-paid-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.id,
          payKey,
          payerName: payerName.trim() || undefined,
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.ok) {
        throw new Error(result.error || 'Failed to send payment notice.');
      }

      setMarkedPaid(true);
    } catch (err: any) {
      setSubmitError(err.message || 'Something went wrong. Please try again or contact us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappText = order
    ? `Hi SESA, I'd like help with my order ${order.order_number}. I paid via MoMo and want to confirm/dispute payment.`
    : "Hi SESA, I'd like help with my order payment.";
  const whatsappHref = `${WHATSAPP_URL}?text=${encodeURIComponent(whatsappText)}`;

  const isExpired = order && !markedPaid && remainingMs <= 0 && order.payment_status !== 'paid';

  if (loading) {
    return (
      <main className="min-h-screen bg-brand-cream flex items-center justify-center">
        <div className="text-center">
          <div className="w-14 h-14 border-2 border-brand-burgundy/20 border-t-brand-burgundy rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-brand-plum/60 text-sm">Loading your order…</p>
        </div>
      </main>
    );
  }

  if (error && !order) {
    const whatsappHelp = `${WHATSAPP_URL}?text=${encodeURIComponent("Hi SESA, I need help with my order payment link.")}`;
    return (
      <main className="min-h-screen bg-brand-cream flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-6 bg-white/50 border border-brand-burgundy/15 rounded-full flex items-center justify-center">
            <i className="ri-error-warning-line text-3xl text-brand-burgundy"></i>
          </div>
          <h1 className="font-serif italic text-2xl text-brand-burgundy mb-3">Unable to Load Payment</h1>
          <p className="text-brand-plum/70 mb-6">{error}</p>
          <div className="flex flex-col gap-3">
            <Link href="/" className="boutique-btn-primary">Go to Homepage</Link>
            <a href={whatsappHelp} target="_blank" rel="noopener noreferrer" className="boutique-btn-secondary">
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </main>
    );
  }

  const shippingAddress = order?.shipping_address || {};
  const customerName = order?.metadata?.first_name || shippingAddress.firstName || 'there';

  return (
    <main className="min-h-screen bg-brand-cream py-10 md:py-12 px-4 pb-28 md:pb-12">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <img src={LOGO_PATH} alt={SITE_NAME} className="h-10 w-auto max-w-[200px] object-contain" />
          </Link>
          <h1 className="font-serif italic text-2xl sm:text-3xl text-brand-burgundy">Complete Your Payment</h1>
          <p className="text-brand-plum/70 mt-2">Hi {customerName}, your order is waiting for payment.</p>
        </div>

        {isExpired ? (
          <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-brand-latte/40 border border-brand-gold/25 rounded-full flex items-center justify-center">
              <i className="ri-time-line text-3xl text-brand-mocha"></i>
            </div>
            <h2 className="font-serif italic text-xl text-brand-burgundy mb-2">Payment Window Expired</h2>
            <p className="text-brand-plum/70 mb-6">
              The {MOMO_PAYMENT_WINDOW_MINUTES}-minute window for order <span className="font-medium text-brand-plum">{order.order_number}</span> has closed.
              Message us on WhatsApp and we'll help you complete your order.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="boutique-btn-primary w-full"
            >
              <i className="ri-whatsapp-line mr-2"></i>
              Chat With Us on WhatsApp
            </a>
          </div>
        ) : (
          <>
            {/* Countdown */}
            <div className="text-center mb-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-brand-plum/50 mb-1">Time Remaining</p>
              <p className={`font-serif text-3xl ${remainingMs < 5 * 60 * 1000 ? 'text-brand-burgundy' : 'text-brand-plum'}`}>
                {formatCountdown(remainingMs)}
              </p>
            </div>

            {/* Order + Amount Card */}
            <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-6 mb-6">
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-brand-burgundy/10">
                <span className="text-sm text-brand-plum/60">Order Number</span>
                <span className="font-medium text-brand-plum">{order.order_number}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-brand-plum/60">Amount Due</span>
                <span className="font-serif italic text-3xl text-brand-burgundy">GH₵ {Number(order.total).toFixed(2)}</span>
              </div>
            </div>

            {/* MoMo Instructions */}
            <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-6 mb-6">
              <h2 className="font-serif italic text-lg text-brand-burgundy mb-4">Pay via Mobile Money</h2>

              <div className="space-y-3">
                <div className="flex items-center justify-between py-3 border-b border-brand-burgundy/10">
                  <div>
                    <p className="text-xs text-brand-plum/50 uppercase tracking-wide">Network</p>
                    <p className="font-medium text-brand-plum">{momo.network} Mobile Money</p>
                  </div>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-brand-burgundy/10">
                  <div>
                    <p className="text-xs text-brand-plum/50 uppercase tracking-wide">MoMo Number</p>
                    <p className="font-medium text-brand-plum text-lg">{momo.display}</p>
                  </div>
                  <button
                    onClick={() => handleCopy(momo.number, 'number')}
                    className="boutique-btn-ghost border border-brand-burgundy/20 !px-4 !py-2"
                  >
                    {copied === 'number' ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="flex items-center justify-between py-3 border-b border-brand-burgundy/10">
                  <div>
                    <p className="text-xs text-brand-plum/50 uppercase tracking-wide">Account Name</p>
                    <p className="font-medium text-brand-plum">{momo.accountName}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-xs text-brand-plum/50 uppercase tracking-wide">Reference (very important)</p>
                    <p className="font-medium text-brand-plum">{order.order_number}</p>
                  </div>
                  <button
                    onClick={() => handleCopy(order.order_number, 'reference')}
                    className="boutique-btn-ghost border border-brand-burgundy/20 !px-4 !py-2"
                  >
                    {copied === 'reference' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <p className="text-xs text-brand-plum/50 mt-4 leading-relaxed">
                Send exactly <span className="font-medium text-brand-plum">GH₵ {Number(order.total).toFixed(2)}</span> to the number above,
                using your order number <span className="font-medium text-brand-plum">{order.order_number}</span> as the reference or note.
              </p>

              <div className="mt-4 border border-brand-gold/25 bg-brand-latte/30 px-4 py-3 rounded-sm">
                <p className="text-[10px] uppercase tracking-[0.18em] text-brand-gold mb-1">Outside Ghana?</p>
                <p className="text-xs text-brand-plum/65 leading-relaxed">
                  You can pay this MoMo number through <span className="font-medium text-brand-plum">TapTap Send</span> or another
                  cross-border transfer app. Send the <span className="font-medium text-brand-plum">GHS amount</span>, use your
                  order number as the reference, then confirm below once sent.
                </p>
              </div>
            </div>

            {/* I've Paid */}
            {markedPaid ? (
              <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-6 text-center">
                <div className="w-14 h-14 mx-auto mb-3 bg-brand-latte/40 border border-brand-gold/25 rounded-full flex items-center justify-center">
                  <i className="ri-check-line text-2xl text-brand-burgundy"></i>
                </div>
                <h3 className="font-serif italic text-lg text-brand-burgundy mb-2">We&apos;re Confirming Your Payment</h3>
                <p className="text-sm text-brand-plum/70 mb-4">
                  We&apos;ve noted your MoMo transfer for order {order.order_number}. Our team will verify it against our statement shortly and email you once confirmed.
                </p>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="boutique-btn-secondary w-full"
                >
                  <i className="ri-whatsapp-line mr-2"></i>
                  Send Us Your Screenshot on WhatsApp
                </a>
              </div>
            ) : (
              <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-6">
                <h3 className="font-serif italic text-lg text-brand-burgundy mb-4">I've Sent the Payment</h3>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-brand-plum mb-2">
                    Name used for MoMo transfer (optional)
                  </label>
                  <input
                    type="text"
                    value={payerName}
                    onChange={(e) => setPayerName(e.target.value)}
                    className="boutique-input"
                    placeholder="e.g. Ama Mensah"
                  />
                </div>

                {submitError && (
                  <p className="text-sm text-red-600 mb-4">{submitError}</p>
                )}

                <button
                  onClick={handleMarkedPaid}
                  disabled={submitting}
                  className="boutique-btn-primary w-full disabled:opacity-70"
                >
                  {submitting ? 'Sending…' : "I've paid"}
                </button>

                <p className="text-xs text-brand-plum/50 text-center mt-4">
                  Having trouble?{' '}
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="text-brand-burgundy hover:underline">
                    Message us on WhatsApp
                  </a>
                </p>
              </div>
            )}

            <p className="text-center text-xs text-brand-plum/45 mt-8 max-w-sm mx-auto leading-relaxed">
              Bookmark this page to pay later. If you have a SESA account, you can also complete payment from Orders while we confirm your transfer.
            </p>
          </>
        )}
      </div>
    </main>
  );
}

export default function PayOrderPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-brand-cream flex items-center justify-center">
          <div className="w-14 h-14 border-2 border-brand-burgundy/20 border-t-brand-burgundy rounded-full animate-spin"></div>
        </main>
      }
    >
      <PayOrderPageContent />
    </Suspense>
  );
}
