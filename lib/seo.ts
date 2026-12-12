import {
  SITE_NAME,
  SITE_DESCRIPTION,
  SITE_TAGLINE,
  SITE_URL,
  BUSINESS_CITY,
  BUSINESS_COUNTRY,
  BUSINESS_ADDRESS,
  OG_IMAGE_PATH,
  THEME_COLOR,
} from '@/lib/site-brand';
import type { Metadata } from 'next';

/** Canonical production URL — never fall back to localhost in SEO output. */
export function getSiteUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_APP_URL || SITE_URL).trim();
  try {
    const url = new URL(raw);
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      return SITE_URL.replace(/\/+$/, '');
    }
    return url.origin;
  } catch {
    return SITE_URL.replace(/\/+$/, '');
  }
}

export const SEO_KEYWORDS = [
  SITE_NAME,
  'SESA Ghana',
  'SESA Accra',
  'women fashion Ghana',
  'activewear Ghana',
  'athleisure Accra',
  'loungewear Ghana',
  'matching sets Ghana',
  'women matching sets',
  'premium clothing Accra',
  'lifestyle fashion Ghana',
  'Effortlessly You',
  BUSINESS_CITY,
  BUSINESS_COUNTRY,
].filter(Boolean);

type SeoInput = {
  title: string;
  description: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
  type?: 'website' | 'article';
};

export function buildPageMetadata({
  title,
  description,
  path = '',
  image = OG_IMAGE_PATH,
  noIndex = false,
  type = 'website',
}: SeoInput): Metadata {
  const siteUrl = getSiteUrl();
  const canonical = `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
  const imageUrl = image.startsWith('http') ? image : `${siteUrl}${image.startsWith('/') ? image : `/${image}`}`;

  return {
    title,
    description,
    keywords: SEO_KEYWORDS,
    authors: [{ name: SITE_NAME, url: siteUrl }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      type,
      locale: 'en_GH',
      url: canonical,
      siteName: SITE_NAME,
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    robots: noIndex
      ? { index: false, follow: false, nocache: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
    other: {
      'theme-color': THEME_COLOR,
    },
  };
}

export const pageSeoTemplates = {
  home: () =>
    buildPageMetadata({
      title: `${SITE_NAME} | ${SITE_TAGLINE}`,
      description: SITE_DESCRIPTION,
      path: '/',
    }),
  shop: () =>
    buildPageMetadata({
      title: `Shop ${SITE_NAME} Collection`,
      description: `Shop activewear, athleisure and loungewear at ${SITE_NAME}. Comfortable, considered pieces for every version of you — delivered across Ghana.`,
      path: '/shop',
    }),
  categories: () =>
    buildPageMetadata({
      title: `Collections | ${SITE_NAME}`,
      description: `Explore ${SITE_NAME} collections — activewear, athleisure and loungewear made for movement, rest, and everything in between.`,
      path: '/categories',
    }),
  about: () =>
    buildPageMetadata({
      title: `About ${SITE_NAME}`,
      description: `Sesa means change. Meet ${SITE_NAME} — a Ghana fashion and lifestyle brand for women free to grow, change, and dress for every version of themselves. Based in ${BUSINESS_ADDRESS}.`,
      path: '/about',
    }),
  contact: () =>
    buildPageMetadata({
      title: `Contact ${SITE_NAME}`,
      description: `Contact ${SITE_NAME} for orders, sizing help, delivery questions, and WhatsApp support in ${BUSINESS_CITY}, ${BUSINESS_COUNTRY}.`,
      path: '/contact',
    }),
  faqs: () =>
    buildPageMetadata({
      title: `FAQs | ${SITE_NAME}`,
      description: `Answers about ${SITE_NAME} sizing, MoMo payment, delivery across Ghana, returns, and pre-orders.`,
      path: '/faqs',
    }),
  shipping: () =>
    buildPageMetadata({
      title: `Shipping & Delivery | ${SITE_NAME}`,
      description: `Nationwide delivery across Ghana, store pickup, and MoMo payment details for ${SITE_NAME} orders.`,
      path: '/shipping',
    }),
  privacy: () =>
    buildPageMetadata({
      title: `Privacy Policy | ${SITE_NAME}`,
      description: `How ${SITE_NAME} collects, uses, and protects your personal information.`,
      path: '/privacy',
    }),
  terms: () =>
    buildPageMetadata({
      title: `Terms of Service | ${SITE_NAME}`,
      description: `Terms and conditions for shopping with ${SITE_NAME}.`,
      path: '/terms',
    }),
  returns: () =>
    buildPageMetadata({
      title: `Returns | ${SITE_NAME}`,
      description: `Return and exchange guidance for ${SITE_NAME} orders.`,
      path: '/returns',
    }),
  help: () =>
    buildPageMetadata({
      title: `Help Center | ${SITE_NAME}`,
      description: `Get help with ${SITE_NAME} orders, sizing, payment, and delivery.`,
      path: '/help',
    }),
  track: () =>
    buildPageMetadata({
      title: `Track Your Order | ${SITE_NAME}`,
      description: `Track your ${SITE_NAME} order status with your order number and email.`,
      path: '/order-tracking',
    }),
};
