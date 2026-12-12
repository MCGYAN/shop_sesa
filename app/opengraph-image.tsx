import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { SITE_NAME, SITE_TAGLINE, THEME_COLOR } from '@/lib/site-brand';

export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Dynamic OG fallback — gold SESA logo on brand burgundy */
export default async function OpenGraphImage() {
  let logoSrc: string | null = null;
  try {
    const bytes = await readFile(join(process.cwd(), 'public', 'logo.png'));
    logoSrc = `data:image/png;base64,${bytes.toString('base64')}`;
  } catch {
    logoSrc = null;
  }

  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: THEME_COLOR,
        }}
      >
        {logoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoSrc}
            alt={SITE_NAME}
            width={420}
            height={520}
            style={{ objectFit: 'contain' }}
          />
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              color: '#C8A45D',
              fontFamily: 'Georgia, serif',
            }}
          >
            <div style={{ fontSize: 96, fontWeight: 600, letterSpacing: '0.12em' }}>{SITE_NAME}</div>
            <div style={{ fontSize: 32, marginTop: 16, fontStyle: 'italic' }}>{SITE_TAGLINE}</div>
          </div>
        )}
      </div>
    ),
    { ...size }
  );
}
