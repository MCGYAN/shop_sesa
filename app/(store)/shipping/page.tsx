import Link from 'next/link';
import PageHero from '@/components/PageHero';

export default function ShippingPage() {
  const deliveryOptions = [
    {
      type: 'Standard Delivery',
      time: '2-5 Business Days',
      cost: 'GHS 20',
      description: 'Perfect for regular orders with no rush',
      icon: 'ri-truck-line'
    },
    {
      type: 'Express Delivery',
      time: 'Next Day',
      cost: 'GHS 40',
      description: 'Available for Accra & Kumasi orders placed before 2pm',
      icon: 'ri-rocket-line'
    },
    {
      type: 'Store Pickup',
      time: 'Same Day',
      cost: 'FREE',
      description: 'Collect from our Accra location',
      icon: 'ri-store-2-line'
    }
  ];

  const zones = [
    {
      zone: 'Zone 1 - Accra Metro',
      areas: 'East Legon, Osu, Labone, Airport, Dzorwulu, Cantonments, Adabraka, Tema',
      standard: '1-2 days',
      express: 'Next day'
    },
    {
      zone: 'Zone 2 - Greater Accra',
      areas: 'Madina, Legon, Haatso, Achimota, Dansoman, Spintex, Teshie, Kasoa',
      standard: '2-3 days',
      express: 'Next day'
    },
    {
      zone: 'Zone 3 - Major Cities',
      areas: 'Kumasi, Takoradi, Cape Coast, Tamale, Sunyani, Ho, Koforidua',
      standard: '3-4 days',
      express: '1-2 days'
    },
    {
      zone: 'Zone 4 - Other Areas',
      areas: 'All other locations within Ghana',
      standard: '4-5 days',
      express: 'Not available'
    }
  ];

  return (
    <div className="min-h-screen bg-brand-cream">
      <PageHero
        eyebrow="Delivery, Done Right"
        title="Shipping & Delivery"
        subtitle="Fast, reliable delivery across Ghana. Free standard shipping on orders over GHS 300."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-16">
          <h2 className="font-serif italic text-3xl text-brand-burgundy mb-8 text-center">Delivery Options</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {deliveryOptions.map((option, index) => (
              <div key={index} className="bg-white/50 border border-brand-burgundy/15 p-8 rounded-sm hover:bg-brand-latte/40 transition-colors">
                <div className="w-14 h-14 bg-brand-latte/60 rounded-full flex items-center justify-center mb-6">
                  <i className={`${option.icon} text-2xl text-brand-burgundy`}></i>
                </div>
                <h3 className="font-serif italic text-2xl text-brand-burgundy mb-2">{option.type}</h3>
                <div className="text-brand-burgundy font-medium text-xl mb-2">{option.cost}</div>
                <div className="text-brand-plum/70 font-medium mb-4">{option.time}</div>
                <p className="text-brand-plum/70 leading-relaxed">{option.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-brand-latte/40 border border-brand-burgundy/15 rounded-sm p-8 mb-16 text-center">
          <div className="w-16 h-16 bg-brand-burgundy rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-gift-line text-3xl text-brand-cream"></i>
          </div>
          <h3 className="font-serif italic text-2xl text-brand-burgundy mb-3">Free Standard Shipping</h3>
          <p className="text-lg text-brand-plum/70">
            Spend GHS 300 or more and get <span className="font-medium text-brand-burgundy">FREE standard delivery</span> anywhere in Ghana
          </p>
        </div>

        <div className="mb-16">
          <h2 className="font-serif italic text-3xl text-brand-burgundy mb-8">Delivery Zones & Timeframes</h2>
          <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-brand-latte/40">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-brand-burgundy">Zone</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-brand-burgundy">Areas Covered</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-brand-burgundy">Standard</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-brand-burgundy">Express</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-burgundy/15">
                  {zones.map((zone, index) => (
                    <tr key={index} className="hover:bg-brand-latte/30">
                      <td className="px-6 py-4 font-medium text-brand-plum">{zone.zone}</td>
                      <td className="px-6 py-4 text-brand-plum/70 text-sm">{zone.areas}</td>
                      <td className="px-6 py-4 text-brand-plum">{zone.standard}</td>
                      <td className="px-6 py-4 text-brand-plum">{zone.express}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div>
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">How Shipping Works</h2>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-brand-latte/60 rounded-full flex items-center justify-center">
                  <span className="font-medium text-brand-burgundy">1</span>
                </div>
                <div>
                  <h3 className="font-medium text-brand-plum mb-2">Order Processing</h3>
                  <p className="text-brand-plum/70 leading-relaxed">
                    Orders placed before 2pm are processed same day. We carefully pack your items and prepare them for dispatch.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-brand-latte/60 rounded-full flex items-center justify-center">
                  <span className="font-medium text-brand-burgundy">2</span>
                </div>
                <div>
                  <h3 className="font-medium text-brand-plum mb-2">Dispatch</h3>
                  <p className="text-brand-plum/70 leading-relaxed">
                    Your order is handed to our trusted delivery partner. You'll receive a tracking number via email and SMS.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-brand-latte/60 rounded-full flex items-center justify-center">
                  <span className="font-medium text-brand-burgundy">3</span>
                </div>
                <div>
                  <h3 className="font-medium text-brand-plum mb-2">Track Your Order</h3>
                  <p className="text-brand-plum/70 leading-relaxed">
                    Use your tracking number to monitor your delivery in real-time. You'll get updates at each stage.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 bg-brand-latte/60 rounded-full flex items-center justify-center">
                  <span className="font-medium text-brand-burgundy">4</span>
                </div>
                <div>
                  <h3 className="font-medium text-brand-plum mb-2">Delivery</h3>
                  <p className="text-brand-plum/70 leading-relaxed">
                    Our delivery partner will contact you before arrival. Sign for your package and enjoy your purchase!
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">Important Information</h2>
            <div className="bg-brand-latte/40 border border-brand-burgundy/15 rounded-sm p-6 space-y-6">
              <div>
                <h3 className="font-medium text-brand-plum mb-2 flex items-center gap-2">
                  <i className="ri-time-line text-brand-burgundy"></i>
                  Cut-off Times
                </h3>
                <p className="text-brand-plum/70 leading-relaxed text-sm">
                  Orders placed before 2pm are dispatched same day. Orders after 2pm are dispatched next business day.
                </p>
              </div>

              <div>
                <h3 className="font-medium text-brand-plum mb-2 flex items-center gap-2">
                  <i className="ri-calendar-line text-brand-burgundy"></i>
                  Business Days
                </h3>
                <p className="text-brand-plum/70 leading-relaxed text-sm">
                  Delivery timeframes exclude weekends and public holidays. We process orders Monday to Friday.
                </p>
              </div>

              <div>
                <h3 className="font-medium text-brand-plum mb-2 flex items-center gap-2">
                  <i className="ri-phone-line text-brand-burgundy"></i>
                  Delivery Contact
                </h3>
                <p className="text-brand-plum/70 leading-relaxed text-sm">
                  Our delivery partner will call you before arrival. Please ensure your phone number is correct and reachable.
                </p>
              </div>

              <div>
                <h3 className="font-medium text-brand-plum mb-2 flex items-center gap-2">
                  <i className="ri-home-line text-brand-burgundy"></i>
                  Failed Deliveries
                </h3>
                <p className="text-brand-plum/70 leading-relaxed text-sm">
                  If you're unavailable, we'll attempt delivery twice. After that, the package is held at a collection point for 5 days.
                </p>
              </div>

              <div>
                <h3 className="font-medium text-brand-plum mb-2 flex items-center gap-2">
                  <i className="ri-secure-payment-line text-brand-burgundy"></i>
                  Package Security
                </h3>
                <p className="text-brand-plum/70 leading-relaxed text-sm">
                  All packages are insured during transit. Report any damage or missing items within 48 hours of delivery.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-8 mb-16">
          <h2 className="font-serif italic text-3xl text-brand-burgundy mb-6">Order Tracking</h2>
          <p className="text-brand-plum/70 mb-6 leading-relaxed">
            Track your order anytime using your order number and email address. You'll see real-time updates including:
          </p>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-brand-latte/60 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-checkbox-circle-line text-2xl text-brand-burgundy"></i>
              </div>
              <p className="font-medium text-brand-plum">Order Confirmed</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-brand-latte/60 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-package-line text-2xl text-brand-gold"></i>
              </div>
              <p className="font-medium text-brand-plum">Processing</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-brand-latte/60 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-truck-line text-2xl text-brand-burgundy"></i>
              </div>
              <p className="font-medium text-brand-plum">Out for Delivery</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-brand-latte/60 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-gift-line text-2xl text-brand-burgundy"></i>
              </div>
              <p className="font-medium text-brand-plum">Delivered</p>
            </div>
          </div>
          <div className="mt-8 text-center">
            <Link
              href="/order-tracking"
              className="boutique-btn-primary"
            >
              <i className="ri-map-pin-line"></i>
              Track Your Order
            </Link>
          </div>
        </div>

        <div className="bg-brand-latte/40 border border-brand-burgundy/15 rounded-sm p-8 text-center">
          <h2 className="font-serif italic text-3xl text-brand-burgundy mb-4">Need Help with Your Delivery?</h2>
          <p className="text-brand-plum/70 mb-6 leading-relaxed">
            Questions about shipping costs, delivery times, or tracking? Our customer service team is here to help.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="/contact"
              className="boutique-btn-secondary"
            >
              Contact Support
            </Link>
            <Link
              href="/faqs"
              className="boutique-btn-primary"
            >
              View FAQs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
