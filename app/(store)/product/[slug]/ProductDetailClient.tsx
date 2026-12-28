'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Fragment, useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import {
  getMockProductBySlug,
  getRelatedMockProducts,
  isMockCatalogMode,
  mockProductToDetail,
} from '@/lib/mock-catalog';
import { WHATSAPP_URL, DELIVERY_NOTES } from '@/lib/site-brand';
import type { ProductAvailability } from '@/lib/site-brand';
import { DEFAULT_SIZE_GUIDE, type SizeGuideConfig } from '@/lib/size-guide';
import { shouldBypassVercelImageOptimizer } from '@/lib/image-cdn';
import { cachedQuery } from '@/lib/query-cache';
import ProductCard from '@/components/ProductCard';
import ProductReviews from '@/components/ProductReviews';
import { StructuredData, generateProductSchema, generateBreadcrumbSchema } from '@/components/SEOHead';
import { notFound } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { usePageTitle } from '@/hooks/usePageTitle';

// Map common color names to hex values for the swatch preview
function colorNameToHex(name: string): string {
  const map: Record<string, string> = {
    red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#eab308',
    orange: '#f97316', purple: '#a855f7', pink: '#ec4899', black: '#111827',
    white: '#ffffff', gray: '#6b7280', grey: '#6b7280', brown: '#92400e',
    navy: '#1e3a5f', gold: '#d4a017', silver: '#c0c0c0', beige: '#f5f5dc',
    maroon: '#800000', teal: '#14b8a6', coral: '#ff7f50', ivory: '#fffff0',
    cream: '#fffdd0', burgundy: '#800020', lavender: '#e6e6fa', cyan: '#06b6d4',
    magenta: '#d946ef', olive: '#84cc16', peach: '#ffcba4', mint: '#98f5e1',
    rose: '#f43f5e', wine: '#722f37', charcoal: '#374151', sky: '#0ea5e9',
  };
  return map[name.toLowerCase().trim()] || '#d1d5db';
}

