import { NextResponse } from 'next/server';
import { getHomepageHeroConfig, resolveStorefrontSlides } from '@/lib/homepage-hero';

export const revalidate = 60;

export async function GET() {
  const config = await getHomepageHeroConfig();
  const slides = resolveStorefrontSlides(config);

  return NextResponse.json(
    {
      mode: config.mode,
      slides,
    },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  );
}
