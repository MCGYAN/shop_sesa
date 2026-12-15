'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_SIZE_GUIDE, type SizeGuideConfig } from '@/lib/size-guide';

interface SizeGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SizeGuideModal({ isOpen, onClose }: SizeGuideModalProps) {
  const [guide, setGuide] = useState<SizeGuideConfig>(DEFAULT_SIZE_GUIDE);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch('/api/storefront/size-guide', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data?.rows) && data.rows.length > 0) {
          setGuide({
            note:
              typeof data.note === 'string' && data.note.trim()
                ? data.note
                : DEFAULT_SIZE_GUIDE.note,
            rows: data.rows,
          });
        }
      } catch {
        // Keep default
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20">
        <div
          className="fixed inset-0 bg-brand-burgundy/40 transition-opacity"
          onClick={onClose}
        />

        <div className="relative bg-brand-cream w-full max-w-3xl border border-brand-burgundy/15 shadow-lg">
          <div className="flex items-center justify-between px-6 py-5 border-b border-brand-burgundy/10">
            <h2 className="font-serif italic text-2xl text-brand-burgundy font-light">Size guide</h2>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center hover:bg-brand-latte/60 transition-colors"
              aria-label="Close"
            >
              <i className="ri-close-line text-2xl text-brand-burgundy" />
            </button>
          </div>

          <div className="p-6">
            <p className="text-brand-mocha/70 text-sm font-light mb-6">{guide.note}</p>

            <div className="overflow-x-auto border border-brand-burgundy/10">
              <table className="w-full text-sm text-left">
                <thead className="bg-white/50 text-[10px] uppercase tracking-[0.18em] text-brand-mocha">
                  <tr>
                    <th className="px-4 py-3 font-medium">Size</th>
                    <th className="px-4 py-3 font-medium">Bust</th>
                    <th className="px-4 py-3 font-medium">Waist</th>
                    <th className="px-4 py-3 font-medium">Hip</th>
                  </tr>
                </thead>
                <tbody>
                  {guide.rows.map((row) => (
                    <tr key={row.size} className="border-t border-brand-burgundy/10 text-brand-plum">
                      <td className="px-4 py-3 font-medium">{row.size}</td>
                      <td className="px-4 py-3 font-light">{row.bust}</td>
                      <td className="px-4 py-3 font-light">{row.waist}</td>
                      <td className="px-4 py-3 font-light">{row.hip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
