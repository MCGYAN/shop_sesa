'use client';

import {
  SITE_NAME,
  SITE_TAGLINE,
  LOGO_PATH,
  BUSINESS_ADDRESS,
  ABOUT_HEADLINE,
  ABOUT_BODY,
  WHATSAPP_URL,
  SITE_HERO_TAGLINE,
} from '@/lib/site-brand';
import Link from 'next/link';
import { useCMS } from '@/context/CMSContext';
import PageHero from '@/components/PageHero';
import { usePageTitle } from '@/hooks/usePageTitle';

export default function AboutPage() {
  usePageTitle('Our Story');
  const { getSetting } = useCMS();

  const siteName = getSetting('site_name') || SITE_NAME;

  const values = [
    {
      icon: 'ri-heart-line',
      title: 'Confidence',
      description: 'I look good. I feel good. I don’t need to try too hard.',
    },
    {
      icon: 'ri-leaf-line',
      title: 'Ease',
      description: 'Comfortable without compromising how you look.',
    },
    {
      icon: 'ri-sparkling-line',
      title: 'Femininity',
      description: 'Soft, beautiful and confident at the same time.',
    },
    {
      icon: 'ri-flight-takeoff-line',
      title: 'Freedom',
      description: 'Move through your day without overthinking what you wear.',
    },
  ];

  return (
    <div className="min-h-screen bg-brand-cream">
      <PageHero eyebrow="Our Story" title={`About ${SITE_NAME}`} subtitle={SITE_TAGLINE} />

      <section className="py-16 md:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic mb-6">
                {ABOUT_HEADLINE}
              </h2>
              <div className="space-y-4 text-base md:text-lg text-brand-plum/70 leading-relaxed font-light">
                <p>
                  <strong className="font-medium text-brand-plum">{siteName}</strong> {ABOUT_BODY}
                </p>
                <p className="text-brand-mocha">{SITE_HERO_TAGLINE}</p>
                <p>
                  Based in {BUSINESS_ADDRESS}. SESA doesn’t ask you to change your body to deserve
                  beautiful clothing. It helps you feel good in the body you already have.
                </p>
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

            <div className="relative mt-4 lg:mt-0">
              <div className="aspect-[4/3] overflow-hidden relative bg-brand-burgundy border border-brand-burgundy/20">
                <img
                  src={LOGO_PATH}
                  alt={siteName}
                  className="w-full h-full object-contain p-8 md:p-12"
                />
              </div>
              <div className="absolute -bottom-5 left-4 right-4 sm:right-auto sm:-left-5 bg-brand-cream/95 backdrop-blur-sm p-5 border border-brand-burgundy/15 z-10">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 border border-brand-burgundy/25 flex items-center justify-center text-brand-burgundy">
                    <i className="ri-map-pin-line text-xl sm:text-2xl" />
                  </div>
                  <div>
                    <p className="font-serif italic text-brand-burgundy text-sm sm:text-base">
                      {SITE_TAGLINE}
                    </p>
                    <p className="text-xs sm:text-sm text-brand-plum/55">{BUSINESS_ADDRESS}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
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
              Gym sets, sports bras and matching pieces that carry you from workout to errands to
              travel, without changing who you are.
            </p>
          </div>
          <div className="bg-white/50 p-8 md:p-10 border border-brand-burgundy/10">
            <div className="w-14 h-14 border border-brand-burgundy/25 flex items-center justify-center mb-7 text-brand-burgundy">
              <i className="ri-home-heart-line text-2xl" />
            </div>
            <h3 className="font-serif text-2xl md:text-3xl text-brand-plum italic mb-4">Loungewear</h3>
            <p className="text-brand-plum/65 text-base leading-relaxed font-light">
              Soft sets for home that still feel polished, because looking good should feel
              effortless, even on slow mornings.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-brand-latte/30 py-16 md:py-24 border-y border-brand-burgundy/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 md:mb-16">
            <h2 className="boutique-section-title mb-4">The feelings SESA owns</h2>
            <p className="text-brand-plum/60 max-w-2xl mx-auto font-light">
              Confidence first, supported by beauty, ease and freedom.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {values.map((value) => (
              <div
                key={value.title}
                className="bg-brand-cream/80 p-6 sm:p-8 border border-brand-burgundy/10"
              >
                <div className="w-12 h-12 border border-brand-burgundy/20 flex items-center justify-center mb-5 text-brand-burgundy">
                  <i className={`${value.icon} text-xl`} />
                </div>
                <h3 className="font-serif text-lg sm:text-xl text-brand-plum italic mb-2">
                  {value.title}
                </h3>
                <p className="text-sm text-brand-plum/60 leading-relaxed font-light">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="boutique-section-title mb-6">Ready to feel effortlessly you?</h2>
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
