/**
 * Frontend-only sample catalog for SESA Editorial Luxury Boutique.
 * Replace with live data once NEXT_PUBLIC_SUPABASE_* env vars are set.
 */

import { isSupabaseConfigured } from '@/lib/supabase';

export function isMockCatalogMode(): boolean {
  return !isSupabaseConfigured();
}

const CAT_V = '3';

export const MOCK_SHOP_CATEGORIES = [
  {
    id: 'activewear',
    label: 'Activewear',
    href: '/shop?category=activewear',
    image: `/categories/activewear.jpg?v=${CAT_V}`,
  },
  {
    id: 'athleisure',
    label: 'Athleisure',
    href: '/shop?category=athleisure',
    image: `/categories/athleisure.jpg?v=${CAT_V}`,
  },
  {
    id: 'loungewear',
    label: 'Loungewear',
    href: '/shop?category=loungewear',
    image: `/categories/loungewear.jpg?v=${CAT_V}`,
  },
  {
    id: 'accessories',
    label: 'Accessories',
    href: '/shop?category=accessories',
    image: `/categories/accessories.jpg?v=${CAT_V}`,
  },
] as const;

export type MockCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  parent_id: string | null;
  position: number;
};

export const MOCK_CATEGORIES: MockCategory[] = [
  {
    id: 'cat-active',
    name: 'Activewear',
    slug: 'activewear',
    description: 'Workout and movement clothing engineered for soft strength.',
    image_url: `/categories/activewear.jpg?v=${CAT_V}`,
    parent_id: null,
    position: 1,
  },
  {
    id: 'cat-athleisure',
    name: 'Athleisure',
    slug: 'athleisure',
    description: 'Polished pieces that carry you from studio to street.',
    image_url: `/categories/athleisure.jpg?v=${CAT_V}`,
    parent_id: null,
    position: 2,
  },
  {
    id: 'cat-lounge',
    name: 'Loungewear',
    slug: 'loungewear',
    description: 'Comfort and everyday clothing for soft living.',
    image_url: `/categories/loungewear.jpg?v=${CAT_V}`,
    parent_id: null,
    position: 3,
  },
  {
    id: 'cat-accessories',
    name: 'Accessories',
    slug: 'accessories',
    description: 'Finishing pieces that complete the SESA look.',
    image_url: `/categories/accessories.jpg?v=${CAT_V}`,
    parent_id: null,
    position: 4,
  },
];

export type MockProduct = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  compare_at_price?: number;
  category: string;
  categorySlug: string;
  collection: string;
  collectionSlug: string;
  image: string;
  images?: string[];
  tagline?: string;
  fabric?: string;
  colors?: string[];
  sizes?: string[];
  rating_avg: number;
  quantity: number;
  moq: number;
  featured?: boolean;
};

const PROD_V = '4';

const MOCK_PRODUCTS: MockProduct[] = [
  {
    id: 'mock-sculpt-set',
    slug: 'the-sculpt-set',
    name: 'The Sculpt Set',
    description:
      'A second-skin quarter-zip and matching high-waisted leggings. Built to sculpt, move, and feel effortless from warm-up to cool-down.',
    price: 480,
    category: 'Activewear',
    categorySlug: 'activewear',
    collection: 'The Movement Collection',
    collectionSlug: 'movement',
    image: `/products/sculpt-set.jpg?v=${PROD_V}`,
    images: [`/products/sculpt-set.jpg?v=${PROD_V}`],
    tagline: 'Soft strength',
    fabric: 'Compression nylon-spandex knit. Matte finish. Four-way stretch.',
    colors: ['Burgundy'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    rating_avg: 5.0,
    quantity: 30,
    moq: 1,
    featured: true,
  },
  {
    id: 'mock-everyday-set',
    slug: 'the-everyday-set',
    name: 'The Everyday Set',
    description:
      'Cropped tee and flared sculpt pants for studio-to-street ease. Clean lines, soft stretch, and colours that carry the whole day.',
    price: 420,
    category: 'Athleisure',
    categorySlug: 'athleisure',
    collection: 'The Everyday Edit',
    collectionSlug: 'everyday',
    image: `/products/everyday-set.jpg?v=${PROD_V}`,
    images: [`/products/everyday-set.jpg?v=${PROD_V}`],
    tagline: 'Studio to street',
    fabric: 'Soft stretch jersey with a sculpting waistband. Breathable and opaque.',
    colors: ['Black', 'Heather Grey', 'Burgundy'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    rating_avg: 4.9,
    quantity: 36,
    moq: 1,
    featured: true,
  },
  {
    id: 'mock-cloud-set',
    slug: 'the-cloud-set',
    name: 'The Cloud Set',
    description:
      'An oversized half-zip hoodie and wide-leg pants in heavyweight soft fleece. Lounge that still looks put together.',
    price: 390,
    category: 'Loungewear',
    categorySlug: 'loungewear',
    collection: 'The Soft Living Collection',
    collectionSlug: 'soft-living',
    image: `/products/cloud-set.jpg?v=${PROD_V}`,
    images: [`/products/cloud-set.jpg?v=${PROD_V}`],
    tagline: 'Soft living',
    fabric: 'Heavyweight cotton-fleece blend. Soft handfeel with structured volume.',
    colors: ['Burgundy'],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    rating_avg: 5.0,
    quantity: 28,
    moq: 1,
    featured: true,
  },
  {
    id: 'mock-sesa-carryall',
    slug: 'the-sesa-carryall',
    name: 'The Sesa Carryall',
    description:
      'A soft structured tote in deep burgundy leather. The finishing piece for gym bags, travel days, and everything in between.',
    price: 720,
    category: 'Accessories',
    categorySlug: 'accessories',
    collection: 'The Everyday Edit',
    collectionSlug: 'everyday',
    image: `/products/sesa-carryall.jpg?v=${PROD_V}`,
    images: [`/products/sesa-carryall.jpg?v=${PROD_V}`],
    tagline: 'The finishing piece',
    fabric: 'Pebbled leather with gold-tone hardware and knotted cord handles.',
    colors: ['Burgundy'],
    sizes: ['One Size'],
    rating_avg: 5.0,
    quantity: 14,
    moq: 1,
    featured: true,
  },
];

export const MOCK_FEATURED_PRODUCTS = MOCK_PRODUCTS.filter((p) => p.featured).map((p) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  category: p.category,
  price: p.price,
  originalPrice: p.compare_at_price,
  image: p.image,
  tagline: p.tagline,
  collection: p.collection,
}));

