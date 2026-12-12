/**
 * SESA brand identity & site copy
 * Concept: Editorial lifestyle fashion
 * Meaning: Sesa (Twi) — change. Freedom to become.
 * Primary tagline: Effortlessly You.
 * Campaign / About supporting line: For Every Version of You.
 */

export const SITE_NAME = 'SESA';
export const SITE_SHORT_NAME = 'SESA';
export const SITE_DESCRIPTION =
  'SESA is a fashion and lifestyle brand for women free to grow, change, and dress for every version of themselves.';
/** Primary brand tagline */
export const SITE_TAGLINE = 'Effortlessly You.';
/** Campaign / About supporting line */
export const SITE_SUPPORTING_LINE = 'For Every Version of You.';
export const SITE_HERO_TAGLINE = 'Clothes for living, moving and becoming.';
export const SITE_LOCATION_TAGLINE = 'Ghana';

export const HERO_EYEBROW = 'New collection available';
export const HERO_HEADLINE = 'For every version of you.';
export const HERO_SUBHEADLINE = 'Comfortable. Considered. Ready for your day.';
export const HERO_CLOSER_HEADLINE = 'You are allowed to become.';
export const HERO_CLOSER_BODY = 'Browse the collection.';

export const SITE_URL = 'https://www.shopwithsesa.com';
export const CONTACT_EMAIL = 'hello@shopwithsesa.com';
export const CONTACT_PHONE = '+233597558398';
export const CONTACT_PHONE_DISPLAY = '059 755 8398';
export const CONTACT_PHONE_SECONDARY = '';
export const CONTACT_PHONE_SECONDARY_DISPLAY = '';
/** WhatsApp number with country code, no + (Ghana 059… → 23359…) */
export const WHATSAPP_URL = 'https://wa.me/233597558398';

/** Builder credit — Clarity Labs (soft lead, footer only) */
export const CLARITY_LABS_NAME = 'Clarity Labs';
export const CLARITY_LABS_WHATSAPP = '233503893036';
export const CLARITY_LABS_WHATSAPP_MESSAGE =
  'Hi Clarity Labs — I saw your work on SESA and I want a website like this.';
export const CLARITY_LABS_WHATSAPP_URL = `https://wa.me/${CLARITY_LABS_WHATSAPP}?text=${encodeURIComponent(CLARITY_LABS_WHATSAPP_MESSAGE)}`;
/** Manual MTN MoMo checkout (no payment gateway) */
export const MOMO_NETWORK = 'MTN';
export const MOMO_NUMBER = '0597558398';
export const MOMO_NUMBER_DISPLAY = '059 755 8398';
export const MOMO_ACCOUNT_NAME = 'AGYEI AFIA ADUTWUMWAA';
export const MOMO_PAYMENT_WINDOW_MINUTES = 60;
export const BUSINESS_ADDRESS = 'Ghana';
export const BUSINESS_CITY = 'Accra';
export const BUSINESS_COUNTRY = 'Ghana';

/** Product purchase modes for storefront + admin */
export const PRODUCT_AVAILABILITY = {
  instock: 'instock',
  preorder: 'preorder',
  waitlist: 'waitlist',
} as const;
export type ProductAvailability = (typeof PRODUCT_AVAILABILITY)[keyof typeof PRODUCT_AVAILABILITY];

export const LOGO_VERSION = '2';
export const LOGO_PATH = `/logo.png?v=${LOGO_VERSION}`;
export const HEADER_LOGO_PATH = LOGO_PATH;
export const FOOTER_LOGO_PATH = LOGO_PATH;

export function resolveSiteLogo(cmsValue?: string | null): string {
  const v = (cmsValue ?? '').trim().toLowerCase();
  if (!v) return LOGO_PATH;
  return LOGO_PATH;
}

/** Bump OG_IMAGE_VERSION whenever the share preview asset changes (helps WhatsApp/Telegram cache). */
export const OG_IMAGE_VERSION = '2';
export const OG_IMAGE_PATH = `/og-image.png?v=${OG_IMAGE_VERSION}`;
export const HERO_IMAGE_VERSION = '30';
export const HERO_IMAGE_PATH = `/hero-slide-1-desktop.jpg?v=${HERO_IMAGE_VERSION}`;

/**
 * Desktop landscape + matching mobile portrait frames.
 * Mobile order mirrors desktop sequence. Slider: 2s.
 */
export const HERO_SLIDES = [
  {
    desktop: `/hero-slide-1-desktop.jpg?v=${HERO_IMAGE_VERSION}`,
    mobile: `/hero-slide-1-mobile.jpg?v=${HERO_IMAGE_VERSION}`,
    alt: 'SESA campaign — friends in coordinated beige athleisure',
  },
  {
    desktop: `/hero-slide-2-desktop.jpg?v=${HERO_IMAGE_VERSION}`,
    mobile: `/hero-slide-2-mobile.webp?v=${HERO_IMAGE_VERSION}`,
    alt: 'SESA campaign — striped styles and shopping bags',
  },
  {
    desktop: `/hero-slide-3-desktop.jpg?v=${HERO_IMAGE_VERSION}`,
    mobile: `/hero-slide-3-mobile.webp?v=${HERO_IMAGE_VERSION}`,
    alt: 'SESA campaign — presenting the SESA bag',
  },
  {
    desktop: `/hero-slide-4-desktop.jpg?v=${HERO_IMAGE_VERSION}`,
    mobile: `/hero-slide-4-mobile.webp?v=${HERO_IMAGE_VERSION}`,
    alt: 'SESA campaign — stillness with the SESA bag',
  },
  {
    desktop: `/hero-slide-5-desktop.jpg?v=${HERO_IMAGE_VERSION}`,
    mobile: `/hero-slide-5-mobile.webp?v=${HERO_IMAGE_VERSION}`,
    alt: 'SESA campaign — polished beige athleisure group',
  },
  {
    desktop: `/hero-slide-6-desktop.jpg?v=${HERO_IMAGE_VERSION}`,
    mobile: `/hero-slide-6-mobile.webp?v=${HERO_IMAGE_VERSION}`,
    alt: 'SESA campaign — smiling with SESA shopping bag',
  },
] as const;

