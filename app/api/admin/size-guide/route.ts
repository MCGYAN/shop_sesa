import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';
import {
  DEFAULT_SIZE_GUIDE_NOTE,
  getSizeGuideConfig,
  normalizeSizeGuide,
  validateSizeGuideForSave,
  type SizeGuideConfig,
} from '@/lib/size-guide';

async function assertSizeGuideAccess(request: Request) {
  const auth = await verifyAuth(request, { requireAdminAccess: true });
  if (!auth.authenticated || !auth.user) {
    return { error: NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 }) };
  }
  const allowed =
    auth.role === 'admin' ||
    auth.permissions?.includes('size-guide') ||
    auth.permissions?.includes('products');
  if (!allowed) {
    return { error: NextResponse.json({ error: 'Size guide access required' }, { status: 403 }) };
  }
  return { auth };
}

export async function GET(request: Request) {
  const gate = await assertSizeGuideAccess(request);
  if (gate.error) return gate.error;

  const config = await getSizeGuideConfig();
  return NextResponse.json(config);
}

export async function PUT(request: Request) {
  const gate = await assertSizeGuideAccess(request);
  if (gate.error) return gate.error;

  try {
    const body = await request.json();
    const config = normalizeSizeGuide(body) as SizeGuideConfig;
    const validationError = validateSizeGuideForSave(config);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const value: SizeGuideConfig = {
      note: config.note.trim() || DEFAULT_SIZE_GUIDE_NOTE,
      rows: config.rows.map((row) => ({
        size: row.size.trim(),
        bust: row.bust.trim(),
        waist: row.waist.trim(),
        hip: row.hip.trim(),
      })),
    };

    const { error } = await supabaseAdmin.from('store_settings').upsert(
      {
        key: 'size_guide',
        value,
        description: 'Global product size guide (bust / waist / hip in cm)',
        updated_at: new Date().toISOString(),
        updated_by: gate.auth!.user.id,
      },
      { onConflict: 'key' }
    );

    if (error) {
      console.error('[size-guide]', error);
      return NextResponse.json({ error: 'Could not save size guide.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, config: value });
  } catch (err: any) {
    console.error('[size-guide]', err);
    return NextResponse.json({ error: err.message || 'Unexpected error' }, { status: 500 });
  }
}
