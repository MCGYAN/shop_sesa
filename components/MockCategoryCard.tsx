'use client';

import Link from 'next/link';

type Props = {
  label: string;
  href: string;
  image?: string;
  index?: number;
};

export default function MockCategoryCard({ label, href, index = 0 }: Props) {
  return (
    <Link
      href={href}
      className="group relative flex flex-col overflow-hidden border border-brand-burgundy/10 bg-brand-ivory transition-all duration-500 ease-boutique hover:border-brand-gold/40 hover:shadow-boutique active:scale-[0.985]"
    >
      <div className="relative aspect-[3/4] flex flex-col items-start justify-end p-5 md:p-7 bg-gradient-to-b from-brand-cream to-brand-latte/80">
        <span className="absolute top-5 right-5 md:top-7 md:right-7 font-serif text-2xl md:text-3xl text-brand-burgundy/[0.12] tabular-nums tracking-tight group-hover:text-brand-gold/35 transition-colors duration-500">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="font-serif text-xl md:text-2xl text-brand-plum tracking-wide leading-snug group-hover:text-brand-burgundy transition-colors duration-500">
          {label}
        </span>
        <span className="mt-3 text-[10px] uppercase tracking-[0.24em] text-brand-mocha/50 group-hover:text-brand-gold transition-colors duration-500">
          Explore
        </span>
      </div>
    </Link>
  );
}
