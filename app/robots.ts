import { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/shop', '/product/', '/categories', '/about', '/contact', '/faqs', '/shipping', '/help'],
        disallow: [
          '/admin/',
          '/api/',
          '/checkout',
          '/cart',
          '/account/',
          '/pay/',
          '/auth/',
          '/order-success',
          '/offline',
          '/maintenance',
          '/pwa-settings',
          '/support/',
          '/wishlist',
        ],
      },
      {
        userAgent: 'GPTBot',
        disallow: ['/admin/', '/api/', '/checkout', '/cart', '/account/', '/pay/'],
      },
      {
        userAgent: 'Google-Extended',
        disallow: ['/admin/', '/api/', '/account/', '/pay/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
