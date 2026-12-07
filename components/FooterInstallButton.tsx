'use client';

import { usePWAInstall } from './PWAInstaller';

/** Quiet footer install CTA — clear copy, soft glow, no modal. */
export default function FooterInstallButton() {
  const { canInstall, isInstalled, install } = usePWAInstall();

  if (isInstalled || !canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => {
        void install();
      }}
      className="animate-luxury-breathe group inline-flex max-w-[20rem] flex-col items-center gap-1 border border-brand-burgundy/15 px-5 py-3 text-center transition-colors hover:border-brand-burgundy/35"
      aria-label="Save SESA on your phone so it opens like an app"
    >
      <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-brand-burgundy font-medium">
        <i className="ri-smartphone-line text-sm text-brand-gold" aria-hidden />
        Save SESA on your phone
      </span>
      <span className="text-[11px] leading-snug text-brand-mocha/70 font-light normal-case tracking-normal">
        Tap once — it stays on your phone and opens like an app.
      </span>
    </button>
  );
}
