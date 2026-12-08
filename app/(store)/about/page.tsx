'use client';

import {
  SITE_NAME,
  SITE_SUPPORTING_LINE,
  LOGO_PATH,
  BUSINESS_ADDRESS,
  ABOUT_HEADLINE,
  ABOUT_INTRO,
  ABOUT_BODY,
  ABOUT_ORIGIN,
  ABOUT_CLOSER,
  WHATSAPP_URL,
} from '@/lib/site-brand';
import Link from 'next/link';
import { useCMS } from '@/context/CMSContext';
import PageHero from '@/components/PageHero';
import { usePageTitle } from '@/hooks/usePageTitle';

export default function AboutPage() {
  usePageTitle('Our Story');
  const { getSetting } = useCMS();

  const siteName = getSetting('site_name') || SITE_NAME;

  return (
    <div className="min-h-screen bg-brand-cream">
      <PageHero eyebrow="Our Story" title={`About ${SITE_NAME}`} subtitle={SITE_SUPPORTING_LINE} />

      <section className="py-16 md:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic mb-6">
                {ABOUT_HEADLINE}
              </h2>
              <div className="space-y-4 text-base md:text-lg text-brand-plum/70 leading-relaxed font-light">
                <p>{ABOUT_INTRO}</p>
                <p>
                  <strong className="font-medium text-brand-plum">{siteName}</strong> {ABOUT_BODY}
                </p>
                <p className="text-brand-mocha">Based in {BUSINESS_ADDRESS}.</p>
                <div className="pt-4">
                  <Link
                    href="#our-story"
                    className="inline-flex items-center text-brand-burgundy text-[11px] uppercase tracking-[0.18em] font-medium hover:text-brand-plum transition-colors group"
                  >
                    <span className="border-b border-brand-burgundy/30 group-hover:border-brand-burgundy transition-colors">
                      See What We Offer
                    </span>
                    <i className="ri-arrow-right-line ml-2 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-4 lg:mt-0">
              <div className="aspect-[4/3] overflow-hidden relative bg-brand-burgundy border border-brand-burgundy/20">
                <img
                  src={LOGO_PATH}
                  alt={siteName}
                  className="w-full h-full object-contain p-8 md:p-12"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-brand-latte/30 border-y border-brand-burgundy/10 py-16 md:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="boutique-section-eyebrow">How we began</span>
          <h2 className="boutique-section-title mb-6">A journey of becoming</h2>
          <p className="text-brand-plum/70 text-base md:text-lg leading-relaxed font-light mb-6">
            {ABOUT_ORIGIN}
          </p>
          <p className="font-serif text-xl md:text-2xl text-brand-burgundy italic">{ABOUT_CLOSER}</p>
        </div>
      </section>

      <section id="our-story" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="text-center mb-12">
          <span className="boutique-section-eyebrow">What We Offer</span>
          <h2 className="boutique-section-title">Clothing for every moment</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          <div className="bg-brand-latte/40 p-8 md:p-10 border border-brand-burgundy/10">
            <div className="w-14 h-14 border border-brand-burgundy/25 flex items-center justify-center mb-7 text-brand-burgundy">
              <i className="ri-run-line text-2xl" />
            </div>
            <h3 className="font-serif text-2xl md:text-3xl text-brand-plum italic mb-4">
              Active &amp; Athleisure
            </h3>
            <p className="text-brand-plum/65 text-base leading-relaxed font-light">
              Pieces for movement and the day that follows: gym to errands to travel, without
              changing who you are.
            </p>
          </div>
          <div className="bg-white/50 p-8 md:p-10 border border-brand-burgundy/10">
            <div className="w-14 h-14 border border-brand-burgundy/25 flex items-center justify-center mb-7 text-brand-burgundy">
              <i className="ri-home-heart-line text-2xl" />
            </div>
            <h3 className="font-serif text-2xl md:text-3xl text-brand-plum italic mb-4">Loungewear</h3>
            <p className="text-brand-plum/65 text-base leading-relaxed font-light">
              Soft sets for home that still feel polished, because looking good can be quiet too.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="boutique-section-title mb-6">For every version of you</h2>
          <p className="text-brand-plum/60 mb-10 leading-relaxed font-light max-w-xl mx-auto">
            Browse the collection, or message us for sizing help and orders.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/shop" className="boutique-btn-primary">
              Shop Now
              <i className="ri-arrow-right-line" />
            </Link>
            <a
              href={WHATSAPP_URL || '/contact'}
              target={WHATSAPP_URL ? '_blank' : undefined}
              rel={WHATSAPP_URL ? 'noopener noreferrer' : undefined}
              className="boutique-btn-secondary"
            >
              <i className="ri-whatsapp-line" />
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
