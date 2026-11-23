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
    <div className="min-h-screen bg-white">
      <PageHero
        eyebrow="Our Story"
        title={`About ${SITE_NAME}`}
        subtitle={SITE_TAGLINE}
      />

      <section className="py-20 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif text-gray-900 mb-6 italic">{ABOUT_HEADLINE}</h2>
              <div className="space-y-4 text-lg text-gray-600 leading-relaxed">
                <p>
                  <strong>{siteName}</strong> {ABOUT_BODY}
                </p>
                <p className="text-brand-mocha">{SITE_HERO_TAGLINE}</p>
                <p>
                  Based in {BUSINESS_ADDRESS}. SESA doesn’t ask you to change your body to deserve beautiful clothing. It helps you feel good in the body you already have.
                </p>
                <div className="pt-4">
                  <Link
                    href="#our-story"
                    className="inline-flex items-center text-pink-700 font-medium hover:text-pink-800 transition-colors group"
                  >
                    <span className="border-b border-transparent group-hover:border-pink-800 transition-colors">See What We Offer</span>
                    <i className="ri-arrow-right-line ml-2 transition-transform group-hover:translate-x-1"></i>
                  </Link>
                </div>
              </div>
            </div>
            <div className="relative mt-8 lg:mt-0">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl relative bg-brand-burgundy">
                <img
                  src={LOGO_PATH}
                  alt={siteName}
                  className="w-full h-full object-contain p-8"
                />
              </div>
              <div className="absolute -bottom-6 left-4 right-4 sm:right-auto sm:-left-6 bg-white p-5 sm:p-6 rounded-xl shadow-xl border border-gray-100 z-10">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-pink-100 rounded-full flex items-center justify-center text-pink-600">
                    <i className="ri-map-pin-line text-xl sm:text-2xl"></i>
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 text-sm sm:text-base">{SITE_TAGLINE}</p>
                    <p className="text-xs sm:text-sm text-gray-500">{BUSINESS_ADDRESS}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="our-story" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <span className="inline-block text-pink-600 text-xs tracking-[0.24em] uppercase font-bold mb-3">What We Offer</span>
          <h2 className="text-3xl md:text-4xl font-serif text-gray-900 italic">Clothing for every moment</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-pink-50 p-10 rounded-3xl border border-pink-100">
            <div className="w-16 h-16 bg-pink-600 rounded-2xl flex items-center justify-center mb-8 shadow-lg">
              <i className="ri-run-line text-3xl text-white"></i>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Active &amp; Athleisure</h3>
            <p className="text-gray-600 text-lg leading-relaxed">
              Gym sets, sports bras and matching pieces that carry you from workout to errands to travel, without changing who you are.
            </p>
          </div>
          <div className="bg-gray-50 p-10 rounded-3xl border border-gray-200">
            <div className="w-16 h-16 bg-gray-900 rounded-2xl flex items-center justify-center mb-8 shadow-lg">
              <i className="ri-home-heart-line text-3xl text-white"></i>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Loungewear</h3>
            <p className="text-gray-600 text-lg leading-relaxed">
              Soft sets for home that still feel polished, because looking good should feel effortless, even on slow mornings.
            </p>
          </div>
        </div>
      </section>

      <div className="bg-gray-50 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif text-gray-900 mb-4 italic">The feelings SESA owns</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Confidence first, supported by beauty, ease and freedom.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {values.map((value, index) => (
              <div key={index} className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-pink-100">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-pink-100 rounded-full flex items-center justify-center mb-5 sm:mb-6">
                  <i className={`${value.icon} text-xl sm:text-2xl text-pink-600 drop-shadow-sm`}></i>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 sm:mb-3">{value.title}</h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-pink-50 via-white to-pink-50 py-24 border-y border-pink-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-900">
          <h2 className="text-4xl md:text-5xl font-serif mb-8 italic">Ready to feel effortlessly you?</h2>
          <p className="text-xl text-gray-600 mb-10 leading-relaxed max-w-2xl mx-auto">
            Browse the collection, or message us for sizing help and orders.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-3 bg-pink-600 text-white px-10 py-5 rounded-full font-bold text-lg transition-colors shadow-lg hover:bg-pink-700 hover:shadow-xl transform hover:-translate-y-1 transition-all"
            >
              Shop Now
              <i className="ri-arrow-right-line"></i>
            </Link>
            <a
              href={WHATSAPP_URL || '/contact'}
              target={WHATSAPP_URL ? '_blank' : undefined}
              rel={WHATSAPP_URL ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center justify-center gap-3 border-2 border-gray-900 text-gray-900 px-10 py-5 rounded-full font-bold text-lg hover:bg-gray-900 hover:text-white transition-all"
            >
              <i className="ri-whatsapp-line"></i>
              WhatsApp Us
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
