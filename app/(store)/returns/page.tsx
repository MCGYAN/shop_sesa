'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import PageHero from '@/components/PageHero';

const mockOrders = [
  {
    id: 'ORD-2024-156',
    date: '2024-01-20',
    items: [
      {
        id: 1,
        name: 'Premium Leather Crossbody Bag',
        price: 289,
        image: 'https://readdy.ai/api/search-image?query=elegant%20premium%20leather%20crossbody%20bag%20in%20deep%20forest%20green%20color%20on%20clean%20minimal%20white%20studio%20background%20with%20soft%20natural%20lighting%20showcasing%20luxury%20craftsmanship&width=400&height=400&seq=return1&orientation=squarish',
        returnable: true
      },
      {
        id: 2,
        name: 'Minimalist Ceramic Vase Set',
        price: 159,
        image: 'https://readdy.ai/api/search-image?query=modern%20minimalist%20ceramic%20vase%20set%20in%20matte%20cream%20and%20charcoal%20colors%20on%20pristine%20white%20background%20elegant%20home%20decor%20sophisticated%20styling&width=400&height=400&seq=return2&orientation=squarish',
        returnable: true
      }
    ]
  }
];

export default function ReturnsPortalPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [returnReasons, setReturnReasons] = useState<Record<number, string>>({});
  const [returnType, setReturnType] = useState<'refund' | 'exchange'>('refund');
  const [isLoading, setIsLoading] = useState(false);
  const [foundOrder, setFoundOrder] = useState<any>(null);

  const reasons = [
    'Wrong size/fit',
    'Wrong item received',
    'Defective/damaged item',
    'Not as described',
    'Changed my mind',
    'Better price elsewhere',
    'No longer needed',
    'Other'
  ];

  const handleFindOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setFoundOrder(mockOrders[0]);
      setIsLoading(false);
      setStep(2);
    }, 1000);
  };

  const toggleItemSelection = (itemId: number) => {
    setSelectedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleSubmitReturn = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      router.push('/returns/confirmation');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-brand-cream">
      <PageHero title="Returns Portal" subtitle="Start your return or exchange process" />
      <div className="py-12">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center flex-1">
                  <div className={`w-10 h-10 flex items-center justify-center rounded-full font-serif italic font-semibold ${
                    i <= step ? 'bg-brand-burgundy text-brand-cream' : 'bg-brand-latte/40 text-brand-plum/40'
                  }`}>
                    {i < step ? <i className="ri-check-line"></i> : i}
                  </div>
                  {i < 3 && (
                    <div className={`flex-1 h-px mx-4 ${
                      i < step ? 'bg-brand-burgundy' : 'bg-brand-burgundy/15'
                    }`}></div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-sm font-medium text-brand-plum">Find Order</span>
              <span className="text-sm font-medium text-brand-plum">Select Items</span>
              <span className="text-sm font-medium text-brand-plum">Submit</span>
            </div>
          </div>

          {step === 1 && (
            <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-8">
              <h2 className="font-serif italic text-2xl text-brand-burgundy mb-6">Find Your Order</h2>
              <form onSubmit={handleFindOrder} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-brand-plum mb-2">
                    Order Number *
                  </label>
                  <input
                    type="text"
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    className="boutique-input"
                    placeholder="ORD-2024-156"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-brand-plum mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="boutique-input"
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="boutique-btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Finding Order...' : 'Find Order'}
                </button>
              </form>

              <div className="mt-8 p-4 bg-brand-latte/30 border border-brand-burgundy/15 rounded-sm">
                <div className="flex items-start space-x-3">
                  <i className="ri-information-line text-xl text-brand-burgundy mt-0.5"></i>
                  <div className="text-sm text-brand-mocha">
                    <p className="font-medium mb-1 text-brand-plum">Return Policy Highlights</p>
                    <ul className="space-y-1">
                      <li>• Returns accepted within 30 days of delivery</li>
                      <li>• Items must be unused with original tags</li>
                      <li>• Free return shipping for defective items</li>
                      <li>• Refunds processed within 5-7 business days</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && foundOrder && (
            <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-8">
              <h2 className="font-serif italic text-2xl text-brand-burgundy mb-6">Select Items to Return</h2>
              
              <div className="mb-6 p-4 bg-brand-latte/30 rounded-sm">
                <p className="text-sm text-brand-plum/70">
                  Order #{foundOrder.id} • Placed on {foundOrder.date}
                </p>
              </div>

              <div className="space-y-4 mb-8">
                {foundOrder.items.map((item: any) => (
                  <div key={item.id} className="border border-brand-burgundy/15 rounded-sm p-4">
                    <div className="flex items-start space-x-4">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(item.id)}
                        onChange={() => toggleItemSelection(item.id)}
                        className="mt-1 w-5 h-5 text-brand-burgundy rounded border-brand-burgundy/30 focus:ring-brand-gold/50"
                      />
                      <div className="w-20 h-20 flex-shrink-0 bg-brand-latte/40 rounded-sm overflow-hidden">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover object-top" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-brand-plum mb-1">{item.name}</p>
                        <p className="text-lg font-serif italic text-brand-burgundy mb-3">GH₵{item.price.toFixed(2)}</p>
                        
                        {selectedItems.includes(item.id) && (
                          <div className="mt-4">
                            <label className="block text-sm font-medium text-brand-plum mb-2">
                              Reason for return *
                            </label>
                            <select
                              value={returnReasons[item.id] || ''}
                              onChange={(e) => setReturnReasons({
                                ...returnReasons,
                                [item.id]: e.target.value
                              })}
                              className="boutique-input pr-8"
                              required
                            >
                              <option value="">Select a reason</option>
                              {reasons.map((reason) => (
                                <option key={reason} value={reason}>{reason}</option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mb-8">
                <label className="block text-sm font-medium text-brand-plum mb-3">
                  What would you like to do? *
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setReturnType('refund')}
                    className={`p-4 rounded-sm border text-left transition-all ${
                      returnType === 'refund'
                        ? 'border-brand-burgundy bg-brand-latte/30'
                        : 'border-brand-burgundy/15 hover:border-brand-burgundy/40'
                    }`}
                  >
                    <i className="ri-refund-line text-2xl text-brand-burgundy mb-2"></i>
                    <p className="font-medium text-brand-plum">Get a Refund</p>
                    <p className="text-sm text-brand-plum/60 mt-1">Money back to original payment</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReturnType('exchange')}
                    className={`p-4 rounded-sm border text-left transition-all ${
                      returnType === 'exchange'
                        ? 'border-brand-burgundy bg-brand-latte/30'
                        : 'border-brand-burgundy/15 hover:border-brand-burgundy/40'
                    }`}
                  >
                    <i className="ri-exchange-line text-2xl text-brand-burgundy mb-2"></i>
                    <p className="font-medium text-brand-plum">Exchange Item</p>
                    <p className="text-sm text-brand-plum/60 mt-1">Get a different size or color</p>
                  </button>
                </div>
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={() => setStep(1)}
                  className="boutique-btn-secondary flex-1"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={selectedItems.length === 0 || !selectedItems.every(id => returnReasons[id])}
                  className="boutique-btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-8">
              <h2 className="font-serif italic text-2xl text-brand-burgundy mb-6">Review & Submit</h2>

              <div className="mb-8">
                <h3 className="font-medium text-brand-plum mb-4">Return Summary</h3>
                <div className="space-y-3">
                  {foundOrder.items
                    .filter((item: any) => selectedItems.includes(item.id))
                    .map((item: any) => (
                      <div key={item.id} className="flex items-center justify-between p-4 bg-brand-latte/30 rounded-sm">
                        <div>
                          <p className="font-medium text-brand-plum">{item.name}</p>
                          <p className="text-sm text-brand-plum/60">Reason: {returnReasons[item.id]}</p>
                        </div>
                        <p className="font-serif italic text-brand-burgundy">GH₵{item.price.toFixed(2)}</p>
                      </div>
                    ))}
                </div>
              </div>

              <div className="mb-8 p-6 border border-brand-burgundy/15 bg-brand-latte/30 rounded-sm">
                <h3 className="font-medium text-brand-plum mb-4">Next Steps</h3>
                <ol className="space-y-2 text-sm text-brand-mocha">
                  <li className="flex items-start space-x-2">
                    <span className="font-semibold text-brand-burgundy">1.</span>
                    <span>Print your prepaid return label (sent to your email)</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="font-semibold text-brand-burgundy">2.</span>
                    <span>Pack items securely in original packaging</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="font-semibold text-brand-burgundy">3.</span>
                    <span>Attach the label and drop off at any shipping location</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <span className="font-semibold text-brand-burgundy">4.</span>
                    <span>Track your return status in your account</span>
                  </li>
                </ol>
              </div>

              <div className="flex space-x-4">
                <button
                  onClick={() => setStep(2)}
                  className="boutique-btn-secondary flex-1"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmitReturn}
                  disabled={isLoading}
                  className="boutique-btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Submitting...' : 'Submit Return Request'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
