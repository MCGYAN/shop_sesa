'use client';

import { useEffect, useState } from 'react';
import { HERO_SLIDES } from '@/lib/site-brand';

const INTERVAL_MS = 2000;

type Props = {
  mobileOnly?: boolean;
  desktopOnly?: boolean;
};

export default function HeroSlider({ mobileOnly = false, desktopOnly = false }: Props) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (HERO_SLIDES.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % HERO_SLIDES.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden bg-brand-cream" aria-hidden>
      {HERO_SLIDES.map((slide, i) => {
        const src = desktopOnly ? slide.desktop : slide.mobile;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={slide.alt}
            decoding="async"
            fetchPriority={i === 0 ? 'high' : 'low'}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out ${
              i === index ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ objectPosition: desktopOnly ? 'right center' : 'center center' }}
          />
        );
      })}
    </div>
  );
}
