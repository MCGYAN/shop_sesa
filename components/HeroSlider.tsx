'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { HERO_SLIDES } from '@/lib/site-brand';

/** Slower rotation so slide 2+ don't fight LCP bandwidth */
const INTERVAL_MS = 5500;

export default function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const apply = () => setIsDesktop(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (HERO_SLIDES.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % HERO_SLIDES.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, []);

  // Only paint current + previous for fade (keeps DOM/network light)
  const slideCount = HERO_SLIDES.length;
  const prev = (index - 1 + slideCount) % slideCount;
  const visible = slideCount <= 1 ? [0] : [prev, index];

  return (
    <div className="absolute inset-0 overflow-hidden bg-brand-cream" aria-hidden>
      {visible.map((i) => {
        const slide = HERO_SLIDES[i];
        const src = isDesktop ? slide.desktop : slide.mobile;
        const active = i === index;
        return (
          <Image
            key={`${src}-${i}`}
            src={src}
            alt={slide.alt}
            fill
            priority={i === 0}
            fetchPriority={i === 0 ? 'high' : 'low'}
            // Full-res masters; keep encode quality high so faces stay sharp
            quality={92}
            sizes="100vw"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
              active ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ objectPosition: isDesktop ? 'right center' : 'center center' }}
          />
        );
      })}
    </div>
  );
}
