import { HERO_SLIDES } from '@/lib/site-brand';
import { supabaseAdmin } from '@/lib/supabase-admin';

export type HeroMode = 'single' | 'slider';

export type HeroSlide = {
  id: string;
  desktop: string;
  mobile: string;
  alt: string;
};

export type HomepageHeroConfig = {
  mode: HeroMode;
  slides: HeroSlide[];
};

/** Desktop hero target: 16:9. Mobile: 9:16. Tolerance ±3%. */
export const HERO_DESKTOP_RATIO = 16 / 9;
export const HERO_MOBILE_RATIO = 9 / 16;
export const HERO_RATIO_TOLERANCE = 0.03;

export const DEFAULT_HOMEPAGE_HERO: HomepageHeroConfig = {
  mode: 'slider',
  slides: HERO_SLIDES.map((slide, index) => ({
    id: `slide-${index + 1}`,
    desktop: slide.desktop,
    mobile: slide.mobile,
    alt: slide.alt,
  })),
};

export function createEmptySlide(): HeroSlide {
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : `${Date.now().toString(36)}`;
  return {
    id: `slide-${id}`,
    desktop: '',
    mobile: '',
    alt: '',
  };
}

export function ratioWithinTolerance(
  width: number,
  height: number,
  target: number,
  tolerance = HERO_RATIO_TOLERANCE
): boolean {
  if (width <= 0 || height <= 0) return false;
  const actual = width / height;
  return Math.abs(actual - target) / target <= tolerance;
}

export function formatRatioLabel(target: number): string {
  if (Math.abs(target - HERO_DESKTOP_RATIO) < 0.001) return '16:9';
  if (Math.abs(target - HERO_MOBILE_RATIO) < 0.001) return '9:16';
  return target.toFixed(3);
}

export function describeRatioError(
  width: number,
  height: number,
  target: number,
  slot: 'desktop' | 'mobile'
): string {
  const actual = width / height;
  const label = formatRatioLabel(target);
  const actualLabel = actual.toFixed(3);
  return `${slot === 'desktop' ? 'Desktop' : 'Mobile'} image must be ${label} (±3%). This file is ${width}×${height} (ratio ${actualLabel}).`;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function normalizeHomepageHero(raw: unknown): HomepageHeroConfig {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_HOMEPAGE_HERO);
  }

  const data = raw as Record<string, unknown>;
  const mode: HeroMode = data.mode === 'single' ? 'single' : 'slider';
  const slidesRaw = Array.isArray(data.slides) ? data.slides : [];

  const slides: HeroSlide[] = slidesRaw
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null;
      const slide = item as Record<string, unknown>;
      const desktop = isNonEmptyString(slide.desktop) ? slide.desktop.trim() : '';
      const mobile = isNonEmptyString(slide.mobile) ? slide.mobile.trim() : '';
      if (!desktop && !mobile) return null;
      return {
        id: isNonEmptyString(slide.id) ? slide.id.trim() : `slide-${index + 1}`,
        desktop,
        mobile,
        alt: isNonEmptyString(slide.alt) ? slide.alt.trim() : 'SESA campaign',
      } satisfies HeroSlide;
    })
    .filter((slide): slide is HeroSlide => slide !== null);

  if (slides.length === 0) {
    return structuredClone(DEFAULT_HOMEPAGE_HERO);
  }

  if (mode === 'single') {
    return { mode: 'single', slides: [slides[0]] };
  }

  return { mode: 'slider', slides };
}

/** Slides ready for the storefront (complete pairs only). */
export function resolveStorefrontSlides(config: HomepageHeroConfig): HeroSlide[] {
  const complete = config.slides.filter(
    (slide) => isNonEmptyString(slide.desktop) && isNonEmptyString(slide.mobile)
  );

  if (complete.length === 0) {
    return DEFAULT_HOMEPAGE_HERO.slides;
  }

  if (config.mode === 'single') {
    return [complete[0]];
  }

  return complete;
}

export async function getHomepageHeroConfig(): Promise<HomepageHeroConfig> {
  try {
    const { data, error } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'homepage_hero')
      .maybeSingle();

    if (error || !data?.value) {
      return structuredClone(DEFAULT_HOMEPAGE_HERO);
    }

    return normalizeHomepageHero(data.value);
  } catch {
    return structuredClone(DEFAULT_HOMEPAGE_HERO);
  }
}

export function validateHeroConfigForSave(config: HomepageHeroConfig): string | null {
  if (config.mode !== 'single' && config.mode !== 'slider') {
    return 'Choose Single or Slider mode.';
  }

  if (!Array.isArray(config.slides) || config.slides.length === 0) {
    return 'Add at least one hero slide.';
  }

  const slides = config.mode === 'single' ? [config.slides[0]] : config.slides;

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    const label = config.mode === 'single' ? 'Hero' : `Slide ${i + 1}`;
    if (!isNonEmptyString(slide.desktop)) {
      return `${label}: upload a desktop image (16:9).`;
    }
    if (!isNonEmptyString(slide.mobile)) {
      return `${label}: upload a mobile image (9:16).`;
    }
  }

  return null;
}
