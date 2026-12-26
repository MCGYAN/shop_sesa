'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import CheckoutSteps from '@/components/CheckoutSteps';
import OrderSummary from '@/components/OrderSummary';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/lib/supabase';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useRecaptcha } from '@/hooks/useRecaptcha';
import {
  MOMO_NUMBER_DISPLAY,
  MOMO_PAYMENT_WINDOW_MINUTES,
} from '@/lib/site-brand';

export default function CheckoutPage() {
  usePageTitle('Checkout');
  const router = useRouter();
  const { cart, subtotal: cartSubtotal, clearCart, appliedCouponCode } = useCart();

  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [checkoutType, setCheckoutType] = useState<'guest' | 'account'>('guest');
  const [saveAddress, setSaveAddress] = useState(false);
  const [savePayment, setSavePayment] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [promoQuote, setPromoQuote] = useState<any>(null);
  const { getToken, verifying } = useRecaptcha();

  const [outsideGhana, setOutsideGhana] = useState(false);
  const [shippingData, setShippingData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    region: '',
    country: 'Ghana',
  });

  // Ghana Regions for dropdown
  const ghanaRegions = [
    'Greater Accra',
    'Ashanti',
    'Western',
    'Central',
    'Eastern',
    'Northern',
    'Volta',
    'Upper East',
    'Upper West',
    'Brong-Ahafo',
    'Ahafo',
    'Bono',
    'Bono East',
    'North East',
    'Savannah',
    'Oti',
    'Western North'
  ];

  const [deliveryMethod, setDeliveryMethod] = useState('pickup');
  const [paymentMethod, setPaymentMethod] = useState('momo');
  const [errors, setErrors] = useState<any>({});



  // Check auth and cart
  useEffect(() => {
    async function checkUser() {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        setCheckoutType('account'); // Auto-select account checkout if logged in
        // Pre-fill email if available
        setShippingData(prev => ({ ...prev, email: session.user.email || '' }));
      }
    }
    checkUser();

    // Small delay to ensure cart load
    const timer = setTimeout(() => {
      if (cart.length === 0 && !isLoading) {
        // router.push('/cart'); // Optional: redirect if empty
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [cart, router, isLoading]);

  // Scroll to top when step changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep]);

  // Keep promotions (codes + buy-more deals) in sync with cart
  useEffect(() => {
    let cancelled = false;
    async function refreshPromo() {
      if (cart.length === 0) {
        setPromoQuote(null);
        return;
      }
      try {
        const res = await fetch('/api/promotions/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: appliedCouponCode || '',
            items: cart.map((item) => ({
              productId: item.id,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
            })),
          }),
        });
        const data = await res.json();
        if (!cancelled && data.ok) setPromoQuote(data);
      } catch {
        if (!cancelled) setPromoQuote(null);
      }
    }
    refreshPromo();
    return () => {
      cancelled = true;
    };
  }, [cart, appliedCouponCode]);

  // Calculate Totals
  const subtotal = cartSubtotal;
  const discountTotal = Number(promoQuote?.discountTotal) || 0;
  const freeShippingFromCoupon = Boolean(promoQuote?.coupon?.freeShipping);
  const shippingCost = freeShippingFromCoupon ? 0 : 0; // Delivery quote still handled manually
  const tax = 0; // No Tax
  const total = Math.max(0, subtotal - discountTotal + shippingCost + tax);

  const toggleOutsideGhana = (next: boolean) => {
    setOutsideGhana(next);
    setErrors((prev: any) => {
      const { country: _c, region: _r, ...rest } = prev || {};
      return rest;
    });
    if (next) {
      setShippingData((prev) => ({
        ...prev,
        country: prev.country === 'Ghana' ? '' : prev.country,
        region: ghanaRegions.includes(prev.region) ? '' : prev.region,
      }));
    } else {
      setShippingData((prev) => ({
        ...prev,
        country: 'Ghana',
        region: ghanaRegions.includes(prev.region) ? prev.region : '',
      }));
    }
  };

  const validateShipping = () => {
    const newErrors: any = {};
    if (!shippingData.firstName) newErrors.firstName = 'First name is required';
    if (!shippingData.lastName) newErrors.lastName = 'Last name is required';
    if (!shippingData.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(shippingData.email)) newErrors.email = 'Invalid email';
    if (!shippingData.phone) newErrors.phone = 'Phone is required';
    if (!shippingData.address) newErrors.address = 'Street name is required';
    if (!shippingData.city) newErrors.city = 'City is required';
    if (!shippingData.region) {
      newErrors.region = outsideGhana ? 'State / province is required' : 'Region is required';
    }
    if (outsideGhana && !shippingData.country.trim()) {
      newErrors.country = 'Country is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinueToDelivery = () => {
    if (validateShipping()) {
      setCurrentStep(2);
    }
  };

  const handleContinueToPayment = async () => {
    await handlePlaceOrder();
  };



  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      alert('Your cart is empty');
      return;
    }

    setIsLoading(true);

    // reCAPTCHA verification
    const isHuman = await getToken('checkout');
    if (!isHuman) {
      alert('Security verification failed. Please try again.');
      setIsLoading(false);
      return;
    }

    try {
      // Create order on the server so guest checkout still works with locked-down RLS
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const res = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({
          shipping: shippingData,
          deliveryMethod,
          outsideGhana,
          shippingCost,
          couponCode: appliedCouponCode || '',
          items: cart.map((item) => ({
            id: item.id,
            productId: item.id,
            name: item.name,
            variant: item.variant,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
            slug: item.slug,
          })),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.pay_path) {
        throw new Error(data?.error || 'Failed to place order');
      }

      clearCart();
      router.push(data.pay_path);
    } catch (err: any) {
      console.error('Checkout error:', err);
      alert('Failed to place order: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (cart.length === 0 && !isLoading) {
    return (
      <main className="min-h-screen bg-brand-cream py-20">
        <div className="max-w-md mx-auto text-center px-4">
          <div className="w-24 h-24 bg-white/50 border border-brand-burgundy/15 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="ri-shopping-cart-line text-4xl text-brand-plum/30"></i>
          </div>
          <h1 className="font-serif italic text-2xl text-brand-burgundy mb-2">Your cart is empty</h1>
          <p className="text-brand-plum/70 mb-8">Add some items to start the checkout process.</p>
          <Link href="/shop" className="boutique-btn-primary">
            Return to Shop
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-brand-cream">
      <div className="max-w-7xl mx-auto px-4 py-8 pb-28 md:pb-8">
        <div className="mb-8">
          <Link href="/cart" className="text-brand-plum/60 hover:text-brand-burgundy font-medium inline-flex items-center whitespace-nowrap text-sm">
            <i className="ri-arrow-left-line mr-2"></i>
            Back to Cart
          </Link>
        </div>

        <h1 className="font-serif italic text-2xl sm:text-3xl text-brand-burgundy mb-8">Checkout</h1>

        {currentStep === 1 && (
          <div className="mb-8 bg-white/50 border border-brand-burgundy/15 rounded-sm p-6">
            <h2 className="font-serif italic text-xl text-brand-burgundy mb-6">Checkout As</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <button
                onClick={() => !user && setCheckoutType('guest')}
                className={`p-6 rounded-sm border transition-all text-left cursor-pointer ${checkoutType === 'guest'
                  ? 'border-brand-burgundy bg-brand-latte/30'
                  : 'border-brand-burgundy/15 hover:border-brand-burgundy/40'
                  } ${user ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={!!user}
              >
                <div className="flex items-center justify-between mb-3">
                  <i className="ri-user-line text-3xl text-brand-burgundy"></i>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${checkoutType === 'guest' ? 'border-brand-burgundy bg-brand-burgundy' : 'border-brand-burgundy/20'
                    }`}>
                    {checkoutType === 'guest' && <i className="ri-check-line text-white text-sm"></i>}
                  </div>
                </div>
                <h3 className="text-lg font-medium text-brand-plum mb-2">Guest Checkout</h3>
                <p className="text-sm text-brand-plum/60">Quick checkout without creating an account</p>
                {user && <p className="text-xs text-brand-burgundy mt-2">You are logged in</p>}
              </button>

              <button
                onClick={() => setCheckoutType('account')}
                className={`p-6 rounded-sm border transition-all text-left cursor-pointer ${checkoutType === 'account'
                  ? 'border-brand-burgundy bg-brand-latte/30'
                  : 'border-brand-burgundy/15 hover:border-brand-burgundy/40'
                  }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <i className="ri-account-circle-line text-3xl text-brand-burgundy"></i>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${checkoutType === 'account' ? 'border-brand-burgundy bg-brand-burgundy' : 'border-brand-burgundy/20'
                    }`}>
                    {checkoutType === 'account' && <i className="ri-check-line text-white text-sm"></i>}
                  </div>
                </div>
                <h3 className="text-lg font-medium text-brand-plum mb-2">{user ? 'My Account' : 'Create Account'}</h3>
                <p className="text-sm text-brand-plum/60">
                  {user ? `Logged in as ${user.email}` : 'Save info, track orders & earn loyalty points'}
                </p>
              </button>
            </div>
          </div>
        )}

        <CheckoutSteps currentStep={currentStep} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          <div className="lg:col-span-2">
            {currentStep === 1 && (
              <>
                <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-6 mb-6">
                  <h2 className="font-serif italic text-xl text-brand-burgundy mb-6">Shipping Information</h2>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-brand-plum mb-2">
                          First Name *
                        </label>
                        <input
                          type="text"
                          value={shippingData.firstName}
                          onChange={(e) => setShippingData({ ...shippingData, firstName: e.target.value })}
                          className={`boutique-input ${errors.firstName ? 'border-red-500' : ''}`}
                          placeholder="John"
                        />
                        {errors.firstName && <p className="text-sm text-red-600 mt-1">{errors.firstName}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-brand-plum mb-2">
                          Last Name *
                        </label>
                        <input
                          type="text"
                          value={shippingData.lastName}
                          onChange={(e) => setShippingData({ ...shippingData, lastName: e.target.value })}
                          className={`boutique-input ${errors.lastName ? 'border-red-500' : ''}`}
                          placeholder="Doe"
                        />
                        {errors.lastName && <p className="text-sm text-red-600 mt-1">{errors.lastName}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-brand-plum mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        value={shippingData.email}
                        readOnly={!!user} // Make read-only if logged in (optional, but safer)
                        onChange={(e) => setShippingData({ ...shippingData, email: e.target.value })}
                        className={`boutique-input ${errors.email ? 'border-red-500' : ''} ${user ? 'bg-brand-latte/40 cursor-not-allowed' : ''}`}
                        placeholder="you@example.com"
                      />
                      {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-brand-plum mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={shippingData.phone}
                        onChange={(e) => setShippingData({ ...shippingData, phone: e.target.value })}
                        className={`boutique-input ${errors.phone ? 'border-red-500' : ''}`}
                        placeholder={outsideGhana ? '+44 / +1 / your country code' : '+233 XX XXX XXXX'}
                      />
                      {errors.phone && <p className="text-sm text-red-600 mt-1">{errors.phone}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-brand-plum mb-2">
                        Street name *
                      </label>
                      <input
                        type="text"
                        value={shippingData.address}
                        onChange={(e) => setShippingData({ ...shippingData, address: e.target.value })}
                        className={`boutique-input ${errors.address ? 'border-red-500' : ''}`}
                        placeholder="Street name, landmark, or nearby place"
                      />
                      {errors.address && <p className="text-sm text-red-600 mt-1">{errors.address}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-brand-plum mb-2">
                          City *
                        </label>
                        <input
                          type="text"
                          value={shippingData.city}
                          onChange={(e) => setShippingData({ ...shippingData, city: e.target.value })}
                          className={`boutique-input ${errors.city ? 'border-red-500' : ''}`}
                          placeholder={outsideGhana ? 'City' : 'Accra'}
                        />
                        {errors.city && <p className="text-sm text-red-600 mt-1">{errors.city}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-brand-plum mb-2">
                          {outsideGhana ? 'State / Province *' : 'Region *'}
                        </label>
                        {outsideGhana ? (
                          <input
                            type="text"
                            value={shippingData.region}
                            onChange={(e) => setShippingData({ ...shippingData, region: e.target.value })}
                            className={`boutique-input ${errors.region ? 'border-red-500' : ''}`}
                            placeholder="State, province, or region"
                          />
                        ) : (
                          <select
                            value={shippingData.region}
                            onChange={(e) => setShippingData({ ...shippingData, region: e.target.value })}
                            className={`boutique-input ${errors.region ? 'border-red-500' : ''}`}
                          >
                            <option value="">Select Region</option>
                            {ghanaRegions.map((region) => (
                              <option key={region} value={region}>{region}</option>
                            ))}
                          </select>
                        )}
                        {errors.region && <p className="text-sm text-red-600 mt-1">{errors.region}</p>}
                      </div>
                    </div>

                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => toggleOutsideGhana(!outsideGhana)}
                        className="text-sm text-brand-burgundy/70 hover:text-brand-burgundy underline underline-offset-4 transition-colors"
                      >
                        {outsideGhana ? 'Ordering from Ghana instead?' : 'Ordering from outside Ghana?'}
                      </button>
                      {outsideGhana && (
                        <div className="mt-3 space-y-3 border border-brand-burgundy/10 bg-brand-latte/20 rounded-sm p-4">
                          <p className="text-xs text-brand-plum/55 leading-relaxed">
                            You&apos;ll still pay in Ghana cedis (GH₵). Outside Ghana, TapTap Send or a similar app can send to our MoMo number.
                          </p>
                          <div>
                            <label className="block text-sm font-medium text-brand-plum mb-2">
                              Country *
                            </label>
                            <input
                              type="text"
                              value={shippingData.country}
                              onChange={(e) => setShippingData({ ...shippingData, country: e.target.value })}
                              className={`boutique-input ${errors.country ? 'border-red-500' : ''}`}
                              placeholder="e.g. United Kingdom, United States, Canada"
                            />
                            {errors.country && <p className="text-sm text-red-600 mt-1">{errors.country}</p>}
                          </div>
                        </div>
                      )}
                    </div>

                    {checkoutType === 'account' && (
                      <label className="flex items-center space-x-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={saveAddress}
                          onChange={(e) => setSaveAddress(e.target.checked)}
                          className="w-5 h-5 text-brand-burgundy rounded border-brand-burgundy/30 focus:ring-brand-gold/50"
                        />
                        <span className="text-sm text-brand-plum/70">Save this address for future orders</span>
                      </label>
                    )}
                  </div>

                  <button
                    onClick={handleContinueToDelivery}
                    className="boutique-btn-primary w-full mt-6"
                  >
                    Continue to Delivery
                  </button>
                </div>


              </>
            )}

            {currentStep === 2 && (
              <>
                <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-6 mb-6">
                  <h2 className="font-serif italic text-xl text-brand-burgundy mb-2">Delivery Method</h2>
                  <p className="text-sm text-brand-plum/60 mb-6 leading-relaxed">
                    Next you&apos;ll pay via MoMo to {MOMO_NUMBER_DISPLAY}
                    {outsideGhana
                      ? ' — guests abroad can use TapTap Send (or similar) to that same number. '
                      : ' — '}
                    You have {MOMO_PAYMENT_WINDOW_MINUTES} minutes to complete transfer.
                  </p>
                  <div className="space-y-4">
                    <label className={`flex items-center justify-between p-4 border rounded-sm cursor-pointer transition-colors ${deliveryMethod === 'pickup' ? 'border-brand-burgundy bg-brand-latte/30' : 'border-brand-burgundy/15 hover:border-brand-burgundy/40'
                      }`}>
                      <div className="flex items-center space-x-4">
                        <input
                          type="radio"
                          name="delivery"
                          value="pickup"
                          checked={deliveryMethod === 'pickup'}
                          onChange={(e) => setDeliveryMethod(e.target.value)}
                          className="w-5 h-5 text-brand-burgundy"
                        />
                        <div>
                          <p className="font-medium text-brand-plum">Store Pickup</p>
                          <p className="text-sm text-brand-plum/60">Pick up from our store, Ready in 24 hours</p>
                        </div>
                      </div>
                      <p className="font-semibold text-brand-burgundy">FREE</p>
                    </label>

                    <label className={`flex items-center justify-between p-4 border rounded-sm cursor-pointer transition-colors ${deliveryMethod === 'doorstep' ? 'border-brand-burgundy bg-brand-latte/30' : 'border-brand-burgundy/15 hover:border-brand-burgundy/40'
                      }`}>
                      <div className="flex items-center space-x-4">
                        <input
                          type="radio"
                          name="delivery"
                          value="doorstep"
                          checked={deliveryMethod === 'doorstep'}
                          onChange={(e) => setDeliveryMethod(e.target.value)}
                          className="w-5 h-5 text-brand-burgundy"
                        />
                        <div>
                          <p className="font-medium text-brand-plum">Doorstep Delivery</p>
                          <p className="text-sm text-brand-plum/60">
                            {outsideGhana
                              ? 'We will contact you about international delivery options and cost'
                              : 'We will contact you with the delivery cost'}
                          </p>
                        </div>
                      </div>
                      <p className="font-semibold text-brand-gold text-sm">At a Cost</p>
                    </label>

                    {/* Comprehensive delivery options - to be re-enabled later
                    <label className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition-colors ${deliveryMethod === 'accra' ? 'border-brand-burgundy bg-brand-latte/40' : 'border-brand-burgundy/20 hover:border-brand-burgundy/40'
                      }`}>
                      <div className="flex items-center space-x-4">
                        <input type="radio" name="delivery" value="accra" checked={deliveryMethod === 'accra'} onChange={(e) => setDeliveryMethod(e.target.value)} className="w-5 h-5 text-brand-burgundy" />
                        <div>
                          <p className="font-semibold text-gray-900">Accra Delivery</p>
                          <p className="text-sm text-gray-600">Delivery within Accra</p>
                        </div>
                      </div>
                      <p className="font-bold text-gray-900">GH₵ 40.00</p>
                    </label>
                    <label className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition-colors ${deliveryMethod === 'outside-accra' ? 'border-brand-burgundy bg-brand-latte/40' : 'border-brand-burgundy/20 hover:border-brand-burgundy/40'
                      }`}>
                      <div className="flex items-center space-x-4">
                        <input type="radio" name="delivery" value="outside-accra" checked={deliveryMethod === 'outside-accra'} onChange={(e) => setDeliveryMethod(e.target.value)} className="w-5 h-5 text-brand-burgundy" />
                        <div>
                          <p className="font-semibold text-gray-900">Outside Accra Delivery</p>
                          <p className="text-sm text-gray-600">Delivery to bus stations (VIP, OA, STC, etc.)</p>
                        </div>
                      </div>
                      <p className="font-bold text-gray-900">GH₵ 30.00</p>
                    </label>
                    */}
                  </div>

                  <div className="flex flex-col-reverse md:flex-row gap-4 mt-6">
                    <button
                      onClick={() => setCurrentStep(1)}
                      disabled={isLoading}
                      className="boutique-btn-secondary flex-1 disabled:opacity-50"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleContinueToPayment}
                      disabled={isLoading}
                      className="boutique-btn-primary flex-1 disabled:opacity-70"
                    >
                      {isLoading ? (
                        <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-brand-cream" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing...
                        </>
                      ) : (
                        'Place order & pay with MoMo'
                      )}
                    </button>
                  </div>
                </div>


              </>
            )}

            {/* Step 3 removed - payment now initiates directly from step 2 */}
          </div>

          <div className="lg:col-span-1">
            <OrderSummary
              items={cart}
              subtotal={subtotal}
              shipping={shippingCost}
              tax={tax}
              discount={discountTotal}
              total={total}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
