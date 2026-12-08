import {
  SITE_NAME,
  SITE_DESCRIPTION,
  SITE_URL,
  BUSINESS_CITY,
  BUSINESS_COUNTRY,
  BUSINESS_ADDRESS,
  OG_IMAGE_PATH,
} from '@/lib/site-brand';
import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || SITE_URL;

export const SEO_KEYWORDS = [
  SITE_NAME,
  'activewear Ghana',
  'athleisure Accra',
  'loungewear',
  'women matching sets',
  'premium clothing',
  BUSINESS_CITY,
  BUSINESS_COUNTRY,
].filter(Boolean);

type SeoInput = {
  title: string;
  description: string;
  path?: string;
  image?: string;
};

export function buildPageMetadata({
  title,
  description,
  path = '',
  image = OG_IMAGE_PATH,
}: SeoInput): Metadata {
  return {
    title,
    description,
    keywords: SEO_KEYWORDS.join(', '),
    alternates: {
      canonical: `${siteUrl}${path}`,
    },
    openGraph: {
      title,
      description,
      type: 'website',
      url: `${siteUrl}${path}`,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const pageSeoTemplates = {
  home: () =>
    buildPageMetadata({
      title: `${SITE_NAME} | For Every Version of You`,
      description: SITE_DESCRIPTION,
      path: '/',
    }),
  shop: () =>
    buildPageMetadata({
      title: `Shop | ${SITE_NAME}`,
      description: `Shop activewear, athleisure and loungewear at ${SITE_NAME}. Comfort in every move. Confidence in every moment.`,
      path: '/shop',
    }),
  categories: () =>
    buildPageMetadata({
      title: `Collections | ${SITE_NAME}`,
      description: `Explore SESA collections — activewear, athleisure and loungewear made for every moment.`,
      path: '/categories',
    }),
  about: () =>
    buildPageMetadata({
      title: `About | ${SITE_NAME}`,
      description: `Meet ${SITE_NAME}. Looking good should feel effortless. Based in ${BUSINESS_ADDRESS}.`,
      path: '/about',
    }),
  contact: () =>
    buildPageMetadata({
      title: `Contact | ${SITE_NAME}`,
      description: `Contact ${SITE_NAME} for orders, sizing help and support.`,
      path: '/contact',
    }),
};
