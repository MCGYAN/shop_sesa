import { ImageResponse } from 'next/og';
import { SITE_NAME, SITE_TAGLINE, SITE_HERO_TAGLINE } from '@/lib/site-brand';

export const runtime = 'edge';
export const alt = `${SITE_NAME} - ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Dynamic OG image — SESA burgundy + lavender mist */
export default function OpenGraphImage() {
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
          background: 'linear-gradient(140deg, #E5E6EF 0%, #DADBE6 45%, #742B45 100%)',
          color: '#2C1F24',
          fontFamily: 'Georgia, serif',
        }}
      >
        <div style={{ fontSize: 72, fontWeight: 600, letterSpacing: '0.08em' }}>{SITE_NAME}</div>
        <div style={{ fontSize: 36, marginTop: 18, fontStyle: 'italic', color: '#742B45' }}>
          {SITE_TAGLINE}
        </div>
        <div style={{ fontSize: 22, marginTop: 14, color: '#827A88' }}>{SITE_HERO_TAGLINE}</div>
      </div>
    ),
    { ...size }
  );
}
