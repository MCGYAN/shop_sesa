import { SITE_NAME } from '@/lib/site-brand';
import { getSiteUrl } from '@/lib/seo';
import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import { getMockProductBySlug } from '@/lib/mock-catalog';
import ProductDetailClient from './ProductDetailClient';

const siteUrl = getSiteUrl();

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      const mock = getMockProductBySlug(slug);
      if (!mock) {
        return { title: `Product | ${SITE_NAME}` };
      }
      return {
        title: `${mock.name} | ${SITE_NAME}`,
        description: mock.description.slice(0, 155),
        alternates: { canonical: `${siteUrl}/product/${slug}` },
      };
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data: product } = await supabase
      .from('products')
      .select('name, description, price, quantity, slug, metadata, product_images(url)')
      .eq('slug', slug)
      .single();

    if (!product) {
      return {
        title: `Product | ${SITE_NAME}`,
        description: `Shop premium fashion at ${SITE_NAME}.`,
        robots: { index: false, follow: true },
      };
    }

    const title = `${product.name} | ${SITE_NAME}`;
    const description = (
      product.description ||
      `Shop ${product.name} at ${SITE_NAME}. Effortlessly You — delivered across Ghana.`
    ).slice(0, 155);
    const image =
      product.product_images?.[0]?.url || `${siteUrl}/og-image.png`;
    const canonical = `${siteUrl}/product/${product.slug}`;
    const price = Number(product.price);

    return {
      title,
      description,
      alternates: {
        canonical,
      },
      openGraph: {
        title,
        description,
        type: 'website',
        url: canonical,
        siteName: SITE_NAME,
        locale: 'en_GH',
        images: [{ url: image, alt: product.name }],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: [image],
      },
      other:
        Number.isFinite(price) && price > 0
          ? {
              'product:price:amount': String(price),
              'product:price:currency': 'GHS',
              'product:availability':
                Number(product.quantity) > 0 ? 'in stock' : 'out of stock',
            }
          : undefined,
    };
  } catch {
    return { title: `Product | ${SITE_NAME}` };
  }
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductDetailClient slug={slug} />;
}