export const SOCIAL_INSTAGRAM = '';
export const SOCIAL_FACEBOOK = '';
export const SOCIAL_TIKTOK = 'https://www.tiktok.com/@sesa';
export const SOCIAL_SNAPCHAT = '';

export const DEFAULT_PRODUCT_BRAND = 'SESA';
export const CATALOG_PDF_PREFIX = 'sesa-catalog';

export const FEATURED_BENEFITS = [
  { label: 'Move', title: 'Comfort Through The Day' },
  { label: 'Feel', title: 'Confidence Without Trying Too Hard' },
  { label: 'Live', title: 'From Movement To Rest' },
  { label: 'You', title: 'Every Version Welcome' },
] as const;

/** Primary shop categories for editorial boutique */
export const SHOP_CATEGORIES = [
  { label: 'Activewear', href: '/shop?category=activewear' },
  { label: 'Athleisure', href: '/shop?category=athleisure' },
  { label: 'Loungewear', href: '/shop?category=loungewear' },
  { label: 'Accessories', href: '/shop?category=accessories' },
] as const;

/** Named collections, each with its own colour story */
export const SESA_COLLECTIONS = [
  {
    id: 'choco',
    name: 'The Choco Collection',
    slug: 'choco',
    description: 'Rich chocolate tones for workout-to-travel ease.',
    href: '/shop?collection=choco',
    image: '/products/choco-swirl-set.jpg',
  },
  {
    id: 'movement',
    name: 'The Movement Collection',
    slug: 'movement',
    description: 'Activewear engineered for soft strength.',
    href: '/shop?collection=movement',
    image: '/categories/activewear.jpg',
  },
  {
    id: 'everyday',
    name: 'The Everyday Edit',
    slug: 'everyday',
    description: 'Athleisure that carries you through the day.',
    href: '/shop?collection=everyday',
    image: '/products/sage-second-skin-set.jpg',
  },
  {
    id: 'soft-living',
    name: 'The Soft Living Collection',
    slug: 'soft-living',
    description: 'Loungewear for slow mornings and easy evenings.',
    href: '/shop?collection=soft-living',
    image: '/categories/loungewear.jpg',
  },
] as const;

export const CUSTOMER_REVIEWS = [
  {
    text: 'I look good. I feel good. I don’t need to try too hard. That’s the SESA effect.',
    rating: 5,
  },
  {
    text: 'From morning workout to catching a flight, I stayed comfortable without compromising how I looked.',
    rating: 5,
  },
  {
    text: 'Soft, beautiful, confident at the same time. The fit makes me feel put together in my own skin.',
    rating: 5,
  },
  {
    text: 'I stopped overthinking my outfit. SESA just works for my whole day.',
    rating: 5,
  },
] as const;

export const ABOUT_HEADLINE = 'Sesa means change.';
export const ABOUT_INTRO =
  'In Twi, Sesa means change. For us, it is the courage to leave behind a version of yourself that no longer fits, and the freedom to explore who you are becoming.';
export const ABOUT_BODY =
  'is clothing for living. Soft strength for movement. Ease for home. Pieces that stay with you through different seasons of life, without asking you to pretend.';
export const ABOUT_ORIGIN =
  'SESA began with a personal journey. At nineteen, our founder started Laboratory Technology at university, following a path that felt expected more than chosen. Those years were hard and disconnecting. After graduating at twenty-four, she turned toward what she loved: first interior design, then a wider idea of creating something women could experience every day. That idea became SESA. A brand born from the courage to change direction, and to bring others along as it grows.';
export const ABOUT_CLOSER =
  'You are allowed to change. You are allowed to become.';

export const SIZE_GUIDE = [
  { size: 'XS', bust: '78–82', waist: '60–64', hip: '84–88' },
  { size: 'S', bust: '82–86', waist: '64–68', hip: '88–92' },
  { size: 'M', bust: '86–90', waist: '68–72', hip: '92–96' },
  { size: 'L', bust: '90–96', waist: '72–78', hip: '96–102' },
  { size: 'XL', bust: '96–102', waist: '78–84', hip: '102–108' },
] as const;

export const DELIVERY_NOTES = [
  'Nationwide delivery across Ghana',
  'Pay on delivery available on eligible orders',
  'Easy WhatsApp support for sizing and orders',
] as const;

/** PWA / browser theme. Keep in sync with brand.DEFAULT in tailwind.config.js. */
export const THEME_COLOR = '#8F3048';
export const THEME_SURFACE = '#E5E6EF';

export const BRAND_COLORS = {
  burgundy: '#8F3048',
  gold: '#C8A45D',
  ivory: '#E5E6EF', // lavender mist
  cocoa: '#827A88', // soft charcoal-mauve
  sage: '#C9C5D8', // dusty lavender
  blush: '#E8CCD6', // soft rose
  ink: '#2C1F24',
  white: '#FFFFFF',
} as const;