export default function ProductDetailClient({ slug }: { slug: string }) {
  const [product, setProduct] = useState<any>(null);
  usePageTitle(product?.name || 'Product');
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const mainGalleryRef = useRef<HTMLDivElement>(null);
  const thumbStripRef = useRef<HTMLDivElement>(null);
  const imageCount = Array.isArray(product?.images) ? product.images.length : 0;

  const goToImage = useCallback((index: number) => {
    if (!imageCount) return;
    const next = ((index % imageCount) + imageCount) % imageCount;
    setSelectedImage(next);
    const rail = mainGalleryRef.current;
    if (rail) {
      const width = rail.clientWidth;
      rail.scrollTo({ left: next * width, behavior: 'smooth' });
    }
    const thumb = thumbStripRef.current?.children[next] as HTMLElement | undefined;
    thumb?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [imageCount]);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [waitlistForm, setWaitlistForm] = useState({ name: '', email: '', phone: '' });
  const [waitlistStatus, setWaitlistStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [waitlistMessage, setWaitlistMessage] = useState('');
  const [sizeGuide, setSizeGuide] = useState<SizeGuideConfig>(DEFAULT_SIZE_GUIDE);

  const { addToCart } = useCart();
  const renderNameWithPlainAmpersand = (text: string) =>
    text.split('&').map((part, index, arr) => (
      <Fragment key={`${part}-${index}`}>
        {part}
        {index < arr.length - 1 && <span className="font-sans not-italic">&amp;</span>}
      </Fragment>
    ));

  useEffect(() => {
    let cancelled = false;
    async function loadSizeGuide() {
      try {
        const res = await fetch('/api/storefront/size-guide');
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data?.rows) && data.rows.length > 0) {
          setSizeGuide({
            note: typeof data.note === 'string' && data.note.trim()
              ? data.note
              : DEFAULT_SIZE_GUIDE.note,
            rows: data.rows,
          });
        }
      } catch {
        // Keep DEFAULT_SIZE_GUIDE fallback
      }
    }
    loadSizeGuide();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);

        if (isMockCatalogMode()) {
          const mock = getMockProductBySlug(slug);
          if (!mock) {
            setLoading(false);
            return;
          }
          const detail = mockProductToDetail(mock);
          setProduct(detail);
          setRelatedProducts(getRelatedMockProducts(mock));
          if (detail.colors?.[0]) setSelectedColor(detail.colors[0]);
          setLoading(false);
          return;
        }

        // Fetch main product (cached for 2 minutes)
        const { data: productData, error } = await cachedQuery<{ data: any; error: any }>(
          `product:${slug}`,
          async () => {
            let query = supabase
              .from('products')
              .select(`
                *,
                categories(name),
                product_variants(*),
                product_images(url, position, alt_text)
              `);

            const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);

            if (isUUID) {
              query = query.or(`id.eq.${slug},slug.eq.${slug}`);
            } else {
              query = query.eq('slug', slug);
            }

            return query.single() as any;
          },
          2 * 60 * 1000 // 2 minutes
        );

        if (error || !productData) {
          console.error('Error fetching product:', error);
          setLoading(false);
          return;
        }

        // Transform product data
        // Map variant colors from option2, and extract color_hex from metadata
        const rawVariants = (productData.product_variants || []).map((v: any) => ({
          ...v,
          color: v.option2 || '',
          colorHex: v.metadata?.color_hex || ''
        }));

        // Build a color-to-hex map from variants (prefer stored hex, fallback to colorNameToHex)
        const colorHexMap: Record<string, string> = {};
        rawVariants.forEach((v: any) => {
          if (v.color) {
            if (!colorHexMap[v.color]) {
              colorHexMap[v.color] = v.colorHex || colorNameToHex(v.color);
            }
          }
        });

        const transformedProduct = {
          ...productData,
          images: productData.product_images?.sort((a: any, b: any) => a.position - b.position).map((img: any) => img.url) || [],
          category: productData.categories?.name || 'Shop',
          rating: productData.rating_avg || 0,
          reviewCount: 0,
          stockCount: productData.quantity,
          moq: productData.moq || 1,
          colors: [...new Set(rawVariants.map((v: any) => v.color).filter(Boolean))],
          colorHexMap,
          variants: rawVariants,
          sizes: rawVariants.map((v: any) => v.name) || [],
          features: ['Premium Quality', 'Authentic Design'],
          featured: ['Premium Quality', 'Authentic Design'],
          care: 'Handle with care.',
          preorderShipping: productData.metadata?.preorder_shipping || null,
          availability: (productData.metadata?.availability === 'preorder' ||
            productData.metadata?.availability === 'waitlist'
              ? productData.metadata.availability
              : 'instock') as ProductAvailability,
          launchDate: productData.metadata?.launch_date || null,
        };

        setProduct(transformedProduct);

        // Set initial quantity to MOQ
        if (transformedProduct.moq > 1) {
          setQuantity(transformedProduct.moq);
        }

        // If variants exist, do NOT pre-select, force user to choose
        // Reset variant and color selection
        setSelectedVariant(null);
        setSelectedSize('');
        setSelectedColor('');

        // Fetch related products (cached for 5 minutes)
        if (productData.category_id) {
          const { data: related } = await cachedQuery<{ data: any; error: any }>(
            `related:${productData.category_id}:${productData.id}`,
            (() => supabase
              .from('products')
              .select('*, product_images(url, position), product_variants(id, name, price, quantity)')
              .eq('category_id', productData.category_id)
              .neq('id', productData.id)
              .limit(4)) as any,
            5 * 60 * 1000
          );

          if (related) {
            setRelatedProducts(related.map((p: any) => {
              const variants = p.product_variants || [];
              const hasVariants = variants.length > 0;
              const minVariantPrice = hasVariants ? Math.min(...variants.map((v: any) => v.price || p.price)) : undefined;
              const totalVariantStock = hasVariants ? variants.reduce((sum: number, v: any) => sum + (v.quantity || 0), 0) : 0;
              const effectiveStock = hasVariants ? totalVariantStock : p.quantity;
              return {
                id: p.id,
                slug: p.slug,
                name: p.name,
                price: p.price,
                image: p.product_images?.[0]?.url || '',
                rating: p.rating_avg || 0,
                reviewCount: 0,
                inStock: effectiveStock > 0,
                maxStock: effectiveStock || 50,
                moq: p.moq || 1,
                hasVariants,
                minVariantPrice
              };
            }));
          }
        }

      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    if (slug) {
      fetchProduct();
    }
  }, [slug]);

  const hasVariants = product?.variants?.length > 0;
  const hasColors = product?.colors?.length > 0;
  const needsVariantSelection = hasVariants && !selectedVariant;
  const needsColorSelection = hasColors && !selectedColor;

  // Determine the active price: variant price if selected, otherwise base price
  const activePrice = selectedVariant?.price ?? product?.price ?? 0;
  const activeStock = selectedVariant ? (selectedVariant.stock ?? selectedVariant.quantity ?? product?.stockCount ?? 0) : (product?.stockCount ?? 0);

  const handleAddToCart = () => {
    if (!product) return;
    if (needsVariantSelection) return; // Safety check

    // Build variant display string: "Color / Name" or just "Name" or just "Color"
    let variantLabel: string | undefined;
    if (selectedVariant) {
      const color = selectedVariant.color || selectedColor || '';
      const name = selectedVariant.name || '';
      if (color && name) {
        variantLabel = `${color} / ${name}`;
      } else {
        variantLabel = color || name || undefined;
      }
    }

    addToCart({
      id: product.id,
      name: product.name,
      price: activePrice,
      image: product.images[0],
      quantity: quantity,
      variant: variantLabel,
      slug: product.slug,
      maxStock: activeStock,
      moq: product.moq || 1
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    window.location.href = '/checkout';
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setWaitlistStatus('loading');
    setWaitlistMessage('');
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          name: waitlistForm.name,
          email: waitlistForm.email,
          phone: waitlistForm.phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not join waitlist');
      setWaitlistStatus('done');
      setWaitlistMessage(
        data.alreadyJoined
          ? 'You are already on this waitlist.'
          : 'You are on the list. We will email you when this piece is ready.'
      );
    } catch (err: any) {
      setWaitlistStatus('error');
      setWaitlistMessage(err.message || 'Something went wrong.');
    }
  };

  const availability: ProductAvailability = product?.availability || 'instock';
  const isWaitlistOnly = availability === 'waitlist';
  const isPreorder = availability === 'preorder';

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-cream py-12 flex justify-center items-center">
        <div className="text-center">
          <i className="ri-loader-4-line text-4xl text-brand-rose animate-spin mb-4 block" />
          <p className="text-gray-500">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-brand-cream py-20 flex justify-center items-center">
        <div className="text-center boutique-panel max-w-md mx-4 p-10">
          <h2 className="font-serif text-2xl text-brand-plum mb-4">Piece not found</h2>
          <Link href="/shop" className="boutique-btn-primary inline-flex">Return to the edit</Link>
        </div>
      </div>
    );
  }

  const discount = product.compare_at_price ? Math.round((1 - activePrice / product.compare_at_price) * 100) : 0;
  const minVariantPrice = hasVariants ? Math.min(...product.variants.map((v: any) => v.price || product.price)) : product.price;
  const images: string[] = Array.isArray(product.images) ? product.images : [];
  const hasGallery = images.length > 1;

  const onMainScroll = () => {
    const rail = mainGalleryRef.current;
    if (!rail || !images.length) return;
    const width = rail.clientWidth || 1;
    const index = Math.round(rail.scrollLeft / width);
    if (index !== selectedImage && index >= 0 && index < images.length) {
      setSelectedImage(index);
      const thumb = thumbStripRef.current?.children[index] as HTMLElement | undefined;
      thumb?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  const productSchema = generateProductSchema({
    name: product.name,
    description: product.description,
    image: product.images[0],
    price: hasVariants ? minVariantPrice : product.price,
    currency: 'GHS',
    sku: product.sku,
    rating: product.rating,
    reviewCount: product.reviewCount,
    availability: product.quantity > 0 ? 'in_stock' : 'out_of_stock',
    category: product.category
  });

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: 'https://example.com' },
    { name: 'Shop', url: 'https://example.com/shop' },
    { name: product.category, url: `https://example.com/shop?category=${product.category.toLowerCase().replace(/\s+/g, '-')}` },
    { name: product.name, url: `https://example.com/product/${slug}` }
  ]);

  return (
    <>
      <StructuredData data={productSchema} />
      <StructuredData data={breadcrumbSchema} />

      <main className="min-h-screen bg-brand-cream">
        <section className="py-6 bg-brand-ivory/50 border-b border-brand-gold/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <nav className="flex items-center space-x-2 text-sm flex-wrap gap-y-2">
              <Link href="/" className="text-brand-brown hover:text-brand-gold transition-colors">Home</Link>
              <i className="ri-arrow-right-s-line text-brand-gold/70"></i>
              <Link href="/shop" className="text-brand-brown hover:text-brand-gold transition-colors">Shop</Link>
              <i className="ri-arrow-right-s-line text-brand-gold/70"></i>
              <Link href="#" className="text-brand-brown hover:text-brand-gold transition-colors">{product.category}</Link>
              <i className="ri-arrow-right-s-line text-brand-gold/70"></i>
              <span className="text-brand-black font-medium truncate max-w-[220px]">{renderNameWithPlainAmpersand(product.name)}</span>
            </nav>
          </div>
        </section>

        <section className="py-10 md:py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid lg:grid-cols-2 gap-8 md:gap-12">
              <div>
                {/* Main gallery — swipeable slider on mobile */}
                <div className="relative mb-4 border border-brand-burgundy/10 bg-brand-latte">
                  {images.length > 0 ? (
                    <div
                      ref={mainGalleryRef}
                      onScroll={onMainScroll}
                      className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth aspect-[3/4] md:aspect-square [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {images.map((image, index) => (
                        <div
                          key={`${image}-${index}`}
                          className="relative min-w-full w-full h-full shrink-0 snap-center"
                        >
                          <Image
                            src={image}
                            alt={`${product.name} view ${index + 1}`}
                            fill
                            className="object-cover object-center"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            priority={index === 0}
                            quality={80}
                            unoptimized={shouldBypassVercelImageOptimizer(image)}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="relative aspect-[3/4] md:aspect-square flex items-center justify-center p-8">
                      <span className="font-serif text-2xl md:text-3xl text-brand-plum text-center leading-snug">
                        {product.name}
                      </span>
                    </div>
                  )}

                  {discount > 0 && (
                    <span className="absolute top-5 right-5 z-10 bg-brand-black text-brand-gold text-xs md:text-sm font-semibold px-4 py-2 rounded-full border border-brand-gold/25">
                      Save {discount}%
                    </span>
                  )}

                  {hasGallery && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous image"
                        onClick={() => goToImage(selectedImage - 1)}
                        className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 items-center justify-center rounded-full bg-brand-cream/90 border border-brand-burgundy/15 text-brand-plum hover:border-brand-gold transition-colors"
                      >
                        <i className="ri-arrow-left-s-line text-xl" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next image"
                        onClick={() => goToImage(selectedImage + 1)}
                        className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 items-center justify-center rounded-full bg-brand-cream/90 border border-brand-burgundy/15 text-brand-plum hover:border-brand-gold transition-colors"
                      >
                        <i className="ri-arrow-right-s-line text-xl" />
                      </button>
                      <div className="absolute bottom-3 left-0 right-0 z-10 flex justify-center gap-1.5 md:hidden">
                        {images.map((_, index) => (
                          <button
                            key={`dot-${index}`}
                            type="button"
                            aria-label={`Go to image ${index + 1}`}
                            onClick={() => goToImage(index)}
                            className={`h-1.5 rounded-full transition-all ${
                              selectedImage === index
                                ? 'w-5 bg-brand-burgundy'
                                : 'w-1.5 bg-brand-cream/80'
                            }`}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Thumbnail strip — horizontal slider when many images */}
                {hasGallery && (
                  <div className="relative">
                    <div
                      ref={thumbStripRef}
                      className="flex gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:thin] [scrollbar-color:rgba(143,48,72,0.35)_transparent]"
                    >
                      {images.map((image, index) => (
                        <button
                          key={`thumb-${index}`}
                          type="button"
                          onClick={() => goToImage(index)}
                          className={`relative shrink-0 w-[4.5rem] sm:w-24 md:w-[calc((100%-2.25rem)/4)] aspect-square rounded-xl overflow-hidden border-2 transition-all snap-start cursor-pointer ${
                            selectedImage === index
                              ? 'border-brand-gold shadow-md'
                              : 'border-brand-gold/20 hover:border-brand-gold/50'
                          }`}
                        >
                          <Image
                            src={image}
                            alt={`${product.name} view ${index + 1}`}
                            fill
                            className="object-cover object-center"
                            sizes="96px"
                            quality={60}
                            unoptimized={shouldBypassVercelImageOptimizer(image)}
                          />
                        </button>
                      ))}
                    </div>
                    {images.length > 4 && (
                      <p className="mt-1 text-[11px] text-brand-mocha/60 md:hidden">
                        Swipe photos · {selectedImage + 1}/{images.length}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="bg-brand-ivory/60 border border-brand-burgundy/10 p-5 sm:p-8">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.28em] text-brand-gold font-medium mb-2">
                      {product.collection || product.category}
                    </p>
                    <h1 className="text-3xl lg:text-4xl font-serif text-brand-plum mb-3 leading-tight italic font-medium">
                      {renderNameWithPlainAmpersand(product.name)}
                    </h1>
                    {product.collectionSlug && (
                      <Link
                        href={`/shop?collection=${product.collectionSlug}`}
                        className="text-[11px] uppercase tracking-[0.18em] text-brand-mocha/70 hover:text-brand-burgundy transition-colors"
                      >
                        View collection
                      </Link>
                    )}
                  </div>
                  <button
                    onClick={() => setIsWishlisted(!isWishlisted)}
                    className="w-11 h-11 flex items-center justify-center border border-brand-burgundy/15 hover:border-brand-gold bg-brand-cream rounded-sm transition-colors cursor-pointer"
                  >
                    <i className={`${isWishlisted ? 'ri-heart-fill text-brand-burgundy' : 'ri-heart-line text-brand-mocha'} text-xl`}></i>
                  </button>
                </div>

                <div className="flex items-center mb-6">
                  <div className="flex items-center space-x-1 mr-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <i
                        key={star}
                        className={`${star <= Math.round(product.rating) ? 'ri-star-fill text-brand-gold' : 'ri-star-line text-brand-gold/25'} text-lg`}
                      ></i>
                    ))}
                  </div>
                  <span className="text-brand-brown font-medium">{Number(product.rating).toFixed(1)}</span>
                </div>

                <div className="flex items-baseline space-x-4 mb-6">
                  {hasVariants && !selectedVariant ? (
                    <span className="text-3xl lg:text-4xl font-bold text-brand-black">
                      From GH₵{minVariantPrice.toFixed(2)}
                    </span>
                  ) : (
                    <span className="text-3xl lg:text-4xl font-bold text-brand-black">GH₵{activePrice.toFixed(2)}</span>
                  )}
                  {product.compare_at_price && product.compare_at_price > activePrice && (
                    <span className="text-lg text-brand-brown/50 line-through">GH₵{product.compare_at_price.toFixed(2)}</span>
                  )}
                </div>

                <p className="text-brand-mocha/80 leading-relaxed mb-6 text-base md:text-lg font-light">{product.description}</p>

                {product.fabric && (
                  <p className="text-sm text-brand-plum/70 mb-8 border-l-2 border-brand-gold/50 pl-4 font-light">
                    <span className="block text-[10px] uppercase tracking-[0.2em] text-brand-gold mb-1 font-medium">Fabric</span>
                    {product.fabric}
                  </p>
                )}

                {/* Simple colour selector for mock / non-variant products */}
                {!hasVariants && product.colors?.length > 0 && (
                  <div className="mb-6">
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-brand-plum font-medium mb-3">
                      Colour{' '}
                      {selectedColor ? (
                        <span className="text-brand-gold normal-case tracking-normal">{selectedColor}</span>
                      ) : null}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((color: string) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`inline-flex items-center gap-2 px-4 py-2 border text-sm transition-all ${
                            selectedColor === color
                              ? 'border-brand-burgundy bg-brand-burgundy text-brand-cream'
                              : 'border-brand-burgundy/20 text-brand-plum hover:border-brand-gold'
                          }`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-black/10"
                            style={{ backgroundColor: product.colorHexMap?.[color] || colorNameToHex(color) }}
                          />
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Simple size selector for mock / non-variant products */}
                {!hasVariants && product.sizes?.length > 0 && (
                  <div className="mb-8">
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-brand-plum font-medium mb-3">
                      Size{' '}
                      {selectedSize ? (
                        <span className="text-brand-gold normal-case tracking-normal">{selectedSize}</span>
                      ) : (
                        <span className="text-brand-mocha/50 normal-case tracking-normal text-sm">Select a size</span>
                      )}
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size: string) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`min-w-[3rem] px-4 py-2.5 border text-sm font-medium transition-all ${
                            selectedSize === size
                              ? 'border-brand-burgundy bg-brand-burgundy text-brand-cream'
                              : 'border-brand-burgundy/20 text-brand-plum hover:border-brand-gold'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('size-guide')}
                      className="mt-3 text-[11px] uppercase tracking-[0.16em] text-brand-gold hover:text-brand-burgundy transition-colors"
                    >
                      Size guide
                    </button>
                  </div>
                )}

                {/* Color Selector */}
                {hasVariants && product.colors.length > 0 && (
                  <div className="mb-6">
                    <label className="block font-semibold text-brand-black mb-3">
                      Color: {selectedColor ? (
                        <span className="text-brand-gold font-normal">{selectedColor}</span>
                      ) : (
                        <span className="text-red-500 font-normal text-sm">Please select a color</span>
                      )}
                    </label>
                    <div className="flex flex-wrap gap-3">
                      {product.colors.map((color: string) => {
                        const isSelected = selectedColor === color;
                        const colorVariants = product.variants.filter((v: any) => v.color === color);
                        const colorStock = colorVariants.reduce((sum: number, v: any) => sum + (v.stock ?? v.quantity ?? 0), 0);
                        const isOutOfStock = colorStock === 0 && product.stockCount === 0;
                        return (
                          <button
                            key={color}
                            onClick={() => {
                              setSelectedColor(color);
                              // If only one variant for this color, auto-select it
                              const matching = product.variants.filter((v: any) => v.color === color);
                              if (matching.length === 1) {
                                setSelectedVariant(matching[0]);
                                setSelectedSize(matching[0].name);
                              } else {
                                // Reset variant selection so user picks a size too
                                setSelectedVariant(null);
                                setSelectedSize('');
                              }
                            }}
                            disabled={isOutOfStock}
                            className={`px-5 py-2.5 rounded-full border-2 font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-2 ${isSelected
                              ? 'border-brand-gold bg-brand-ivory/60 text-brand-black shadow-sm'
                              : isOutOfStock
                                ? 'border-gray-200 text-gray-300 cursor-not-allowed bg-gray-50'
                                : 'border-brand-gold/35 text-brand-brown hover:border-brand-gold'
                              }`}
                          >
                            <span className="w-5 h-5 rounded-full border border-gray-300 flex-shrink-0 shadow-sm" style={{ backgroundColor: product.colorHexMap?.[color] || colorNameToHex(color) }}></span>
                            <span>{color}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Size / Name Variant Selector */}
                {hasVariants && (() => {
                  // Filter variants: if colors exist and one is selected, show only matching; otherwise show all
                  const hasColors = product.colors.length > 0;
                  const visibleVariants = hasColors && selectedColor
                    ? product.variants.filter((v: any) => v.color === selectedColor)
                    : hasColors
                      ? [] // Don't show name variants until a color is picked
                      : product.variants;

                  // Check if we need to show the name selector (skip if all visible variants have the same name or only 1)
                  const uniqueNames = [...new Set(visibleVariants.map((v: any) => v.name).filter(Boolean))];
                  const showNameSelector = visibleVariants.length > 1 || (!hasColors && visibleVariants.length > 0);

                  if (!showNameSelector && !hasColors) {
                    // Single variant with no colors, show standard picker
                    return (
                      <div className="mb-8">
                        <label className="block font-semibold text-brand-black mb-3">
                          Variant: {selectedVariant ? (
                            <span className="text-brand-gold font-normal">{selectedVariant.name}, GH₵{selectedVariant.price?.toFixed(2)}</span>
                          ) : (
                            <span className="text-red-500 font-normal text-sm">Please select a variant</span>
                          )}
                        </label>
                        <div className="flex flex-wrap gap-3">
                          {product.variants.map((variant: any) => {
                            const isSelected = selectedVariant?.id === variant.id || selectedVariant?.name === variant.name;
                            const variantStock = variant.stock ?? variant.quantity ?? 0;
                            const isOutOfStock = variantStock === 0 && product.stockCount === 0;
                            return (
                              <button
                                key={variant.id || variant.name}
                                onClick={() => {
                                  setSelectedVariant(variant);
                                  setSelectedSize(variant.name);
                                }}
                                disabled={isOutOfStock}
                                className={`px-6 py-3 rounded-lg border-2 font-medium transition-all whitespace-nowrap cursor-pointer flex flex-col items-center ${isSelected
                                  ? 'border-brand-gold bg-brand-ivory/60 text-brand-black shadow-sm'
                                  : isOutOfStock
                                    ? 'border-gray-200 text-gray-300 cursor-not-allowed bg-gray-50'
                                    : 'border-brand-gold/35 text-brand-brown hover:border-brand-gold'
                                  }`}
                              >
                                <span>{variant.name}</span>
                                <span className={`text-xs mt-0.5 ${isSelected ? 'text-brand-gold' : 'text-brand-brown/70'}`}>
                                  GH₵{(variant.price || product.price).toFixed(2)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  if (visibleVariants.length > 1) {
                    return (
                      <div className="mb-8">
                        <label className="block font-semibold text-brand-black mb-3">
                          Size / Type: {selectedVariant ? (
                            <span className="text-brand-gold font-normal">{selectedVariant.name}, GH₵{selectedVariant.price?.toFixed(2)}</span>
                          ) : (
                            <span className="text-red-500 font-normal text-sm">Please select</span>
                          )}
                        </label>
                        <div className="flex flex-wrap gap-3">
                          {visibleVariants.map((variant: any) => {
                            const isSelected = selectedVariant?.id === variant.id;
                            const variantStock = variant.stock ?? variant.quantity ?? 0;
                            const isOutOfStock = variantStock === 0 && product.stockCount === 0;
                            return (
                              <button
                                key={variant.id || variant.name}
                                onClick={() => {
                                  setSelectedVariant(variant);
                                  setSelectedSize(variant.name);
                                }}
                                disabled={isOutOfStock}
                                className={`px-6 py-3 rounded-lg border-2 font-medium transition-all whitespace-nowrap cursor-pointer flex flex-col items-center ${isSelected
                                  ? 'border-brand-gold bg-brand-ivory/60 text-brand-black shadow-sm'
                                  : isOutOfStock
                                    ? 'border-gray-200 text-gray-300 cursor-not-allowed bg-gray-50'
                                    : 'border-brand-gold/35 text-brand-brown hover:border-brand-gold'
                                  }`}
                              >
                                <span>{variant.name}</span>
                                <span className={`text-xs mt-0.5 ${isSelected ? 'text-brand-gold' : 'text-brand-brown/70'}`}>
                                  GH₵{(variant.price || product.price).toFixed(2)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  return null;
                })()}

                {(isPreorder || isWaitlistOnly) && (
                  <div className="mb-6 border border-brand-burgundy/15 bg-brand-latte/30 px-4 py-3">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-brand-gold mb-1">
                      {isWaitlistOnly ? 'Waitlist' : 'Pre-order'}
                    </p>
                    <p className="text-sm text-brand-plum/70 font-light">
                      {isWaitlistOnly
                        ? 'This piece is not for sale yet. Join the waitlist and we will notify you.'
                        : `Pay now. ${product.preorderShipping || 'Ships in 2–3 weeks after payment confirmation.'}`}
                    </p>
                    {isWaitlistOnly && product.launchDate && (
                      <p className="text-xs text-brand-plum/45 mt-1">
                        Expected{' '}
                        {new Date(product.launchDate).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                    )}
                  </div>
                )}

                {isWaitlistOnly ? (
                  <div className="mb-8 border border-brand-burgundy/15 p-5 bg-white/40">
                    <h3 className="font-serif italic text-xl text-brand-burgundy mb-2 font-light">
                      Join the waitlist
                    </h3>
                    <p className="text-sm text-brand-plum/55 font-light mb-5">
                      Leave your details. This is not an order.
                    </p>
                    {waitlistStatus === 'done' ? (
                      <p className="text-sm text-brand-plum border border-brand-burgundy/15 bg-brand-latte/40 px-4 py-3">
                        {waitlistMessage}
                      </p>
                    ) : (
                      <form onSubmit={handleWaitlistSubmit} className="space-y-3">
                        <input
                          type="text"
                          required
                          placeholder="Your name"
                          value={waitlistForm.name}
                          onChange={(e) => setWaitlistForm({ ...waitlistForm, name: e.target.value })}
                          className="boutique-input border border-brand-burgundy/15"
                        />
                        <input
                          type="email"
                          required
                          placeholder="Email"
                          value={waitlistForm.email}
                          onChange={(e) => setWaitlistForm({ ...waitlistForm, email: e.target.value })}
                          className="boutique-input border border-brand-burgundy/15"
                        />
                        <input
                          type="tel"
                          placeholder="Phone (optional)"
                          value={waitlistForm.phone}
                          onChange={(e) => setWaitlistForm({ ...waitlistForm, phone: e.target.value })}
                          className="boutique-input border border-brand-burgundy/15"
                        />
                        {waitlistStatus === 'error' && (
                          <p className="text-sm text-brand-burgundy">{waitlistMessage}</p>
                        )}
                        <button
                          type="submit"
                          disabled={waitlistStatus === 'loading'}
                          className="boutique-btn-primary w-full disabled:opacity-50"
                        >
                          {waitlistStatus === 'loading' ? 'Joining…' : 'Notify me'}
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <>
                <div className="mb-8">
                  <label className="block font-semibold text-brand-black mb-3">Quantity</label>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center border border-brand-gold/35 rounded-xl bg-brand-ivory/30">
                      <button
                        onClick={() => setQuantity(Math.max(product.moq || 1, quantity - 1))}
                        className="w-12 h-12 flex items-center justify-center text-brand-brown hover:bg-white transition-colors cursor-pointer"
                        disabled={(!isPreorder && activeStock === 0) || quantity <= (product.moq || 1)}
                      >
                        <i className="ri-subtract-line text-xl"></i>
                      </button>
                      <input
                        type="number"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(product.moq || 1, Math.min(isPreorder ? 99 : activeStock, parseInt(e.target.value) || (product.moq || 1))))}
                        className="w-16 h-12 text-center border-x border-brand-gold/35 bg-transparent focus:outline-none text-lg font-semibold text-brand-black"
                        min={product.moq || 1}
                        max={isPreorder ? 99 : activeStock}
                        disabled={!isPreorder && activeStock === 0}
                      />
                      <button
                        onClick={() => setQuantity(Math.min(isPreorder ? 99 : activeStock, quantity + 1))}
                        className="w-12 h-12 flex items-center justify-center text-brand-brown hover:bg-white transition-colors cursor-pointer"
                        disabled={!isPreorder && activeStock === 0}
                      >
                        <i className="ri-add-line text-xl"></i>
                      </button>
                    </div>
                    <div className="flex flex-col">
                      {product.moq > 1 && (
                        <span className="text-brand-gold font-medium text-sm">
                          <i className="ri-information-line mr-1"></i>
                          Min. order: {product.moq} units
                        </span>
                      )}
                      {!isPreorder && activeStock > 10 && (
                        <span className="text-brand-brown font-medium text-sm">
                          <i className="ri-checkbox-circle-line mr-1 text-brand-gold"></i>
                          {activeStock} in stock
                        </span>
                      )}
                      {!isPreorder && activeStock > 0 && activeStock <= 10 && (
                        <span className="text-amber-600 font-medium text-sm">
                          <i className="ri-error-warning-line mr-1"></i>
                          Only {activeStock} left in stock
                        </span>
                      )}
                      {!isPreorder && activeStock === 0 && (
                        <span className="text-red-600 font-medium">
                          <i className="ri-close-circle-line mr-1"></i>
                          Out of Stock
                        </span>
                      )}
                      {isPreorder && (
                        <span className="text-brand-burgundy font-medium text-sm">
                          Pre-order — pay now, ships later
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 mb-4">
                  <button
                    disabled={
                      (!isPreorder && activeStock === 0) ||
                      needsVariantSelection ||
                      needsColorSelection ||
                      (!hasVariants && product.sizes?.length > 0 && !selectedSize)
                    }
                    className={`flex-1 boutique-btn-primary !py-4 w-full sm:w-auto ${
                      (!isPreorder && activeStock === 0) ||
                      needsVariantSelection ||
                      needsColorSelection ||
                      (!hasVariants && product.sizes?.length > 0 && !selectedSize)
                        ? 'opacity-50 cursor-not-allowed hover:translate-y-0'
                        : ''
                    }`}
                    onClick={handleAddToCart}
                  >
                    <i className="ri-shopping-bag-3-line text-lg"></i>
                    <span>
                      {!isPreorder && activeStock === 0
                        ? 'Out of stock'
                        : needsColorSelection
                          ? 'Select a colour'
                          : needsVariantSelection
                            ? 'Select a size'
                            : !hasVariants && product.sizes?.length > 0 && !selectedSize
                              ? 'Select a size'
                              : isPreorder
                                ? 'Pre-order'
                                : 'Add to bag'}
                    </span>
                  </button>
                  {(isPreorder || activeStock > 0) && !needsVariantSelection && !needsColorSelection && (
                    <button onClick={handleBuyNow} className="sm:w-auto boutique-btn-secondary !py-4">
                      {isPreorder ? 'Pre-order now' : 'Buy now'}
                    </button>
                  )}
                </div>
                  </>
                )}

                <a
                  href={`${WHATSAPP_URL}?text=${encodeURIComponent(`Hi SESA, I'm interested in ${product.name}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mb-8 inline-flex w-full items-center justify-center gap-2 border border-brand-burgundy/15 py-3.5 text-[11px] uppercase tracking-[0.18em] text-brand-plum hover:border-brand-gold hover:text-brand-burgundy transition-colors"
                >
                  <i className="ri-whatsapp-line text-lg text-brand-gold" />
                  WhatsApp us about this piece
                </a>

                <div className="border-t border-brand-burgundy/10 pt-6 space-y-3">
                  {DELIVERY_NOTES.map((note) => (
                    <div key={note} className="flex items-start text-brand-mocha text-sm font-light">
                      <i className="ri-checkbox-circle-line text-brand-gold text-lg mr-3 mt-0.5" />
                      <span>{note}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-brand-ivory/35 border-y border-brand-gold/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="border-b border-brand-gold/25 mb-8">
              <div className="flex space-x-4 sm:space-x-8 overflow-x-auto">
                {[
                  { id: 'description', label: 'Description' },
                  { id: 'features', label: 'Details' },
                  { id: 'size-guide', label: 'Size guide' },
                  { id: 'care', label: 'Care' },
                  { id: 'reviews', label: 'Reviews' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-4 font-medium text-[11px] uppercase tracking-[0.18em] transition-colors relative whitespace-nowrap cursor-pointer ${
                      activeTab === tab.id
                        ? 'text-brand-burgundy border-b-2 border-brand-gold'
                        : 'text-brand-mocha hover:text-brand-plum'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {activeTab === 'description' && (
              <div className="prose max-w-none">
                <p className="text-brand-mocha text-lg leading-relaxed font-light">{product.description}</p>
                {product.fabric && (
                  <p className="mt-6 text-brand-plum/70">
                    <strong className="font-medium text-brand-plum">Fabric: </strong>
                    {product.fabric}
                  </p>
                )}
              </div>
            )}

            {activeTab === 'features' && (
              <div>
                <h3 className="text-2xl font-serif text-brand-plum mb-6 italic">Key details</h3>
                <ul className="grid md:grid-cols-2 gap-4">
                  {product.features.map((feature: string, index: number) => (
                    <li key={index} className="flex items-start">
                      <i className="ri-checkbox-circle-fill text-brand-gold text-xl mr-3 mt-1"></i>
                      <span className="text-brand-mocha text-lg font-light">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === 'size-guide' && (
              <div>
                <h3 className="text-2xl font-serif text-brand-plum mb-3 italic">Size guide</h3>
                <p className="text-brand-mocha/70 text-sm font-light mb-6">
                  {sizeGuide.note}
                </p>
                <div className="overflow-x-auto border border-brand-burgundy/10">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-brand-cream text-[10px] uppercase tracking-[0.18em] text-brand-mocha">
                      <tr>
                        <th className="px-4 py-3 font-medium">Size</th>
                        <th className="px-4 py-3 font-medium">Bust</th>
                        <th className="px-4 py-3 font-medium">Waist</th>
                        <th className="px-4 py-3 font-medium">Hip</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sizeGuide.rows.map((row) => (
                        <tr key={row.size} className="border-t border-brand-burgundy/10 text-brand-plum">
                          <td className="px-4 py-3 font-medium">{row.size}</td>
                          <td className="px-4 py-3 font-light">{row.bust}</td>
                          <td className="px-4 py-3 font-light">{row.waist}</td>
                          <td className="px-4 py-3 font-light">{row.hip}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'care' && (
              <div>
                <h3 className="text-2xl font-serif text-brand-black mb-6">Care Instructions</h3>
                <p className="text-brand-brown text-lg leading-relaxed">{product.care}</p>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div id="reviews">
                {isMockCatalogMode() ? (
                  <div className="boutique-panel p-8 text-center max-w-lg">
                    <i className="ri-star-smile-line text-3xl text-brand-rose/60 mb-3 block" />
                    <p className="font-serif text-xl text-brand-plum mb-2">Reviews coming soon</p>
                    <p className="text-sm text-brand-plum/60">
                      Customer reviews will appear here once the store is connected.
                    </p>
                  </div>
                ) : (
                  <ProductReviews productId={product.id} />
                )}
              </div>
            )}
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className="py-20 bg-brand-latte/30" data-product-shop>
            <div className="max-w-7xl mx-auto px-4 sm:px-6">
              <div className="text-center mb-12">
                <h2 className="text-3xl lg:text-4xl font-serif text-brand-black mb-4">You May Also Like</h2>
                <p className="text-lg text-brand-brown">Curated recommendations based on this product</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} {...p} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
