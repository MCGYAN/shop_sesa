import { MetadataRoute } from 'next';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getSiteUrl } from '@/lib/seo';

export const revalidate = 3600; // refresh hourly

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/shop`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: `${baseUrl}/categories`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.65 },
    { url: `${baseUrl}/faqs`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/shipping`, lastModified: now, changeFrequency: 'monthly', priority: 0.55 },
    { url: `${baseUrl}/returns`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/help`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/order-tracking`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  let productPages: MetadataRoute.Sitemap = [];
  let categoryPages: MetadataRoute.Sitemap = [];

  try {
    const { data: products } = await supabaseAdmin
      .from('products')
      .select('slug, updated_at, created_at')
      .eq('status', 'active')
      .not('slug', 'is', null);

    if (products?.length) {
      productPages = products
        .filter((p) => typeof p.slug === 'string' && p.slug.length > 0)
        .map((product) => ({
          url: `${baseUrl}/product/${product.slug}`,
          lastModified: new Date(product.updated_at || product.created_at || now),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        }));
    }

    const { data: categories } = await supabaseAdmin
      .from('categories')
      .select('slug, updated_at, created_at')
      .eq('status', 'active')
      .not('slug', 'is', null);

    if (categories?.length) {
      categoryPages = categories
        .filter((c) => typeof c.slug === 'string' && c.slug.length > 0)
        .map((category) => ({
          url: `${baseUrl}/shop?category=${encodeURIComponent(category.slug)}`,
          lastModified: new Date(category.updated_at || category.created_at || now),
          changeFrequency: 'weekly' as const,
          priority: 0.7,
        }));
    }
  } catch (error) {
    console.error('Error generating sitemap:', error);
  }

  return [...staticPages, ...productPages, ...categoryPages];
}
