'use client';

import { SITE_NAME, LOGO_PATH, SITE_TAGLINE } from '@/lib/site-brand';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useRecaptcha } from '@/hooks/useRecaptcha';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { getToken, verifying } = useRecaptcha();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const isHuman = await getToken('admin_login');
    if (!isHuman) {
      setError('Security verification failed. Please try again.');
      setIsLoading(false);
      return;
    }

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      if (data.session) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role, admin_permissions')
          .eq('id', data.session.user.id)
          .single();

        const perms = Array.isArray(profile?.admin_permissions)
          ? profile.admin_permissions
          : [];
        const allowed =
          profile?.role === 'admin' ||
          (profile?.role === 'staff' && perms.length > 0);

        if (!profile || !allowed) {
          await supabase.auth.signOut();
          throw new Error('This account does not have admin access.');
        }

        const secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';
        document.cookie = `sb-access-token=${data.session.access_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax${secureAttr}`;
        document.cookie = `sb-refresh-token=${data.session.refresh_token}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Lax${secureAttr}`;

        router.push('/admin');
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-cream flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <Link href="/" className="inline-block">
            <img
              src={LOGO_PATH}
              alt={SITE_NAME}
              className="h-16 w-auto mx-auto object-contain"
            />
          </Link>
          <p className="mt-5 text-[10px] uppercase tracking-[0.32em] text-brand-gold font-medium">
            {SITE_TAGLINE}
          </p>
          <h1 className="mt-4 font-serif text-3xl text-brand-burgundy italic font-light">
            Admin
          </h1>
          <div className="sesa-burgundy-rule mt-5" />
        </div>

        <div className="bg-brand-ivory border border-brand-burgundy/10 px-6 py-8 md:px-8">
          {error && (
            <div className="mb-6 border border-brand-burgundy/20 bg-brand-burgundy/[0.04] px-4 py-3">
              <p className="text-[11px] uppercase tracking-[0.16em] text-brand-burgundy font-medium">
                Login failed
              </p>
              <p className="text-sm text-brand-mocha/80 mt-1 font-light">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-brand-burgundy/60 mb-2 font-medium">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="w-full bg-transparent border-b border-brand-burgundy/20 py-3 text-brand-burgundy placeholder:text-brand-burgundy/30 focus:outline-none focus:border-brand-burgundy transition-colors"
                placeholder="admin@sesa.store"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.22em] text-brand-burgundy/60 mb-2 font-medium">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full bg-transparent border-b border-brand-burgundy/20 py-3 pr-10 text-brand-burgundy placeholder:text-brand-burgundy/30 focus:outline-none focus:border-brand-burgundy transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-brand-burgundy/40 hover:text-brand-burgundy"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <i className={showPassword ? 'ri-eye-off-line' : 'ri-eye-line'} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || verifying}
              className="w-full mt-4 inline-flex items-center justify-center px-8 py-3.5 bg-brand-burgundy text-brand-cream text-[11px] font-medium uppercase tracking-[0.22em] transition-colors hover:bg-[#6E2538] disabled:opacity-60"
            >
              {isLoading || verifying ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="mt-8 text-center text-[11px] text-brand-mocha/45">
          <Link href="/" className="hover:text-brand-burgundy transition-colors tracking-[0.12em] uppercase">
            Back to store
          </Link>
        </p>
      </div>
    </div>
  );
}
