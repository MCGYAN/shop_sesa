import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Cheap junk-path block (WordPress / env scanners). Saves CDN for real shoppers.
    const lower = pathname.toLowerCase();
    if (
        lower.includes('/wp-admin') ||
        lower.includes('/wp-login') ||
        lower.includes('/xmlrpc') ||
        lower.includes('/phpmyadmin') ||
        lower.endsWith('.php') ||
        lower.endsWith('.env') ||
        lower.includes('/.git') ||
        lower.includes('/wp-content') ||
        lower.includes('/wp-includes')
    ) {
        return new NextResponse(null, { status: 404 });
    }

    const response = NextResponse.next();

    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    if (pathname.startsWith('/admin')) {
        response.headers.set('X-Robots-Tag', 'noindex, nofollow');
        response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');

        if (pathname === '/admin/login') {
            return response;
        }

        let token: string | undefined;
        token = request.cookies.get('sb-access-token')?.value;

        if (!token) {
            const projectRef = supabaseUrl?.split('//')[1]?.split('.')[0];
            token = request.cookies.get(`sb-${projectRef}-auth-token`)?.value;
        }

        if (!token) {
            for (const [name, cookie] of request.cookies) {
                if (name.startsWith('sb-') && (name.endsWith('-auth-token') || name.includes('auth'))) {
                    try {
                        const parsed = JSON.parse(cookie.value);
                        if (Array.isArray(parsed) && parsed[0]) {
                            token = parsed[0];
                        } else if (typeof parsed === 'object' && parsed.access_token) {
                            token = parsed.access_token;
                        } else if (typeof parsed === 'string') {
                            token = parsed;
                        }
                    } catch {
                        token = cookie.value;
                    }
                    if (token) break;
                }
            }
        }

        if (!token) {
            const loginUrl = new URL('/admin/login', request.url);
            loginUrl.searchParams.set('redirect', pathname);
            return NextResponse.redirect(loginUrl);
        }

        if (!supabaseServiceKey) {
            console.error('[Middleware] Missing SUPABASE_SERVICE_ROLE_KEY — blocking admin access');
            const loginUrl = new URL('/admin/login', request.url);
            loginUrl.searchParams.set('error', 'server_misconfigured');
            return NextResponse.redirect(loginUrl);
        }

        try {
            const supabase = createClient(supabaseUrl, supabaseServiceKey, {
                auth: { autoRefreshToken: false, persistSession: false }
            });

            const { data: { user }, error } = await supabase.auth.getUser(token);

            if (error || !user) {
                const loginUrl = new URL('/admin/login', request.url);
                loginUrl.searchParams.set('redirect', pathname);
                loginUrl.searchParams.set('error', 'session_expired');
                return NextResponse.redirect(loginUrl);
            }

            const { data: profile } = await supabase
                .from('profiles')
                .select('role, admin_permissions')
                .eq('id', user.id)
                .single();

            const perms = Array.isArray(profile?.admin_permissions)
                ? profile.admin_permissions
                : [];
            const allowed =
                profile?.role === 'admin' ||
                (profile?.role === 'staff' && perms.length > 0);

            if (!profile || !allowed) {
                const loginUrl = new URL('/admin/login', request.url);
                loginUrl.searchParams.set('error', 'unauthorized');
                return NextResponse.redirect(loginUrl);
            }

            response.headers.set('x-user-id', user.id);
            response.headers.set('x-user-role', profile.role);
        } catch (err) {
            console.error('[Middleware] Auth check error:', err);
            const loginUrl = new URL('/admin/login', request.url);
            loginUrl.searchParams.set('error', 'session_expired');
            return NextResponse.redirect(loginUrl);
        }
    }

    if (pathname.startsWith('/api/')) {
        response.headers.set('X-Content-Type-Options', 'nosniff');
        // Allow CDN caching for public storefront reads (see next.config headers).
        // Keep private APIs uncached.
        const cacheable =
            pathname.startsWith('/api/storefront/') ||
            pathname.startsWith('/api/promotions/quote');
        if (!cacheable) {
            response.headers.set('Cache-Control', 'no-store');
        }
    }

    return response;
}

export const config = {
    matcher: [
        '/admin/:path*',
        '/api/:path*',
        // Junk scanners (kept narrow so real pages don't pay middleware CPU)
        '/wp-admin/:path*',
        '/wp-login.php',
        '/xmlrpc.php',
        '/phpmyadmin/:path*',
        '/.env',
        '/.git/:path*',
    ],
};
