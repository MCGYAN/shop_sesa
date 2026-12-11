import { NextResponse } from 'next/server';

const ACCESS_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function cookieOptions(maxAge: number) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure}`;
}

/**
 * Store Supabase tokens in HttpOnly cookies for middleware/admin protection.
 * Tokens still come from a successful client-side Supabase login.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const accessToken = String(body.access_token || '').trim();
    const refreshToken = String(body.refresh_token || '').trim();

    if (!accessToken) {
      return NextResponse.json({ error: 'Missing access token' }, { status: 400 });
    }

    const response = NextResponse.json({ ok: true });
    response.headers.append(
      'Set-Cookie',
      `sb-access-token=${encodeURIComponent(accessToken)}; ${cookieOptions(ACCESS_MAX_AGE)}`
    );
    if (refreshToken) {
      response.headers.append(
        'Set-Cookie',
        `sb-refresh-token=${encodeURIComponent(refreshToken)}; ${cookieOptions(REFRESH_MAX_AGE)}`
      );
    }
    return response;
  } catch (err: any) {
    console.error('[auth/session]', err?.message || err);
    return NextResponse.json({ error: 'Could not set session' }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  const clear = 'Path=/; Max-Age=0; HttpOnly; SameSite=Lax';
  response.headers.append('Set-Cookie', `sb-access-token=; ${clear}`);
  response.headers.append('Set-Cookie', `sb-refresh-token=; ${clear}`);
  return response;
}
