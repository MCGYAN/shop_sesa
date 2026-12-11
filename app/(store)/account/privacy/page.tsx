'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { CONTACT_EMAIL } from '@/lib/site-brand';

export default function PrivacySettingsPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    async function ensureSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        router.push('/auth/login?redirect=/account/privacy');
        return;
      }
      setReady(true);
    }
    ensureSession();
  }, [router]);

  async function getAccessToken() {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token || null;
  }

  const handleExportData = async () => {
    setExporting(true);
    setMessage(null);
    try {
      const token = await getAccessToken();
      if (!token) {
        router.push('/auth/login?redirect=/account/privacy');
        return;
      }

      const res = await fetch('/api/account/export', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Export failed');

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sesa-data-export-${Date.now()}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setMessage({ type: 'success', text: 'Your data export has downloaded.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Could not export your data.' });
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      setMessage({ type: 'error', text: 'Type DELETE to confirm.' });
      return;
    }

    setDeleting(true);
    setMessage(null);
    try {
      const token = await getAccessToken();
      if (!token) {
        router.push('/auth/login?redirect=/account/privacy');
        return;
      }

      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ confirm: 'DELETE' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Deletion failed');

      await supabase.auth.signOut();
      await fetch('/api/auth/session', { method: 'DELETE' }).catch(() => null);
      router.push('/?account=deleted');
      router.refresh();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Could not delete your account.' });
      setDeleting(false);
    }
  };

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-cream">
        <i className="ri-loader-4-line animate-spin text-4xl text-brand-burgundy" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-cream">
      <div className="border-b border-brand-burgundy/10 bg-brand-cream/95 sticky top-0 z-10 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-5 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/account"
              className="w-9 h-9 flex items-center justify-center hover:bg-brand-latte/50 transition-colors"
            >
              <i className="ri-arrow-left-line text-xl text-brand-burgundy" />
            </Link>
            <div>
              <h1 className="font-serif text-xl italic text-brand-burgundy">Privacy & data</h1>
              <p className="text-sm text-brand-plum/55 font-light">Export or delete your account information</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-5 sm:p-8 space-y-6">
        {message && (
          <div
            className={`px-4 py-3 text-sm border ${
              message.type === 'success'
                ? 'border-brand-burgundy/20 bg-brand-latte/40 text-brand-plum'
                : 'border-brand-burgundy/30 bg-brand-rose/10 text-brand-burgundy'
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="bg-brand-latte/40 border border-brand-burgundy/15 p-4">
          <div className="flex gap-3">
            <i className="ri-shield-check-line text-xl text-brand-burgundy flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-brand-plum mb-1">Your privacy matters</h3>
              <p className="text-sm text-brand-plum/70 leading-relaxed">
                You can download a copy of the personal data we hold for your account, or request
                deletion. Order records needed for accounting may be kept without your login. Read the{' '}
                <Link href="/privacy" className="text-brand-burgundy underline">
                  Privacy Policy
                </Link>{' '}
                for full detail.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/60 border border-brand-burgundy/10 p-6 space-y-6">
          <div>
            <h2 className="font-serif text-2xl italic text-brand-burgundy mb-4 font-light">Data export</h2>
            <p className="text-sm text-brand-plum/65 mb-4 leading-relaxed">
              Download your profile, addresses, orders, waitlist signups, and reviews as a JSON file.
            </p>
            <button
              onClick={handleExportData}
              disabled={exporting}
              className="px-5 py-2.5 bg-brand-burgundy text-brand-cream text-[11px] uppercase tracking-[0.18em] hover:bg-[#6E2538] transition-colors disabled:opacity-50"
            >
              {exporting ? 'Preparing export…' : 'Export my data'}
            </button>
          </div>

          <div className="border-t border-brand-burgundy/10 pt-6">
            <h2 className="font-serif text-2xl italic text-brand-burgundy mb-4 font-light">Delete account</h2>
            <p className="text-sm text-brand-plum/65 mb-4 leading-relaxed">
              This removes your sign-in, profile, saved addresses, wishlist, cart, reviews, and waitlist
              entries. Completed order records may remain for tax and dispute handling.
            </p>

            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-5 py-2.5 border border-brand-burgundy/40 text-brand-burgundy text-[11px] uppercase tracking-[0.18em] hover:bg-brand-rose/10 transition-colors"
              >
                Request account deletion
              </button>
            ) : (
              <div className="border border-brand-burgundy/25 bg-brand-rose/5 p-4 space-y-4">
                <p className="text-sm text-brand-plum/80">
                  Type <span className="font-semibold">DELETE</span> to confirm. This cannot be undone.
                </p>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="DELETE"
                  className="w-full px-3 py-2 border border-brand-burgundy/20 bg-white focus:outline-none focus:border-brand-burgundy"
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteConfirmText('');
                    }}
                    className="flex-1 px-4 py-2 border border-brand-burgundy/20 text-brand-plum text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deleteConfirmText !== 'DELETE' || deleting}
                    className="flex-1 px-4 py-2 bg-brand-burgundy text-brand-cream text-sm disabled:opacity-50"
                  >
                    {deleting ? 'Deleting…' : 'Delete my account'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <p className="text-sm text-brand-plum/55 text-center">
          Questions? Email{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-brand-burgundy underline">
            {CONTACT_EMAIL}
          </a>{' '}
          or{' '}
          <Link href="/contact" className="text-brand-burgundy underline">
            contact support
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