export function getMockCategories(): MockCategory[] {
  return MOCK_CATEGORIES;
}

export function getMockProductBySlug(slug: string): MockProduct | undefined {
  return MOCK_PRODUCTS.find((p) => p.slug === slug || p.id === slug);
}

export type MockShopFilters = {
  search?: string | null;
  category?: string;
  collection?: string;
  priceMin?: number;
  priceMax?: number;
  minRating?: number;
  sortBy?: string;
  page?: number;
  perPage?: number;
};

export function filterMockProducts(filters: MockShopFilters = {}) {
  const {
    search,
    category = 'all',
    collection,
    priceMin = 0,
    priceMax = 5000,
    minRating = 0,
    sortBy = 'popular',
    page = 1,
    perPage = 9,
  } = filters;

  let results = [...MOCK_PRODUCTS];

  if (search?.trim()) {
    const q = search.trim().toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        (p.tagline?.toLowerCase().includes(q) ?? false)
    );
  }

  if (collection && collection !== 'all') {
    results = results.filter((p) => p.collectionSlug === collection);
  }

  if (category !== 'all') {
    results = results.filter((p) => p.categorySlug === category);
  } else if (sortBy === 'new' || sortBy === 'newest') {
    results = results.filter((p) => p.featured);
  }

  if (priceMax < 5000) {
    results = results.filter((p) => p.price >= priceMin && p.price <= priceMax);
  }

  if (minRating > 0) {
    results = results.filter((p) => p.rating_avg >= minRating);
  }

  switch (sortBy) {
    case 'price-low':
      results.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      results.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      results.sort((a, b) => b.rating_avg - a.rating_avg);
      break;
    case 'new':
    case 'newest':
      results.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
      break;
    default:
      results.sort((a, b) => b.rating_avg - a.rating_avg);
      break;
  }

  const total = results.length;
  const from = (page - 1) * perPage;
  const pageItems = results.slice(from, from + perPage);

  return { products: pageItems, total, totalPages: Math.ceil(total / perPage) || 1 };
}

export function mockProductToCard(product: MockProduct) {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    originalPrice: product.compare_at_price,
    image: product.image,
    rating: product.rating_avg,
    reviewCount: 0,
    badge: product.compare_at_price && product.compare_at_price > product.price ? 'Sale' : undefined,
    inStock: product.quantity > 0,
    maxStock: product.quantity,
    moq: product.moq,
    category: product.category,
    hasVariants: false,
    minVariantPrice: undefined,
    colorVariants: [] as { name: string; hex: string }[],
  };
}

export function mockProductToDetail(product: MockProduct) {
  const images = (product.images?.length ? product.images : [product.image]).filter((src) =>
    Boolean(src?.trim())
  );
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    description: product.description,
    price: product.price,
    compare_at_price: product.compare_at_price,
    images,
    category: product.category,
    collection: product.collection,
    collectionSlug: product.collectionSlug,
    rating: product.rating_avg,
    rating_avg: product.rating_avg,
    reviewCount: 0,
    stockCount: product.quantity,
    quantity: product.quantity,
    moq: product.moq,
    colors: product.colors ?? [],
    colorHexMap: {
      Chocolate: '#684D40',
      Ivory: '#F5F0E8',
      Espresso: '#4A342C',
      Blush: '#D9B6B8',
      Sage: '#A5AC93',
      'Blush Stripe': '#E8C9CB',
    } as Record<string, string>,
    variants: [] as unknown[],
    sizes: product.sizes ?? ['XS', 'S', 'M', 'L', 'XL'],
    fabric: product.fabric ?? 'Premium stretch fabric.',
    features: [
      'Designed for comfort and confidence',
      'Moves from workout to everyday life',
      'Available in XS–XL',
    ],
    featured: [
      'Designed for comfort and confidence',
      'Moves from workout to everyday life',
      'Available in XS–XL',
    ],
    care: 'Wash cold on gentle. Hang dry. Avoid high heat.',
    preorderShipping: null,
  };
}

export function getRelatedMockProducts(product: MockProduct, limit = 4) {
  return MOCK_PRODUCTS.filter(
    (p) => p.id !== product.id && (p.collectionSlug === product.collectionSlug || p.categorySlug === product.categorySlug)
  )
    .slice(0, limit)
    .map(mockProductToCard);
}
