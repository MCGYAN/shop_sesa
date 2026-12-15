import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';
import {
  describeRatioError,
  HERO_DESKTOP_RATIO,
  HERO_MOBILE_RATIO,
  ratioWithinTolerance,
} from '@/lib/homepage-hero';

export const runtime = 'nodejs';

const MAX_BYTES = 25 * 1024 * 1024; // 25MB — keep masters, no downscale
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/heic',
  'image/heif',
]);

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

function extensionFor(mime: string, filename: string): string {
  const fromName = filename.split('.').pop()?.toLowerCase();
  if (fromName && ['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic', 'heif'].includes(fromName)) {
    return fromName === 'jpeg' ? 'jpg' : fromName;
  }
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('avif')) return 'avif';
  if (mime.includes('heic')) return 'heic';
  if (mime.includes('heif')) return 'heif';
  return 'jpg';
}

/** Minimal PNG/JPEG/WebP dimension probe without re-encoding the file. */
async function readImageSize(buffer: Buffer, mime: string): Promise<{ width: number; height: number } | null> {
  try {
    // JPEG SOF
    if (mime.includes('jpeg') || mime.includes('jpg')) {
      let i = 2;
      while (i < buffer.length - 8) {
        if (buffer[i] !== 0xff) break;
        const marker = buffer[i + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          const height = buffer.readUInt16BE(i + 5);
          const width = buffer.readUInt16BE(i + 7);
          return { width, height };
        }
        const len = buffer.readUInt16BE(i + 2);
        i += 2 + len;
      }
    }

    // PNG IHDR
    if (mime.includes('png') && buffer.length >= 24) {
      if (buffer.toString('ascii', 1, 4) === 'PNG') {
        const width = buffer.readUInt32BE(16);
        const height = buffer.readUInt32BE(20);
        return { width, height };
      }
    }

    // WebP VP8 / VP8L / VP8X
    if (mime.includes('webp') && buffer.toString('ascii', 0, 4) === 'RIFF') {
      const chunk = buffer.toString('ascii', 12, 16);
      if (chunk === 'VP8X' && buffer.length >= 30) {
        const width = 1 + buffer.readUIntLE(24, 3);
        const height = 1 + buffer.readUIntLE(27, 3);
        return { width, height };
      }
      if (chunk === 'VP8 ' && buffer.length >= 30) {
        const width = buffer.readUInt16LE(26) & 0x3fff;
        const height = buffer.readUInt16LE(28) & 0x3fff;
        return { width, height };
      }
      if (chunk === 'VP8L' && buffer.length >= 25) {
        const bits = buffer.readUInt32LE(21);
        const width = (bits & 0x3fff) + 1;
        const height = ((bits >> 14) & 0x3fff) + 1;
        return { width, height };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export async function POST(request: Request) {
  const gate = await assertHomepageAccess(request);
  if (gate.error) return gate.error;

  try {
    const form = await request.formData();
    const file = form.get('file');
    const slot = String(form.get('slot') || '');
    const slideId = String(form.get('slideId') || 'slide').replace(/[^a-zA-Z0-9_-]/g, '');
    const widthHint = Number(form.get('width') || 0);
    const heightHint = Number(form.get('height') || 0);

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }
    if (slot !== 'desktop' && slot !== 'mobile') {
      return NextResponse.json({ error: 'Slot must be desktop or mobile.' }, { status: 400 });
    }
    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: `Image must be under ${Math.round(MAX_BYTES / (1024 * 1024))}MB.` },
        { status: 400 }
      );
    }

    const mime = (file.type || 'image/jpeg').toLowerCase();
    if (mime && !mime.startsWith('image/') && !ALLOWED_TYPES.has(mime)) {
      return NextResponse.json({ error: 'Only image files are allowed.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const probed = await readImageSize(buffer, mime);
    const width = probed?.width || widthHint;
    const height = probed?.height || heightHint;

    const target = slot === 'desktop' ? HERO_DESKTOP_RATIO : HERO_MOBILE_RATIO;

    // HEIC/unknown: require client-measured width/height when we cannot probe
    if ((!width || !height) && (mime.includes('heic') || mime.includes('heif') || !probed)) {
      if (!widthHint || !heightHint) {
        return NextResponse.json(
          {
            error:
              'Could not read image dimensions. Export as JPEG in Preview, or try another browser.',
          },
          { status: 400 }
        );
      }
    }

    const finalW = width || widthHint;
    const finalH = height || heightHint;
    if (finalW > 0 && finalH > 0 && !ratioWithinTolerance(finalW, finalH, target)) {
      return NextResponse.json(
        { error: describeRatioError(finalW, finalH, target, slot) },
        { status: 400 }
      );
    }

    const ext = extensionFor(mime, file.name || 'hero.jpg');
    const path = `homepage-hero/${slideId}/${slot}-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from('media')
      .upload(path, buffer, {
        contentType: mime.startsWith('image/') ? mime : 'image/jpeg',
        upsert: false,
        cacheControl: '31536000',
      });

    if (uploadError) {
      console.error('[homepage-hero/upload]', uploadError);
      return NextResponse.json({ error: uploadError.message || 'Upload failed.' }, { status: 500 });
    }

    const { data: publicData } = supabaseAdmin.storage.from('media').getPublicUrl(path);

    return NextResponse.json({
      success: true,
      url: publicData.publicUrl,
      path,
      width: finalW || null,
      height: finalH || null,
      slot,
    });
  } catch (err: any) {
    console.error('[homepage-hero/upload]', err);
    return NextResponse.json({ error: err.message || 'Unexpected error' }, { status: 500 });
  }
}
