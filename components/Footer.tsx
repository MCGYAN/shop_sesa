'use client';

import {
  SITE_NAME,
  SITE_TAGLINE,
  CONTACT_EMAIL,
  BUSINESS_ADDRESS,
  SOCIAL_INSTAGRAM,
  SOCIAL_FACEBOOK,
  SOCIAL_TIKTOK,
  HEADER_LOGO_PATH,
  SHOP_CATEGORIES,
  WHATSAPP_URL,
  CLARITY_LABS_NAME,
  CLARITY_LABS_WHATSAPP_URL,
} from '@/lib/site-brand';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useCMS } from '@/context/CMSContext';
import FooterInstallButton from '@/components/FooterInstallButton';

type CategoryLink = { label: string; href: string };

const FALLBACK_CATEGORIES: CategoryLink[] = SHOP_CATEGORIES.map((c) => ({
  label: c.label,
  href: c.href,
}));

export default function Footer() {
  const { getSetting } = useCMS();
  const [topCategories, setTopCategories] = useState<CategoryLink[]>(FALLBACK_CATEGORIES);

  const siteName = getSetting('site_name') || SITE_NAME;
  const contactEmail = getSetting('contact_email') || CONTACT_EMAIL;
  const contactAddress = getSetting('contact_address') || BUSINESS_ADDRESS;
  const socialInstagram = getSetting('social_instagram') || SOCIAL_INSTAGRAM;
  const socialFacebook = getSetting('social_facebook') || SOCIAL_FACEBOOK;
  const socialTiktok = getSetting('social_tiktok') || SOCIAL_TIKTOK;

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const res = await fetch('/api/storefront/categories');
        if (!res.ok) return;
        const data = await res.json();
        if (!Array.isArray(data) || data.length === 0) return;

        const next = data
          .filter((c: { name?: string; slug?: string }) => c?.name && c?.slug)
          .slice(0, 4)
          .map((c: { name: string; slug: string }) => ({
            label: c.name,
            href: `/shop?category=${c.slug}`,
          }));

        if (!cancelled && next.length > 0) {
          setTopCategories(next);
        }
      } catch {
        // Keep fallback categories
      }
    }

    loadCategories();
    return () => {
      cancelled = true;
    };
  }, []);

  const shopLinks = useMemo(
    () => [
      { label: 'Shop All', href: '/shop' },
      ...topCategories,
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    [topCategories]
  );

  const socialLinks = [
    { href: socialInstagram, icon: 'ri-instagram-line', label: 'Instagram' },
    { href: socialTiktok, icon: 'ri-tiktok-fill', label: 'TikTok' },
    { href: socialFacebook, icon: 'ri-facebook-fill', label: 'Facebook' },
    { href: WHATSAPP_URL, icon: 'ri-whatsapp-line', label: 'WhatsApp' },
  ].filter((s) => Boolean(s.href));

  const mobileLinks = useMemo(
    () => [
      { label: 'Shop', href: '/shop' },
      ...topCategories,
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
    [topCategories]
  );

  return (
    <footer className="relative mt-6 md:mt-12 bg-brand-ivory text-brand-plum border-t border-brand-burgundy/15 md:rounded-t-[2.5rem]">
      <div className="max-w-7xl mx-auto px-5 sm:px-6">
        {/* Mobile layout — compact */}
        <div className="md:hidden pt-6 pb-4">
          <div className="flex flex-col items-center text-center mb-4">
            <Link href="/" className="inline-block mb-2">
              <Image
                src={HEADER_LOGO_PATH}
                alt={siteName}
                width={160}
                height={64}
                sizes="160px"
                className="h-14 w-auto max-w-[160px] object-contain object-center"
              />
            </Link>
            <p className="font-serif text-sm text-brand-burgundy italic">{SITE_TAGLINE}</p>
          </div>

          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mb-4">
            {mobileLinks.map((link) => (
              <Link
                key={`${link.href}-${link.label}`}
                href={link.href}
                className="text-[11px] uppercase tracking-[0.16em] text-brand-plum/70 hover:text-brand-burgundy transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col items-center gap-1 text-[11px] text-brand-plum/55 mb-3">
            <p>{contactAddress}</p>
            <a href={`mailto:${contactEmail}`} className="hover:text-brand-burgundy transition-colors">
              {contactEmail}
            </a>
          </div>

          {socialLinks.length > 0 && (
            <div className="flex justify-center gap-3 mb-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-8 h-8 flex items-center justify-center text-brand-burgundy/80 hover:text-brand-burgundy transition-colors"
                >
                  <i className={`${social.icon} text-lg`} />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Desktop layout */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-10 lg:gap-16 pt-14 pb-10">
          <div className="space-y-5">
            <Link href="/" className="inline-block">
              <Image
                src={HEADER_LOGO_PATH}
                alt={siteName}
                width={340}
                height={160}
                sizes="340px"
                className="h-40 w-auto max-w-[340px] object-contain object-left"
              />
            </Link>
            <p className="font-serif text-xl text-brand-burgundy italic">{SITE_TAGLINE}</p>
            <div className="text-sm text-brand-plum/70 space-y-1">
              <p className="font-medium text-brand-burgundy">{siteName}</p>
              <p>{contactAddress}</p>
              <p>
                <a href={`mailto:${contactEmail}`} className="hover:text-brand-burgundy transition-colors">
                  {contactEmail}
                </a>
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-5 text-brand-burgundy italic">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-brand-plum/75">
              {shopLinks.map((link) => (
                <li key={`${link.href}-${link.label}`}>
                  <Link href={link.href} className="hover:text-brand-burgundy transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg mb-5 text-brand-burgundy italic">Follow Us</h4>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-10 h-10 border border-brand-burgundy/30 flex items-center justify-center text-brand-burgundy hover:bg-brand-burgundy hover:text-brand-cream transition-all"
                >
                  <i className={social.icon} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-brand-burgundy/10 py-3 md:mt-4 md:py-6 md:pt-8 text-center space-y-2.5">
          <div className="flex justify-center">
            <FooterInstallButton />
          </div>
          <p className="text-[10px] md:text-xs text-brand-plum/45">
            &copy; {new Date().getFullYear()} {siteName}. All rights reserved.
          </p>
          <p className="text-[10px] md:text-xs text-brand-plum/50">
            Built by{' '}
            <a
              href={CLARITY_LABS_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-brand-burgundy/80 underline decoration-brand-burgundy/25 underline-offset-2 hover:text-brand-burgundy hover:decoration-brand-burgundy/60 transition-colors"
              aria-label={`Message ${CLARITY_LABS_NAME} on WhatsApp`}
            >
              {CLARITY_LABS_NAME}
            </a>
            <span className="text-brand-plum/35" aria-hidden>
              {' '}
              ·{' '}
            </span>
            <a
              href={CLARITY_LABS_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-brand-burgundy/80 underline decoration-brand-burgundy/25 underline-offset-2 hover:text-brand-burgundy hover:decoration-brand-burgundy/60 transition-colors"
            >
              Message us
              <i className="ri-whatsapp-line text-[11px] md:text-xs opacity-80" aria-hidden />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
