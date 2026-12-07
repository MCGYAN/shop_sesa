'use client';

import { usePWAInstall } from './PWAInstaller';

/** Quiet footer affordance with a soft luxury breathe. */
export default function FooterInstallButton() {
  const { canInstall, isInstalled, install } = usePWAInstall();

  if (isInstalled || !canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => {
        void install();
      }}
      className="sesa-breathe inline-flex items-center gap-1.5 text-[10px] md:text-[11px] uppercase tracking-[0.2em] font-medium hover:text-brand-burgundy transition-colors"
    >
      <i className="ri-download-2-line text-sm" aria-hidden />
      Add to home screen
    </button>
  );
}
