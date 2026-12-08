'use client';

import {
  SITE_NAME,
  HERO_HEADLINE,
  HERO_SUBHEADLINE,
  HERO_CLOSER_HEADLINE,
  SITE_TAGLINE,
} from '@/lib/site-brand';
import { MOCK_SHOP_CATEGORIES, MOCK_FEATURED_PRODUCTS } from '@/lib/mock-catalog';
import Link from 'next/link';
import MockProductCard from '@/components/MockProductCard';
import AnimatedSection, { AnimatedGrid } from '@/components/AnimatedSection';
import HeroSlider from '@/components/HeroSlider';
import { usePageTitle } from '@/hooks/usePageTitle';

export default function Home() {
  usePageTitle('');

  const featured = MOCK_FEATURED_PRODUCTS.slice(0, 6);

  return (
    <main className="min-h-screen bg-brand-cream">
      {/* Hero — desktop left field / mobile top light field */}
      <section className="relative min-h-[100svh] overflow-hidden bg-brand-cream">
        <div className="absolute inset-0 md:hidden">
          <HeroSlider mobileOnly />
        </div>
        <div className="absolute inset-0 hidden md:block">
          <HeroSlider desktopOnly />
        </div>
        {/* Lavender mist overlay — 15% */}
        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{ backgroundColor: 'rgba(229, 230, 239, 0.15)' }}
          aria-hidden
        />
        <div className="relative z-10 flex min-h-[100svh] flex-col items-start px-6 pt-[max(4.25rem,5.5svh)] pb-[max(6.5rem,env(safe-area-inset-bottom))] text-left sm:px-8 md:justify-center md:px-12 md:pt-24 md:pb-16 lg:px-16 xl:px-24">
          <AnimatedSection className="max-w-[19rem] sm:max-w-md md:max-w-lg lg:max-w-xl">
            <p className="font-serif text-[clamp(2.55rem,11vw,6.5rem)] text-brand-burgundy leading-[0.88] tracking-[0.06em] mb-3 md:mb-4">
              {SITE_NAME}
            </p>

            {/* Tagline framed like before — gold rules outside the text so wraps stay clean */}
            <div className="flex items-center gap-3 mb-3 md:mb-6">
              <span className="h-px w-6 md:w-8 bg-brand-gold shrink-0" />
              <p className="text-[9px] sm:text-[10px] md:text-[11px] uppercase tracking-[0.2em] md:tracking-[0.26em] text-brand-burgundy font-medium leading-[1.55]">
                <span className="block whitespace-nowrap">For Every Version</span>
                <span className="block whitespace-nowrap">Of You.</span>
              </p>
              <span className="h-px w-6 md:w-8 bg-brand-gold shrink-0 self-center" />
            </div>

            <h1 className="font-serif text-[1.15rem] md:text-3xl text-brand-burgundy italic font-light leading-snug mb-0 md:mb-4">
              {HERO_HEADLINE}
            </h1>
            <p className="hidden md:block text-brand-mocha/85 text-base leading-relaxed font-light mb-10 max-w-md">
              {HERO_SUBHEADLINE}
            </p>
            {/* Desktop CTA stays with copy */}
            <Link
              href="/shop"
              className="mt-10 hidden md:inline-flex items-center justify-center px-10 py-3.5 bg-brand-burgundy text-brand-cream text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-500 hover:bg-[#6E2538]"
            >
              Shop Now
            </Link>
          </AnimatedSection>

          {/* Mobile CTA — solid button, thumb-zone, clear of faces */}
          <div className="mt-auto w-full max-w-[19rem] sm:max-w-md md:hidden">
            <Link
              href="/shop"
              className="inline-flex w-full items-center justify-center px-10 py-3.5 bg-brand-burgundy text-brand-cream text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-500 hover:bg-[#6E2538]"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </section>

      {/* Shop by category */}
      <section id="shop-by-category" className="py-20 md:py-28 bg-brand-cream scroll-mt-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <AnimatedSection className="mb-12 md:mb-16 text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-brand-gold mb-3 font-medium">
              Shop by category
            </p>
            <h2 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light mb-5">
              Move. Rest. Repeat.
            </h2>
            <div className="sesa-burgundy-rule" />
          </AnimatedSection>
          {/* Mobile — lookbook (label below) */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:hidden">
            {MOCK_SHOP_CATEGORIES.map((cat) => (
              <Link key={cat.id} href={cat.href} className="group block text-center">
                <div className="relative aspect-[3/4] overflow-hidden bg-brand-latte mb-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-boutique group-hover:scale-[1.02]"
                  />
                </div>
                <h3 className="font-serif text-xl text-brand-burgundy italic font-light mb-2">
                  {cat.label}
                </h3>
                <span className="inline-block text-[10px] uppercase tracking-[0.22em] text-brand-burgundy/55 border-b border-brand-burgundy/25 pb-0.5 transition-colors group-hover:text-brand-burgundy group-hover:border-brand-gold">
                  Shop now
                </span>
              </Link>
            ))}
          </div>

          {/* Desktop — full image, label below (same language as mobile) */}
          <div className="hidden md:grid md:grid-cols-2 gap-x-8 gap-y-14">
            {MOCK_SHOP_CATEGORIES.map((cat) => (
              <Link key={cat.id} href={cat.href} className="group block text-center">
                <div className="mb-6 overflow-hidden bg-brand-cream">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="mx-auto h-auto w-full max-h-[560px] object-contain transition-transform duration-700 ease-boutique group-hover:scale-[1.015]"
                  />
                </div>
                <h3 className="font-serif text-3xl text-brand-burgundy italic font-light mb-2">
                  {cat.label}
                </h3>
                <span className="inline-block text-[11px] uppercase tracking-[0.22em] text-brand-burgundy/55 border-b border-brand-burgundy/25 pb-0.5 transition-colors group-hover:text-brand-burgundy group-hover:border-brand-gold">
                  Shop now
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section id="featured-products" className="py-20 md:py-28 bg-brand-ivory scroll-mt-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <AnimatedSection className="mb-12 md:mb-16 text-center">
            <h2 className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-brand-gold font-medium mb-5">
              Featured products
            </h2>
            <div className="sesa-burgundy-rule" />
          </AnimatedSection>
          <AnimatedGrid className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14">
            {featured.map((product) => (
              <MockProductCard
                key={product.id}
                slug={product.slug}
                name={product.name}
                category={product.category}
                price={product.price}
                originalPrice={'originalPrice' in product ? product.originalPrice : undefined}
                image={product.image}
                tagline={product.tagline}
              />
            ))}
          </AnimatedGrid>
          <div className="text-center mt-14 md:mt-20">
            <Link href="/shop" className="boutique-btn-secondary">
              Shop all
            </Link>
          </div>
        </div>
      </section>

      {/* Closer */}
      <section className="py-24 md:py-32 bg-brand-cream">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <AnimatedSection>
            <div className="sesa-burgundy-rule mb-8" />
            <p className="font-serif text-[1.75rem] sm:text-3xl md:text-4xl text-brand-burgundy italic font-light leading-snug">
              {HERO_CLOSER_HEADLINE}
            </p>
            <div className="sesa-burgundy-rule mt-8" />
          </AnimatedSection>
        </div>
      </section>
    </main>
  );
}
