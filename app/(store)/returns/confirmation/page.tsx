'use client';

import Link from 'next/link';

export default function ReturnConfirmationPage() {
  const returnId = `RET-2024-${Math.floor(Math.random() * 10000)}`;

  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white/50 border border-brand-burgundy/15 rounded-sm p-8 text-center">
          <div className="w-20 h-20 flex items-center justify-center bg-brand-latte/40 rounded-full mx-auto mb-6">
            <i className="ri-check-line text-4xl text-brand-burgundy"></i>
          </div>

          <h1 className="font-serif italic text-3xl text-brand-burgundy mb-4">Return Request Submitted!</h1>
          <p className="text-brand-plum/70 mb-2">Your return has been successfully processed</p>
          <p className="text-sm text-brand-plum/50 mb-8">
            Return ID: <span className="font-semibold text-brand-plum">{returnId}</span>
          </p>

          <div className="mb-8 p-6 bg-brand-latte/30 border border-brand-burgundy/15 rounded-sm text-left">
            <h2 className="font-medium text-brand-plum mb-4 flex items-center">
              <i className="ri-mail-line text-2xl text-brand-burgundy mr-2"></i>
              Check Your Email
            </h2>
            <p className="text-sm text-brand-mocha mb-3">
              We've sent you an email with:
            </p>
            <ul className="text-sm text-brand-mocha space-y-2">
              <li className="flex items-start space-x-2">
                <i className="ri-checkbox-circle-fill text-brand-burgundy mt-0.5"></i>
                <span>Prepaid return shipping label</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="ri-checkbox-circle-fill text-brand-burgundy mt-0.5"></i>
                <span>Packing instructions</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="ri-checkbox-circle-fill text-brand-burgundy mt-0.5"></i>
                <span>Nearest drop-off locations</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="ri-checkbox-circle-fill text-brand-burgundy mt-0.5"></i>
                <span>Return tracking number</span>
              </li>
            </ul>
          </div>

          <div className="mb-8 text-left">
            <h2 className="font-medium text-brand-plum mb-4">What happens next?</h2>
            <div className="space-y-4">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 flex items-center justify-center bg-brand-latte/40 rounded-full flex-shrink-0">
                  <span className="font-serif italic font-semibold text-brand-burgundy">1</span>
                </div>
                <div>
                  <p className="font-medium text-brand-plum">Print Your Label</p>
                  <p className="text-sm text-brand-plum/60">Download and print the return label from your email</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 flex items-center justify-center bg-brand-latte/40 rounded-full flex-shrink-0">
                  <span className="font-serif italic font-semibold text-brand-burgundy">2</span>
                </div>
                <div>
                  <p className="font-medium text-brand-plum">Pack Your Items</p>
                  <p className="text-sm text-brand-plum/60">Securely pack items in original packaging with all tags</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 flex items-center justify-center bg-brand-latte/40 rounded-full flex-shrink-0">
                  <span className="font-serif italic font-semibold text-brand-burgundy">3</span>
                </div>
                <div>
                  <p className="font-medium text-brand-plum">Ship It Back</p>
                  <p className="text-sm text-brand-plum/60">Drop off at any authorized shipping location</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 flex items-center justify-center bg-brand-latte/40 rounded-full flex-shrink-0">
                  <span className="font-serif italic font-semibold text-brand-burgundy">4</span>
                </div>
                <div>
                  <p className="font-medium text-brand-plum">Get Your Refund</p>
                  <p className="text-sm text-brand-plum/60">Refund processed within 5-7 days after we receive your return</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Link
              href="/account"
              className="boutique-btn-primary w-full"
            >
              Track Return Status
            </Link>
            <Link
              href="/shop"
              className="boutique-btn-secondary w-full"
            >
              Continue Shopping
            </Link>
            <Link
              href="/support/ticket"
              className="block text-brand-burgundy hover:text-brand-plum font-medium whitespace-nowrap text-sm"
            >
              Need Help? Contact Support
            </Link>
          </div>
        </div>

        <div className="mt-8 bg-brand-latte/30 border border-brand-burgundy/15 rounded-sm p-6">
          <div className="flex items-start space-x-3">
            <i className="ri-alert-line text-2xl text-brand-burgundy mt-0.5"></i>
            <div>
              <p className="font-medium text-brand-plum mb-2">Important Reminders</p>
              <ul className="text-sm text-brand-mocha space-y-1">
                <li>• Return must be shipped within 7 days</li>
                <li>• Items must be unused with original tags</li>
                <li>• Keep your tracking number for reference</li>
                <li>• Refund will be issued to original payment method</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
