import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';
import {
  getHomepageHeroConfig,
  normalizeHomepageHero,
  validateHeroConfigForSave,
  type HomepageHeroConfig,
} from '@/lib/homepage-hero';

async function assertHomepageAccess(request: Request) {
  const auth = await verifyAuth(request, { requireAdminAccess: true });
  if (!auth.authenticated || !auth.user) {
    return { error: NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 }) };
  }
  if (auth.role !== 'admin' && !auth.permissions?.includes('homepage')) {
    return { error: NextResponse.json({ error: 'Homepage access required' }, { status: 403 }) };
  }
  return { auth };
}

export async function GET(request: Request) {
  const gate = await assertHomepageAccess(request);
  if (gate.error) return gate.error;

  const config = await getHomepageHeroConfig();
  return NextResponse.json(config);
}

export async function PUT(request: Request) {
  const gate = await assertHomepageAccess(request);
  if (gate.error) return gate.error;

  try {
    const body = await request.json();
    const config = normalizeHomepageHero(body) as HomepageHeroConfig;
    const validationError = validateHeroConfigForSave(config);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const value: HomepageHeroConfig =
      config.mode === 'single'
        ? { mode: 'single', slides: [config.slides[0]] }
        : { mode: 'slider', slides: config.slides };

    const { error } = await supabaseAdmin.from('store_settings').upsert(
      {
        key: 'homepage_hero',
        value,
        description: 'Homepage hero: single image or slider with desktop 16:9 and mobile 9:16 slots',
        updated_at: new Date().toISOString(),
        updated_by: gate.auth!.user.id,
      },
      { onConflict: 'key' }
    );

    if (error) {
      console.error('[homepage-hero]', error);
      return NextResponse.json({ error: 'Could not save homepage hero.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, config: value });
  } catch (err: any) {
    console.error('[homepage-hero]', err);
    return NextResponse.json({ error: err.message || 'Unexpected error' }, { status: 500 });
  }
}
