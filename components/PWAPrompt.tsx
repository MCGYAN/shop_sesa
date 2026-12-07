'use client';

import { SITE_NAME, SITE_TAGLINE, SITE_URL, LOGO_PATH } from '@/lib/site-brand';
import { useState, useEffect } from 'react';
import { usePWAInstall } from './PWAInstaller';

export default function PWAPrompt() {
  const [showPrompt, setShowPrompt] = useState(false);
  const { canInstall, isInstalled, install } = usePWAInstall();

  useEffect(() => {
    if (isInstalled || !canInstall) return;

    const lastPromptTime = localStorage.getItem('pwaPromptTime');
    const daysSinceLastPrompt = lastPromptTime
      ? (Date.now() - parseInt(lastPromptTime)) / (1000 * 60 * 60 * 24)
      : 999;

    if (daysSinceLastPrompt > 7) {
      const timer = setTimeout(() => setShowPrompt(true), 5000);
      return () => clearTimeout(timer);
    }
  }, [canInstall, isInstalled]);

  const handleInstall = async () => {
    const accepted = await install();
    if (accepted) setShowPrompt(false);
    localStorage.setItem('pwaPromptTime', Date.now().toString());
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwaPromptTime', Date.now().toString());
  };

  if (!showPrompt || isInstalled) return null;

  const host = SITE_URL.replace(/^https?:\/\//, '');

  return (
    <>
      <div
        className="fixed inset-0 z-[9998] bg-brand-burgundy/25 backdrop-blur-sm"
        onClick={handleDismiss}
        aria-hidden
      />

      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-5 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          className="pointer-events-auto w-full max-w-sm bg-brand-ivory border border-brand-burgundy/10 shadow-[0_24px_80px_rgba(44,31,36,0.18)] overflow-hidden"
        >
          <div className="px-6 pt-6 pb-7">
            <div className="flex items-start gap-4 mb-7">
              <div className="w-14 h-14 overflow-hidden flex-shrink-0 bg-brand-cream border border-brand-burgundy/10 flex items-center justify-center">
                <img src={LOGO_PATH} alt={SITE_NAME} className="w-12 h-12 object-contain" />
              </div>
              <div className="min-w-0 pt-0.5">
                <p className="text-[10px] uppercase tracking-[0.28em] text-brand-gold font-medium mb-1.5">
                  {SITE_TAGLINE}
                </p>
                <h3
                  id="pwa-install-title"
                  className="font-serif text-2xl text-brand-burgundy italic font-light leading-none"
                >
                  {SITE_NAME}
                </h3>
                <p className="text-[11px] text-brand-mocha/60 mt-2 tracking-wide">{host}</p>
              </div>
            </div>

            <p className="text-sm text-brand-mocha/75 font-light leading-relaxed mb-6">
              Keep SESA close — shop faster, browse offline, and stay ready for what’s next.
            </p>

            <div className="grid grid-cols-3 gap-2.5 mb-7">
              {[
                { icon: 'ri-flashlight-line', label: 'Fast' },
                { icon: 'ri-wifi-off-line', label: 'Offline' },
                { icon: 'ri-notification-3-line', label: 'Alerts' },
              ].map((feature) => (
                <div
                  key={feature.label}
                  className="bg-brand-cream border border-brand-burgundy/8 px-2 py-3 text-center"
                >
                  <i className={`${feature.icon} text-brand-burgundy text-lg mb-1.5 block`} />
                  <span className="text-[10px] uppercase tracking-[0.14em] text-brand-mocha/70 font-medium">
                    {feature.label}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={handleInstall}
              className="w-full bg-brand-burgundy hover:bg-[#4a1828] text-brand-cream py-3.5 px-6 text-[11px] font-medium uppercase tracking-[0.2em] transition-colors flex items-center justify-center gap-2"
            >
              <i className="ri-download-2-line text-base" />
              Add to Home Screen
            </button>

            <button
              onClick={handleDismiss}
              className="w-full mt-3 py-2.5 text-[11px] uppercase tracking-[0.18em] text-brand-mocha/55 hover:text-brand-burgundy font-medium transition-colors"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
