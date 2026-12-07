'use client';

import { usePWAInstall } from './PWAInstaller';

/** Quiet footer affordance — no modal, no bottom sheet. */
export default function FooterInstallButton() {
  const { canInstall, isInstalled, install } = usePWAInstall();

  if (isInstalled || !canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => {
        void install();
      }}
      className="inline-flex items-center gap-1.5 text-[10px] md:text-[11px] uppercase tracking-[0.18em] text-brand-mocha/55 hover:text-brand-burgundy transition-colors"
    >
      <i className="ri-download-2-line text-sm" aria-hidden />
      Add to home screen
    </button>
  );
}
