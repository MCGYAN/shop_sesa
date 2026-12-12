import { SITE_NAME } from '@/lib/site-brand';
import React from 'react';
import Image from 'next/image';

interface PageHeroProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
  eyebrow?: string;
  /** Compact height for utility pages (cart, account-adjacent) on mobile */
  compact?: boolean;
}

export default function PageHero({
  title,
  subtitle,
  backgroundImage,
  eyebrow = SITE_NAME,
  compact = false,
}: PageHeroProps) {
  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center bg-brand-cream ${
        compact ? 'min-h-[22vh] md:min-h-[32vh]' : 'min-h-[28vh] md:min-h-[40vh]'
      }`}
    >
      {backgroundImage ? (
        <div className="absolute inset-0">
          <Image
            src={backgroundImage}
            alt={title}
            fill
            className="object-cover opacity-45"
            priority
            quality={70}
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-cream/80 via-brand-cream/70 to-brand-cream" />
        </div>
      ) : (
        <div className="absolute inset-x-0 bottom-0 h-px bg-brand-burgundy/10" />
      )}

      <div
        className={`relative max-w-4xl mx-auto px-5 sm:px-6 lg:px-8 text-center z-10 flex flex-col items-center ${
          compact ? 'py-10 md:py-14' : 'py-12 md:py-18'
        }`}
      >
        <span className="text-brand-gold text-[10px] md:text-[11px] tracking-[0.32em] uppercase font-medium mb-3 md:mb-5">
          {eyebrow}
        </span>

        <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] text-brand-burgundy mb-3 md:mb-5 leading-[1.1] px-2 italic font-light">
          {title}
        </h1>

        <div className="sesa-burgundy-rule mb-3 md:mb-5" />

        {subtitle && (
          <p className="text-sm md:text-base text-brand-plum/55 max-w-xl mx-auto leading-relaxed font-light px-2">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
