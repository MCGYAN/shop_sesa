'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { DEFAULT_HOMEPAGE_HERO, type HeroSlide } from '@/lib/homepage-hero';

/** Slower rotation so slide 2+ don't fight LCP bandwidth */
const INTERVAL_MS = 5500;

export default function HeroSlider() {
  const [slides, setSlides] = useState<HeroSlide[]>(DEFAULT_HOMEPAGE_HERO.slides);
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
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch('/api/storefront/homepage-hero', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        const nextSlides = Array.isArray(data?.slides) ? (data.slides as HeroSlide[]) : [];
        const usable = nextSlides.filter((s) => s?.desktop && s?.mobile);
        if (!cancelled && usable.length > 0) {
          setSlides(usable);
          setIndex(0);
        }
      } catch {
        // Keep DEFAULT_HOMEPAGE_HERO fallback
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [slides.length]);

  // Only paint current + previous for fade (keeps DOM/network light)
  const slideCount = slides.length;
  const prev = (index - 1 + slideCount) % slideCount;
  const visible = slideCount <= 1 ? [0] : [prev, index];

  return (
    <div className="absolute inset-0 overflow-hidden bg-brand-cream" aria-hidden>
      {visible.map((i) => {
        const slide = slides[i];
        if (!slide) return null;
        const src = isDesktop ? slide.desktop : slide.mobile;
        const active = i === index;
        return (
          <Image
            key={`${src}-${i}`}
            src={src}
            alt={slide.alt || 'SESA campaign'}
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
