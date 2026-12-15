'use client';

import {
  SITE_NAME,
  HERO_HEADLINE,
  HERO_SUBHEADLINE,
  HERO_CLOSER_HEADLINE,
  SITE_TAGLINE,
} from '@/lib/site-brand';
import { MOCK_SHOP_CATEGORIES, MOCK_FEATURED_PRODUCTS } from '@/lib/mock-catalog';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import MockProductCard from '@/components/MockProductCard';
import AnimatedSection, { AnimatedGrid } from '@/components/AnimatedSection';
import HeroSlider from '@/components/HeroSlider';
import { usePageTitle } from '@/hooks/usePageTitle';
import { HERO_SLIDES } from '@/lib/site-brand';

type HomeCategory = {
  id: string;
  label: string;
  href: string;
  image: string;
};

type HomeProduct = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  tagline?: string;
};

const FALLBACK_CATEGORIES: HomeCategory[] = MOCK_SHOP_CATEGORIES.map((c) => ({
  id: c.id,
  label: c.label,
  href: c.href,
  image: c.image,
}));

const FALLBACK_PRODUCTS: HomeProduct[] = MOCK_FEATURED_PRODUCTS.slice(0, 6).map((p) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  category: p.category,
  price: p.price,
  originalPrice: 'originalPrice' in p ? (p as { originalPrice?: number }).originalPrice : undefined,
  image: p.image,
  tagline: p.tagline,
}));

