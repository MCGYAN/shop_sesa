import { NextResponse } from 'next/server';
import { verifyAuth } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { ADMIN_PERMISSIONS, OWNER_ONLY_PERMISSIONS } from '@/lib/admin-permissions';

async function assertTeamAdmin(request: Request) {
  const auth = await verifyAuth(request, { requireAdminAccess: true });
  if (!auth.authenticated || !auth.user) {
    return { error: NextResponse.json({ error: auth.error || 'Unauthorized' }, { status: 401 }) };
  }
  if (auth.role !== 'admin') {
    return { error: NextResponse.json({ error: 'Only the store owner can manage the team.' }, { status: 403 }) };
  }
  return { auth };
}

const ALLOWED_KEYS = new Set(ADMIN_PERMISSIONS.map((p) => p.key));

function sanitizePermissions(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return [...new Set(input.map(String).filter((k) => ALLOWED_KEYS.has(k as any)))];
}

/** List staff + admins for team page */
export async function GET(request: Request) {
  const gate = await assertTeamAdmin(request);
  if (gate.error) return gate.error;

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('id, email, full_name, role, admin_permissions, updated_at, created_at')
    .in('role', ['admin', 'staff'])
    .order('role', { ascending: true })
    .order('email', { ascending: true });

  if (error) {
    console.error('[team GET]', error);
    return NextResponse.json({ error: 'Failed to load team.' }, { status: 500 });
  }

  return NextResponse.json({
    members: data || [],
    permissionOptions: ADMIN_PERMISSIONS.map((p) => ({
      key: p.key,
      label: p.label,
      ownerRecommended: OWNER_ONLY_PERMISSIONS.includes(p.key as any),
    })),
  });
}

/**
 * Lookup email OR grant/update staff permissions.
 * body.action: 'lookup' | 'grant' | 'revoke'
 */
export async function POST(request: Request) {
  const gate = await assertTeamAdmin(request);
  if (gate.error) return gate.error;

  try {
    const body = await request.json();
    const action = String(body.action || 'lookup');
    const email = String(body.email || '')
      .trim()
      .toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Enter a valid email.' }, { status: 400 });
    }

    if (action === 'lookup') {
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('id, email, full_name, role, admin_permissions')
        .ilike('email', email)
        .maybeSingle();

      if (!profile) {
        return NextResponse.json({
          found: false,
          message: 'Email not found. Ask them to sign up first, then try again.',
        });
      }

      if (profile.id === gate.auth!.user.id) {
        return NextResponse.json({
          found: true,
          profile,
          message: 'That is your own account.',
        });
      }

      return NextResponse.json({ found: true, profile });
    }

    if (action === 'grant') {
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('id, email, full_name, role, admin_permissions')
        .ilike('email', email)
        .maybeSingle();

      if (!profile) {
        return NextResponse.json(
          { error: 'Email not found. Ask them to sign up first, then try again.' },
          { status: 404 }
        );
      }

      if (profile.role === 'admin') {
        return NextResponse.json(
          { error: 'This person is already a full admin. No extra grants needed.' },
          { status: 400 }
        );
      }

      if (profile.id === gate.auth!.user.id) {
        return NextResponse.json({ error: 'You cannot change your own team access this way.' }, { status: 400 });
      }

      const permissions = sanitizePermissions(body.permissions);
      if (permissions.length === 0) {
        return NextResponse.json(
          { error: 'Select at least one area they can access.' },
          { status: 400 }
        );
      }

      const { data: updated, error } = await supabaseAdmin
        .from('profiles')
        .update({
          role: 'staff',
          admin_permissions: permissions,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id)
        .select('id, email, full_name, role, admin_permissions')
        .single();

      if (error) {
        console.error('[team grant]', error);
        return NextResponse.json({ error: 'Could not grant access.' }, { status: 500 });
      }

      return NextResponse.json({ success: true, profile: updated });
    }

    if (action === 'revoke') {
      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('id, email, role')
        .ilike('email', email)
        .maybeSingle();

      if (!profile) {
        return NextResponse.json({ error: 'Email not found.' }, { status: 404 });
      }

      if (profile.role === 'admin') {
        return NextResponse.json({ error: 'Cannot remove a full admin this way.' }, { status: 400 });
      }

      if (profile.id === gate.auth!.user.id) {
        return NextResponse.json({ error: 'Cannot revoke your own access.' }, { status: 400 });
      }

      const { error } = await supabaseAdmin
        .from('profiles')
        .update({
          role: 'customer',
          admin_permissions: [],
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id);

      if (error) {
        console.error('[team revoke]', error);
        return NextResponse.json({ error: 'Could not remove access.' }, { status: 500 });
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  } catch (err: any) {
    console.error('[team]', err);
    return NextResponse.json({ error: err.message || 'Unexpected error' }, { status: 500 });
  }
}
