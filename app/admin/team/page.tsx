'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ADMIN_PERMISSIONS, OWNER_ONLY_PERMISSIONS } from '@/lib/admin-permissions';

type Member = {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  admin_permissions: string[] | null;
};

export default function AdminTeamPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [lookupResult, setLookupResult] = useState<{
    found: boolean;
    message?: string;
    profile?: Member;
  } | null>(null);
  const [selectedPerms, setSelectedPerms] = useState<string[]>(['orders', 'dashboard']);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const authHeaders = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Not signed in');
    return {
      Authorization: `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
    };
  }, []);

  const loadTeam = useCallback(async () => {
    try {
      const headers = await authHeaders();
      const res = await fetch('/api/admin/team', { headers });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load');
      setMembers(data.members || []);
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  const togglePerm = (key: string) => {
    setSelectedPerms((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    setLookupResult(null);
    try {
      const headers = await authHeaders();
      const res = await fetch('/api/admin/team', {
        method: 'POST',
        headers,
        body: JSON.stringify({ action: 'lookup', email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lookup failed');
      setLookupResult(data);
      if (data.found && data.profile?.admin_permissions?.length) {
        setSelectedPerms(data.profile.admin_permissions);
      }
      if (data.found && data.profile) {
        setEditingId(data.profile.id);
      }
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleGrant = async () => {
    if (!lookupResult?.profile) return;
    setBusy(true);
    setMessage(null);
    try {
      const headers = await authHeaders();
      const res = await fetch('/api/admin/team', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          action: 'grant',
          email: lookupResult.profile.email,
          permissions: selectedPerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not grant access');
      setMessage({
        type: 'ok',
        text: `Access updated for ${data.profile.email}. They can sign in at /admin/login.`,
      });
      setLookupResult(null);
      setEmail('');
      setEditingId(null);
      await loadTeam();
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async (memberEmail: string) => {
    if (!confirm(`Remove admin access for ${memberEmail}?`)) return;
    setBusy(true);
    setMessage(null);
    try {
      const headers = await authHeaders();
      const res = await fetch('/api/admin/team', {
        method: 'POST',
        headers,
        body: JSON.stringify({ action: 'revoke', email: memberEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not remove access');
      setMessage({ type: 'ok', text: 'Access removed.' });
      await loadTeam();
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (member: Member) => {
    setEmail(member.email);
    setLookupResult({ found: true, profile: member });
    setSelectedPerms(member.admin_permissions || []);
    setEditingId(member.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-brand-burgundy/50 text-[11px] uppercase tracking-[0.28em]">
        Loading
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      <p className="text-[10px] uppercase tracking-[0.28em] text-brand-gold mb-2">Owner only</p>
      <h1 className="font-serif text-3xl md:text-4xl italic text-brand-burgundy font-light">
        Team access
      </h1>
      <p className="text-brand-plum/55 mt-2 font-light text-sm mb-6">
        Give workers access to parts of the admin. They must sign up first with their email.
      </p>

      <div className="border border-brand-burgundy/20 bg-brand-latte/40 px-4 py-3 text-sm text-brand-plum mb-8">
        <p className="font-medium text-brand-burgundy mb-1">How it works</p>
        <ol className="list-decimal ml-4 space-y-1 font-light text-brand-plum/70">
          <li>Worker creates an account on the store (sign up).</li>
          <li>You enter their email here.</li>
          <li>If found, tick which admin pages they can open.</li>
          <li>If not found, ask them to sign up first.</li>
        </ol>
      </div>

      {message && (
        <div
          className={`mb-6 px-4 py-3 text-sm border ${
            message.type === 'ok'
              ? 'border-brand-burgundy/20 bg-brand-latte/40 text-brand-plum'
              : 'border-brand-burgundy/30 bg-brand-rose/10 text-brand-burgundy'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleLookup} className="border border-brand-burgundy/15 bg-white/40 p-6 mb-8 space-y-4">
        <h2 className="font-serif italic text-xl text-brand-burgundy font-light">
          {editingId ? 'Edit access' : 'Add by email'}
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="worker@email.com"
            className="boutique-input border border-brand-burgundy/15 flex-1"
          />
          <button type="submit" disabled={busy} className="boutique-btn-secondary disabled:opacity-50">
            {busy ? 'Checking…' : 'Find email'}
          </button>
        </div>

        {lookupResult && !lookupResult.found && (
          <p className="text-sm text-brand-burgundy border border-brand-burgundy/20 bg-brand-rose/10 px-4 py-3">
            {lookupResult.message || 'Email not found. Ask them to sign up first.'}
          </p>
        )}

        {lookupResult?.found && lookupResult.profile && lookupResult.profile.role !== 'admin' && (
          <div className="pt-2 space-y-4">
            <p className="text-sm text-brand-plum">
              Found: <span className="font-medium">{lookupResult.profile.email}</span>
              {lookupResult.profile.full_name ? ` · ${lookupResult.profile.full_name}` : ''}
            </p>
            <p className="text-[11px] uppercase tracking-[0.16em] text-brand-plum/50">
              Choose what they can access
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ADMIN_PERMISSIONS.filter((perm) => !('hidden' in perm && perm.hidden)).map((perm) => (
                <label
                  key={perm.key}
                  className={`flex items-start gap-3 px-3 py-2.5 border cursor-pointer transition-colors ${
                    selectedPerms.includes(perm.key)
                      ? 'border-brand-burgundy bg-brand-latte/30'
                      : 'border-brand-burgundy/10 hover:border-brand-burgundy/25'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedPerms.includes(perm.key)}
                    onChange={() => togglePerm(perm.key)}
                    className="mt-0.5"
                  />
                  <span className="text-sm text-brand-plum">
                    {perm.label}
                    {OWNER_ONLY_PERMISSIONS.includes(perm.key as any) && (
                      <span className="block text-[10px] uppercase tracking-wider text-brand-gold mt-0.5">
                        Sensitive — usually owner only
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
            <button
              type="button"
              onClick={handleGrant}
              disabled={busy || selectedPerms.length === 0}
              className="boutique-btn-primary disabled:opacity-50"
            >
              {busy ? 'Saving…' : 'Save access'}
            </button>
          </div>
        )}

        {lookupResult?.found && lookupResult.profile?.role === 'admin' && (
          <p className="text-sm text-brand-plum/70">
            This account is a full admin and already has full access.
          </p>
        )}
      </form>

      <section>
        <h2 className="font-serif italic text-xl text-brand-burgundy font-light mb-4">Current team</h2>
        <div className="space-y-3">
          {members.map((m) => (
            <div
              key={m.id}
              className="border border-brand-burgundy/15 bg-white/40 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="text-brand-plum font-medium">{m.email}</p>
                <p className="text-xs text-brand-plum/50 mt-1">
                  {m.role === 'admin'
                    ? 'Full admin (owner)'
                    : `Staff · ${(m.admin_permissions || []).join(', ') || 'no pages'}`}
                </p>
              </div>
              {m.role === 'staff' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(m)}
                    className="text-[11px] uppercase tracking-[0.14em] border border-brand-burgundy/20 px-3 py-2 text-brand-burgundy"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRevoke(m.email)}
                    disabled={busy}
                    className="text-[11px] uppercase tracking-[0.14em] border border-brand-burgundy/15 px-3 py-2 text-brand-plum/50"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
