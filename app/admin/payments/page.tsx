'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { DEFAULT_PAYMENT_DETAILS, type PaymentDetails } from '@/lib/admin-permissions';

export default function AdminPaymentsPage() {
  const [form, setForm] = useState<PaymentDetails>({ ...DEFAULT_PAYMENT_DETAILS });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) return;
        const res = await fetch('/api/admin/payment-details', {
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setForm({ ...DEFAULT_PAYMENT_DETAILS, ...data });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not signed in');

      const res = await fetch('/api/admin/payment-details', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setForm(data.details);
      setMessage({
        type: 'ok',
        text: 'Saved. Customers will see these details on the payment page.',
      });
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Could not save' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-brand-burgundy/50 text-[11px] uppercase tracking-[0.28em]">
        Loading
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <p className="text-[10px] uppercase tracking-[0.28em] text-brand-gold mb-2">Admin only</p>
      <h1 className="font-serif text-3xl md:text-4xl italic text-brand-burgundy font-light">
        Payment details
      </h1>
      <p className="text-brand-plum/55 mt-2 font-light text-sm mb-6">
        MoMo and bank info customers use when paying. Keep the name exactly as it appears on the wallet.
      </p>

      <div className="border border-brand-burgundy/20 bg-brand-latte/40 px-4 py-3 text-sm text-brand-plum mb-8">
        <p className="font-medium text-brand-burgundy mb-1">Only for you (and staff you allow)</p>
        <p className="font-light text-brand-plum/70">
          This page is not public. Customers only see these details on the checkout payment screen and in their payment email — never in the admin menu.
        </p>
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

      <form onSubmit={handleSave} className="space-y-8">
        <section className="border border-brand-burgundy/15 bg-white/40 p-6 space-y-5">
          <h2 className="font-serif italic text-xl text-brand-burgundy font-light">Mobile Money</h2>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
              Network
            </label>
            <select
              value={form.momo_network}
              onChange={(e) => setForm({ ...form, momo_network: e.target.value })}
              className="boutique-input border border-brand-burgundy/15"
            >
              <option value="MTN">MTN</option>
              <option value="Vodafone">Vodafone</option>
              <option value="AirtelTigo">AirtelTigo</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
              MoMo number
            </label>
            <input
              type="tel"
              required
              value={form.momo_number}
              onChange={(e) => setForm({ ...form, momo_number: e.target.value })}
              className="boutique-input border border-brand-burgundy/15"
              placeholder="0597558398"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
              Name on MoMo (exact)
            </label>
            <input
              type="text"
              required
              value={form.momo_account_name}
              onChange={(e) => setForm({ ...form, momo_account_name: e.target.value })}
              className="boutique-input border border-brand-burgundy/15"
              placeholder="AGYEI AFIA ADUTWUMWAA"
            />
            <p className="text-xs text-brand-plum/45 mt-2 font-light">
              Must match what MTN shows when someone sends money.
            </p>
          </div>
        </section>

        <section className="border border-brand-burgundy/15 bg-white/40 p-6 space-y-5">
          <h2 className="font-serif italic text-xl text-brand-burgundy font-light">Bank (optional)</h2>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
              Bank name
            </label>
            <input
              type="text"
              value={form.bank_name}
              onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
              className="boutique-input border border-brand-burgundy/15"
              placeholder="e.g. GCB"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
              Account number
            </label>
            <input
              type="text"
              value={form.bank_account_number}
              onChange={(e) => setForm({ ...form, bank_account_number: e.target.value })}
              className="boutique-input border border-brand-burgundy/15"
            />
          </div>
          <div>
            <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
              Account name
            </label>
            <input
              type="text"
              value={form.bank_account_name}
              onChange={(e) => setForm({ ...form, bank_account_name: e.target.value })}
              className="boutique-input border border-brand-burgundy/15"
            />
          </div>
        </section>

        <div>
          <label className="block text-[11px] uppercase tracking-[0.16em] text-brand-plum/60 mb-2">
            Internal note (not shown to customers)
          </label>
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            rows={3}
            className="boutique-input border border-brand-burgundy/15 resize-none"
            placeholder="Optional note for your team"
          />
        </div>

        <button type="submit" disabled={saving} className="boutique-btn-primary disabled:opacity-50">
          {saving ? 'Saving…' : 'Save payment details'}
        </button>
      </form>
    </div>
  );
}
