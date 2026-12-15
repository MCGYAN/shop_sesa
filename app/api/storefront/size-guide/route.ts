import { NextResponse } from 'next/server';
import { getSizeGuideConfig } from '@/lib/size-guide';

export const revalidate = 60;

export async function GET() {
  const config = await getSizeGuideConfig();

  return NextResponse.json(config, {
    headers: {
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
