import { supabaseAdmin } from './supabase-admin';
import { canAccessAdmin } from './admin-permissions';

/**
 * Shared server-side authentication utilities.
 * Use these in API routes and server actions to verify callers.
 */

export interface AuthResult {
    authenticated: boolean;
    user?: any;
    role?: string;
    permissions?: string[];
    error?: string;
}

/**
 * Get Supabase access token from request (Authorization header or sb-access-token cookie).
 */
export function getAuthToken(request: Request): string | null {
    const authHeader = request.headers.get('authorization');
    const bearer = authHeader?.replace(/^Bearer\s+/i, '').trim();
    if (bearer) return bearer;
    const cookie = request.headers.get('cookie') ?? '';
    const match = cookie.match(/\bsb-access-token=([^;]+)/);
    return match ? decodeURIComponent(match[1].trim()) : null;
}

function normalizePermissions(raw: unknown): string[] {
    if (Array.isArray(raw)) return raw.map(String);
    return [];
}

/**
 * Verify that the request has a valid Supabase session
 * and optionally check for admin/staff access.
 *
 * - requireAdmin: full store owner only (role === 'admin')
 * - requireAdminAccess: owner OR staff with at least one permission
 */
export async function verifyAuth(
    request: Request,
    options: { requireAdmin?: boolean; requireAdminAccess?: boolean } = {}
): Promise<AuthResult> {
    const token = getAuthToken(request);

    if (!token) {
        return { authenticated: false, error: 'Missing authorization token' };
    }

    try {
        const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

        if (error || !user) {
            return { authenticated: false, error: 'Invalid or expired token' };
        }

        if (options.requireAdmin || options.requireAdminAccess) {
            const { data: profile, error: profileError } = await supabaseAdmin
                .from('profiles')
                .select('role, admin_permissions')
                .eq('id', user.id)
                .single();

            if (profileError || !profile) {
                return { authenticated: false, error: 'Could not verify user role' };
            }

            const permissions = normalizePermissions(profile.admin_permissions);

            if (options.requireAdmin) {
                if (profile.role !== 'admin') {
                    return { authenticated: false, error: 'Admin access required' };
                }
                return { authenticated: true, user, role: profile.role, permissions };
            }

            // requireAdminAccess
            if (!canAccessAdmin(profile.role, permissions)) {
                return { authenticated: false, error: 'Admin access required' };
            }

            return { authenticated: true, user, role: profile.role, permissions };
        }

        return { authenticated: true, user };
    } catch (err: any) {
        return { authenticated: false, error: err.message || 'Auth verification failed' };
    }
}

/**
 * Verify admin auth for server actions.
 * Requires passing the auth token from the client.
 * Accepts full admin or staff with permissions.
 */
export async function verifyAdminToken(token: string): Promise<AuthResult> {
    if (!token) {
        return { authenticated: false, error: 'Missing token' };
    }

    try {
        const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

        if (error || !user) {
            return { authenticated: false, error: 'Invalid or expired token' };
        }

        const { data: profile, error: profileError } = await supabaseAdmin
            .from('profiles')
            .select('role, admin_permissions')
            .eq('id', user.id)
            .single();

        if (profileError || !profile) {
            return { authenticated: false, error: 'Could not verify role' };
        }

        const permissions = normalizePermissions(profile.admin_permissions);

        if (!canAccessAdmin(profile.role, permissions)) {
            return { authenticated: false, error: 'Admin access required' };
        }

        return { authenticated: true, user, role: profile.role, permissions };
    } catch (err: any) {
        return { authenticated: false, error: err.message || 'Auth failed' };
    }
}