export default function Home() {
  usePageTitle('');
  const [categories, setCategories] = useState<HomeCategory[]>(FALLBACK_CATEGORIES);
  const [featured, setFeatured] = useState<HomeProduct[]>(FALLBACK_PRODUCTS);

  useEffect(() => {
    let cancelled = false;

    async function loadHomeContent() {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch('/api/storefront/categories'),
          fetch('/api/storefront/products?featured=true&limit=8'),
        ]);

        if (catRes.ok) {
          const raw = await catRes.json();
          if (Array.isArray(raw) && raw.length > 0) {
            const featuredCats = raw.filter(
              (c: { metadata?: { featured?: boolean }; image_url?: string }) =>
                c?.metadata?.featured === true
            );
            const source = featuredCats.length > 0 ? featuredCats : raw;
            const nextCats: HomeCategory[] = source
              .filter((c: { name?: string; slug?: string }) => c?.name && c?.slug)
              .slice(0, 4)
              .map((c: { id?: string; name: string; slug: string; image_url?: string }) => {
                const fallback = FALLBACK_CATEGORIES.find(
                  (f) => f.id === c.slug || f.label.toLowerCase() === c.name.toLowerCase()
                );
                return {
                  id: c.id || c.slug,
                  label: c.name,
                  href: `/shop?category=${c.slug}`,
                  image: c.image_url || fallback?.image || '',
                };
              });
            if (!cancelled && nextCats.length > 0) setCategories(nextCats);
          }
        }

        if (prodRes.ok) {
          const raw = await prodRes.json();
          if (Array.isArray(raw) && raw.length > 0) {
            const nextProducts: HomeProduct[] = raw
              .filter((p: { name?: string; slug?: string }) => p?.name && p?.slug)
              .slice(0, 6)
              .map(
                (p: {
                  id: string;
                  slug: string;
                  name: string;
                  price: number;
                  compare_at_price?: number | null;
                  categories?: { name?: string } | { name?: string }[] | null;
                  product_images?: { url?: string; position?: number }[] | null;
                  metadata?: { tagline?: string } | null;
                }) => {
                  const images = Array.isArray(p.product_images)
                    ? [...p.product_images].sort(
                        (a, b) => (a.position ?? 0) - (b.position ?? 0)
                      )
                    : [];
                  const categoryName = Array.isArray(p.categories)
                    ? p.categories[0]?.name
                    : p.categories?.name;
                  return {
                    id: p.id,
                    slug: p.slug,
                    name: p.name,
                    category: categoryName || 'SESA',
                    price: Number(p.price) || 0,
                    originalPrice: p.compare_at_price
                      ? Number(p.compare_at_price)
                      : undefined,
                    image: images[0]?.url || '',
                    tagline: p.metadata?.tagline,
                  };
                }
              );
            if (!cancelled && nextProducts.length > 0) setFeatured(nextProducts);
          }
        }
      } catch {
        // Keep mock fallbacks
      }
    }

    loadHomeContent();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-brand-cream">
      {/* Preload LCP hero (media-specific) so first paint wins */}
      <link rel="preload" as="image" href={HERO_SLIDES[0].mobile} media="(max-width: 767px)" />
      <link rel="preload" as="image" href={HERO_SLIDES[0].desktop} media="(min-width: 768px)" />

      {/* Hero — desktop left field / mobile top light field */}
      <section className="relative min-h-[100svh] overflow-hidden bg-brand-cream">
        <div className="absolute inset-0">
          <HeroSlider />
        </div>
        {/* Soft lavender wash for text only — fades out over the photo (no blur, no full fog) */}
        <div
          className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-b from-[rgba(229,230,239,0.38)] via-[rgba(229,230,239,0.12)] to-transparent md:bg-gradient-to-r md:from-[rgba(229,230,239,0.45)] md:via-[rgba(229,230,239,0.16)] md:to-transparent"
          aria-hidden
        />
        <div className="relative z-10 flex min-h-[100svh] flex-col items-start px-6 pt-[max(4.25rem,5.5svh)] pb-[max(6.5rem,env(safe-area-inset-bottom))] text-left sm:px-8 md:justify-center md:px-12 md:pt-24 md:pb-16 lg:px-16 xl:px-24">
          <AnimatedSection className="max-w-[16.5rem] sm:max-w-md md:max-w-lg lg:max-w-xl">
            <p className="font-serif text-[clamp(2.55rem,11vw,6.5rem)] text-brand-burgundy leading-[0.88] tracking-[0.06em] mb-2 md:mb-3">
              {SITE_NAME}
            </p>
            <div className="flex items-center justify-start gap-3 mb-2.5 md:mb-6">
              <span className="h-px w-8 bg-brand-gold" />
              <p className="text-[10px] md:text-[11px] uppercase tracking-[0.32em] text-brand-burgundy font-medium whitespace-nowrap">
                {SITE_TAGLINE}
              </p>
              <span className="h-px w-8 bg-brand-gold" />
            </div>

            <h1 className="font-serif text-[1.15rem] md:text-3xl text-brand-burgundy italic font-light leading-snug mb-0 md:mb-4">
              {HERO_HEADLINE}
            </h1>
            <p className="hidden md:block text-brand-mocha/85 text-base leading-relaxed font-light mb-10 max-w-md">
              {HERO_SUBHEADLINE}
            </p>
            <Link
              href="/shop"
              className="mt-10 hidden md:inline-flex items-center justify-center px-10 py-3.5 bg-brand-burgundy text-brand-cream text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-500 hover:bg-[#6E2538]"
            >
              Shop Now
            </Link>
          </AnimatedSection>

          <div className="mt-auto w-full max-w-[16.5rem] sm:max-w-md md:hidden">
            <Link
              href="/shop"
              className="inline-flex w-full items-center justify-center px-10 py-3.5 bg-brand-burgundy text-brand-cream text-[11px] font-medium uppercase tracking-[0.22em] transition-colors duration-500 hover:bg-[#6E2538]"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </section>

      {/* Shop by category — live featured categories from admin */}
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
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 md:hidden">
            {categories.map((cat) => (
              <Link key={cat.id} href={cat.href} className="group block text-center">
                <div className="relative aspect-[3/4] overflow-hidden bg-brand-latte mb-4">
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.label}
                      fill
                      quality={68}
                      sizes="50vw"
                      className="object-cover transition-transform duration-700 ease-boutique group-hover:scale-[1.02]"
                    />
                  ) : null}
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

          <div className="hidden md:grid md:grid-cols-2 gap-x-8 gap-y-14">
            {categories.map((cat) => (
              <Link key={cat.id} href={cat.href} className="group block text-center">
                <div className="relative mb-6 overflow-hidden bg-brand-cream aspect-[4/5] max-h-[560px]">
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.label}
                      fill
                      quality={68}
                      sizes="(max-width: 1024px) 50vw, 560px"
                      className="object-contain transition-transform duration-700 ease-boutique group-hover:scale-[1.015]"
                    />
                  ) : null}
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

      {/* Featured products — live featured products from admin */}
      <section id="featured-products" className="py-20 md:py-28 bg-brand-ivory scroll-mt-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <AnimatedSection className="mb-12 md:mb-16 text-center">
            <h2 className="text-[10px] md:text-[11px] uppercase tracking-[0.3em] text-brand-gold font-medium mb-5">
              Featured products
            </h2>
            <div className="sesa-burgundy-rule" />
          </AnimatedSection>
          <AnimatedGrid className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14">
            {featured.map((product, index) => (
              <MockProductCard
                key={product.id}
                slug={product.slug}
                name={product.name}
                category={product.category}
                price={product.price}
                originalPrice={product.originalPrice}
                image={product.image}
                tagline={product.tagline}
                priority={index < 4}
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
