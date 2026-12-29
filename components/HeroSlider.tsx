'use client';

import { useEffect, useState } from 'react';
import type { HeroSlide } from '@/lib/homepage-hero';

const INTERVAL_MS = 2000;

export default function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [slides]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [slides.length]);

  const slide = slides[index] ?? slides[0];
  if (!slide) return null;

  return (
    <div className="absolute inset-0 overflow-hidden bg-brand-cream" aria-hidden>
      <picture>
        <source media="(min-width: 768px)" srcSet={slide.desktop} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={`${slide.id}-${slide.mobile}-${slide.desktop}`}
          src={slide.mobile}
          alt={slide.alt || 'SESA campaign'}
          className="absolute inset-0 h-full w-full object-cover object-center md:object-[right_center]"
          fetchPriority={index === 0 ? 'high' : 'auto'}
          decoding="async"
        />
      </picture>
    </div>
  );
}
