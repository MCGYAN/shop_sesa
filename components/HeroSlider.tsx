'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { DEFAULT_HOMEPAGE_HERO, type HeroSlide } from '@/lib/homepage-hero';
import { shouldBypassVercelImageOptimizer } from '@/lib/image-cdn';

const INTERVAL_MS = 2000;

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
        // Allow browser/CDN cache — API already sends Cache-Control.
        const res = await fetch('/api/storefront/homepage-hero');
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

  const slide = slides[index];
  if (!slide) return null;

  const src = isDesktop ? slide.desktop : slide.mobile;
  const bypass = shouldBypassVercelImageOptimizer(src);

  return (
    <div className="absolute inset-0 overflow-hidden bg-brand-cream" aria-hidden>
      <Image
        key={src}
        src={src}
        alt={slide.alt || 'SESA campaign'}
        fill
        priority
        fetchPriority="high"
        quality={78}
        sizes="100vw"
        unoptimized={bypass}
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: isDesktop ? 'right center' : 'center center' }}
      />
    </div>
  );
}
