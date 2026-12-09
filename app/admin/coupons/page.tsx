'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Tab = 'codes' | 'deals';

type CouponForm = {
  id?: string;
  code: string;
  description: string;
  type: 'percentage' | 'fixed_amount';
  value: string;
  minimum_purchase: string;
  maximum_discount: string;
  usage_limit: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
};

type DealForm = {
  id?: string;
  name: string;
  product_id: string;
  buy_quantity: string;
  discount_percent: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
};

const emptyCoupon = (): CouponForm => ({
  code: '',
  description: '',
  type: 'percentage',
  value: '10',
  minimum_purchase: '',
  maximum_discount: '',
  usage_limit: '',
  start_date: '',
  end_date: '',
  is_active: true,
});

const emptyDeal = (): DealForm => ({
  name: '',
  product_id: '',
  buy_quantity: '3',
  discount_percent: '50',
  start_date: '',
  end_date: '',
  is_active: true,
});

function isActiveWindow(row: { is_active?: boolean; start_date?: string | null; end_date?: string | null }) {
  if (!row.is_active) return false;
  const now = Date.now();
  if (row.start_date && new Date(row.start_date).getTime() > now) return false;
  if (row.end_date && new Date(row.end_date).getTime() < now) return false;
  return true;
}

export default function AdminCouponsPage() {
  const [tab, setTab] = useState<Tab>('codes');
  const [coupons, setCoupons] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [products, setProducts] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [couponModal, setCouponModal] = useState(false);
  const [dealModal, setDealModal] = useState(false);
  const [couponForm, setCouponForm] = useState<CouponForm>(emptyCoupon());
  const [dealForm, setDealForm] = useState<DealForm>(emptyDeal());

  const loadAll = async () => {
    try {
      setLoading(true);
      setError(null);
      const [couponsRes, dealsRes, productsRes] = await Promise.all([
        supabase.from('coupons').select('*').order('created_at', { ascending: false }),
        supabase
          .from('product_deals')
          .select('*, products(name)')
          .order('created_at', { ascending: false }),
        supabase.from('products').select('id, name').order('name'),
      ]);

      if (couponsRes.error) throw couponsRes.error;
      if (dealsRes.error) throw dealsRes.error;
      if (productsRes.error) throw productsRes.error;

      setCoupons(couponsRes.data || []);
      setDeals(dealsRes.data || []);
      setProducts(productsRes.data || []);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Could not load promotions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const activeCoupons = useMemo(() => coupons.filter((c) => isActiveWindow(c)), [coupons]);
  const activeDeals = useMemo(() => deals.filter((d) => isActiveWindow(d)), [deals]);

  const openCreateCoupon = () => {
    setCouponForm(emptyCoupon());
    setCouponModal(true);
  };

  const openEditCoupon = (c: any) => {
    setCouponForm({
      id: c.id,
      code: c.code || '',
      description: c.description || '',
      type: c.type === 'fixed_amount' ? 'fixed_amount' : 'percentage',
      value: String(c.value ?? ''),
      minimum_purchase: c.minimum_purchase != null ? String(c.minimum_purchase) : '',
      maximum_discount: c.maximum_discount != null ? String(c.maximum_discount) : '',
      usage_limit: c.usage_limit != null ? String(c.usage_limit) : '',
      start_date: c.start_date ? String(c.start_date).slice(0, 10) : '',
      end_date: c.end_date ? String(c.end_date).slice(0, 10) : '',
      is_active: Boolean(c.is_active),
    });
    setCouponModal(true);
  };

  const openCreateDeal = () => {
    setDealForm(emptyDeal());
    setDealModal(true);
  };

  const openEditDeal = (d: any) => {
    setDealForm({
      id: d.id,
      name: d.name || '',
      product_id: d.product_id || '',
      buy_quantity: String(d.buy_quantity ?? 3),
      discount_percent: String(d.discount_percent ?? 50),
      start_date: d.start_date ? String(d.start_date).slice(0, 10) : '',
      end_date: d.end_date ? String(d.end_date).slice(0, 10) : '',
      is_active: Boolean(d.is_active),
    });
    setDealModal(true);
  };

  const saveCoupon = async () => {
    const code = couponForm.code.trim().toUpperCase();
    const value = Number(couponForm.value);
    if (!code) return setError('Enter a coupon code');
    if (!value || value <= 0) return setError('Enter a valid discount value');
    if (couponForm.type === 'percentage' && value > 100) return setError('Percentage cannot be over 100');

    setSaving(true);
    setError(null);
    try {
      const payload = {
        code,
        description: couponForm.description.trim() || null,
        type: couponForm.type,
        value,
        minimum_purchase: couponForm.minimum_purchase ? Number(couponForm.minimum_purchase) : 0,
        maximum_discount: couponForm.maximum_discount ? Number(couponForm.maximum_discount) : null,
        usage_limit: couponForm.usage_limit ? Number(couponForm.usage_limit) : null,
        start_date: couponForm.start_date ? new Date(couponForm.start_date).toISOString() : null,
        end_date: couponForm.end_date ? new Date(`${couponForm.end_date}T23:59:59`).toISOString() : null,
        is_active: couponForm.is_active,
      };

      if (couponForm.id) {
        const { error: updateError } = await supabase.from('coupons').update(payload).eq('id', couponForm.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from('coupons').insert([payload]);
        if (insertError) throw insertError;
      }

      setCouponModal(false);
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Could not save coupon');
    } finally {
      setSaving(false);
    }
  };

  const saveDeal = async () => {
    const buyQty = Number(dealForm.buy_quantity);
    const percent = Number(dealForm.discount_percent);
    if (!dealForm.product_id) return setError('Pick a product for this deal');
    if (!buyQty || buyQty < 2) return setError('Buy quantity must be at least 2');
    if (!percent || percent <= 0 || percent > 100) return setError('Discount % must be between 1 and 100');

    const productName = products.find((p) => p.id === dealForm.product_id)?.name || 'product';
    const autoName =
      dealForm.name.trim() ||
      `Buy ${buyQty}+ ${productName} → ${percent}% off`;

    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: autoName,
        product_id: dealForm.product_id,
        buy_quantity: buyQty,
        discount_percent: percent,
        start_date: dealForm.start_date ? new Date(dealForm.start_date).toISOString() : null,
        end_date: dealForm.end_date ? new Date(`${dealForm.end_date}T23:59:59`).toISOString() : null,
        is_active: dealForm.is_active,
      };

      if (dealForm.id) {
        const { error: updateError } = await supabase.from('product_deals').update(payload).eq('id', dealForm.id);
        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase.from('product_deals').insert([payload]);
        if (insertError) throw insertError;
      }

      setDealModal(false);
      await loadAll();
    } catch (err: any) {
      setError(err?.message || 'Could not save deal');
    } finally {
      setSaving(false);
    }
  };

  const deleteCoupon = async (id: string, code: string) => {
    if (!window.confirm(`Delete coupon ${code}?`)) return;
    const { error: delError } = await supabase.from('coupons').delete().eq('id', id);
    if (delError) setError(delError.message);
    else await loadAll();
  };

  const deleteDeal = async (id: string, name: string) => {
    if (!window.confirm(`Delete deal “${name}”?`)) return;
    const { error: delError } = await supabase.from('product_deals').delete().eq('id', id);
    if (delError) setError(delError.message);
    else await loadAll();
  };

  const toggleCouponActive = async (c: any) => {
    const { error: updError } = await supabase
      .from('coupons')
      .update({ is_active: !c.is_active })
      .eq('id', c.id);
    if (updError) setError(updError.message);
    else await loadAll();
  };

  const toggleDealActive = async (d: any) => {
    const { error: updError } = await supabase
      .from('product_deals')
      .update({ is_active: !d.is_active })
      .eq('id', d.id);
    if (updError) setError(updError.message);
    else await loadAll();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light">Promotions</h1>
          <p className="text-brand-burgundy/60 mt-1">
            Discount codes customers type in, or buy-more offers that apply automatically.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (tab === 'codes' ? openCreateCoupon() : openCreateDeal())}
          className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream px-6 py-3 font-medium tracking-wide transition-colors whitespace-nowrap"
        >
          <i className="ri-add-line mr-2"></i>
          {tab === 'codes' ? 'Create discount code' : 'Create buy-more deal'}
        </button>
      </div>

      {error && (
        <div className="bg-brand-burgundy/5 border border-brand-burgundy/20 rounded-lg p-3 flex justify-between gap-3">
          <p className="text-sm text-brand-burgundy/70">{error}</p>
          <button type="button" onClick={() => setError(null)} className="text-brand-burgundy/45">
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Discount codes</p>
          <p className="text-2xl font-bold text-brand-burgundy">{coupons.length}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Active codes</p>
          <p className="text-2xl font-bold text-brand-burgundy">{activeCoupons.length}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Buy-more deals</p>
          <p className="text-2xl font-bold text-brand-burgundy">{deals.length}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Active deals</p>
          <p className="text-2xl font-bold text-brand-burgundy">{activeDeals.length}</p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-brand-burgundy/10">
        <button
          type="button"
          onClick={() => setTab('codes')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            tab === 'codes'
              ? 'border-brand-burgundy text-brand-burgundy'
              : 'border-transparent text-brand-burgundy/45 hover:text-brand-burgundy'
          }`}
        >
          Discount codes
        </button>
        <button
          type="button"
          onClick={() => setTab('deals')}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
            tab === 'deals'
              ? 'border-brand-burgundy text-brand-burgundy'
              : 'border-transparent text-brand-burgundy/45 hover:text-brand-burgundy'
          }`}
        >
          Buy-more deals
        </button>
      </div>

      <div className="bg-brand-ivory border border-brand-burgundy/10">
        {loading ? (
          <p className="p-10 text-center text-brand-burgundy/45">Loading promotions…</p>
        ) : tab === 'codes' ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-brand-cream border-b border-brand-burgundy/10">
                <tr>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Code</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Discount</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Min spend</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Uses</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Status</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-brand-burgundy/45">
                      No discount codes yet. Create one for Instagram or special customers.
                    </td>
                  </tr>
                ) : (
                  coupons.map((c) => (
                    <tr key={c.id} className="border-b border-brand-burgundy/10">
                      <td className="py-4 px-4">
                        <span className="font-mono font-bold text-brand-burgundy bg-brand-burgundy/5 px-3 py-1 rounded">
                          {c.code}
                        </span>
                        {c.description && (
                          <p className="text-xs text-brand-burgundy/45 mt-1">{c.description}</p>
                        )}
                      </td>
                      <td className="py-4 px-4 text-brand-burgundy/80">
                        {c.type === 'percentage'
                          ? `${c.value}%`
                          : c.type === 'fixed_amount'
                            ? `GH₵ ${Number(c.value).toFixed(2)}`
                            : 'Free shipping'}
                      </td>
                      <td className="py-4 px-4 text-brand-burgundy/80">
                        {Number(c.minimum_purchase) > 0
                          ? `GH₵ ${Number(c.minimum_purchase).toFixed(2)}`
                          : 'None'}
                      </td>
                      <td className="py-4 px-4 text-brand-burgundy/80">
                        {c.usage_count || 0}
                        {c.usage_limit != null ? ` / ${c.usage_limit}` : ' / ∞'}
                      </td>
                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => toggleCouponActive(c)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            isActiveWindow(c)
                              ? 'bg-brand-burgundy/10 text-brand-burgundy'
                              : 'bg-brand-burgundy/5 text-brand-burgundy/60'
                          }`}
                        >
                          {isActiveWindow(c) ? 'Active' : c.is_active ? 'Inactive window' : 'Off'}
                        </button>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditCoupon(c)}
                            className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:bg-brand-burgundy/5 rounded-lg"
                            title="Edit"
                          >
                            <i className="ri-edit-line text-lg"></i>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCoupon(c.id, c.code)}
                            className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:bg-brand-burgundy/5 rounded-lg"
                            title="Delete"
                          >
                            <i className="ri-delete-bin-line text-lg"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-brand-cream border-b border-brand-burgundy/10">
                <tr>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Deal</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Product</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Rule</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Status</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Actions</th>
                </tr>
              </thead>
              <tbody>
                {deals.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-brand-burgundy/45">
                      No buy-more deals yet. Example: buy 3 of a dress → 50% off that dress.
                    </td>
                  </tr>
                ) : (
                  deals.map((d) => (
                    <tr key={d.id} className="border-b border-brand-burgundy/10">
                      <td className="py-4 px-4 font-medium text-brand-burgundy">{d.name}</td>
                      <td className="py-4 px-4 text-brand-burgundy/80">{d.products?.name || '—'}</td>
                      <td className="py-4 px-4 text-brand-burgundy/80">
                        Buy {d.buy_quantity}+ → {d.discount_percent}% off
                      </td>
                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => toggleDealActive(d)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            isActiveWindow(d)
                              ? 'bg-brand-burgundy/10 text-brand-burgundy'
                              : 'bg-brand-burgundy/5 text-brand-burgundy/60'
                          }`}
                        >
                          {isActiveWindow(d) ? 'Active' : d.is_active ? 'Inactive window' : 'Off'}
                        </button>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditDeal(d)}
                            className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:bg-brand-burgundy/5 rounded-lg"
                          >
                            <i className="ri-edit-line text-lg"></i>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteDeal(d.id, d.name)}
                            className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:bg-brand-burgundy/5 rounded-lg"
                          >
                            <i className="ri-delete-bin-line text-lg"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {couponModal && (
        <div className="fixed inset-0 bg-brand-burgundy/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-brand-ivory rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-brand-burgundy/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-brand-burgundy">
                {couponForm.id ? 'Edit discount code' : 'Create discount code'}
              </h2>
              <button type="button" onClick={() => setCouponModal(false)} className="text-brand-burgundy/45">
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-1">Code *</label>
                <input
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl uppercase tracking-wide"
                  placeholder="SESA10"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-1">Short note (optional)</label>
                <input
                  value={couponForm.description}
                  onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                  className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  placeholder="Launch week for IG followers"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-1">Type *</label>
                  <select
                    value={couponForm.type}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        type: e.target.value as CouponForm['type'],
                      })
                    }
                    className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  >
                    <option value="percentage">Percent off (%)</option>
                    <option value="fixed_amount">Fixed amount (GH₵)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-1">Value *</label>
                  <input
                    type="number"
                    min="0"
                    value={couponForm.value}
                    onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                    className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-1">Min spend (GH₵)</label>
                  <input
                    type="number"
                    min="0"
                    value={couponForm.minimum_purchase}
                    onChange={(e) => setCouponForm({ ...couponForm, minimum_purchase: e.target.value })}
                    className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                    placeholder="Optional"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-1">Max discount (GH₵)</label>
                  <input
                    type="number"
                    min="0"
                    value={couponForm.maximum_discount}
                    onChange={(e) => setCouponForm({ ...couponForm, maximum_discount: e.target.value })}
                    className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                    placeholder="For % codes"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-1">Usage limit</label>
                <input
                  type="number"
                  min="1"
                  value={couponForm.usage_limit}
                  onChange={(e) => setCouponForm({ ...couponForm, usage_limit: e.target.value })}
                  className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  placeholder="Leave blank for unlimited"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-1">Starts</label>
                  <input
                    type="date"
                    value={couponForm.start_date}
                    onChange={(e) => setCouponForm({ ...couponForm, start_date: e.target.value })}
                    className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-1">Ends</label>
                  <input
                    type="date"
                    value={couponForm.end_date}
                    onChange={(e) => setCouponForm({ ...couponForm, end_date: e.target.value })}
                    className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  />
                </div>
              </div>
              <label className="flex items-center gap-3 text-sm text-brand-burgundy">
                <input
                  type="checkbox"
                  checked={couponForm.is_active}
                  onChange={(e) => setCouponForm({ ...couponForm, is_active: e.target.checked })}
                  className="w-4 h-4"
                />
                Active (customers can use it)
              </label>
            </div>
            <div className="p-6 border-t border-brand-burgundy/10 flex gap-3">
              <button
                type="button"
                onClick={() => setCouponModal(false)}
                className="flex-1 py-3 border border-brand-burgundy/20 rounded-xl font-semibold text-brand-burgundy"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveCoupon}
                disabled={saving}
                className="flex-1 py-3 bg-brand-burgundy text-brand-cream rounded-xl font-semibold disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save code'}
              </button>
            </div>
          </div>
        </div>
      )}

      {dealModal && (
        <div className="fixed inset-0 bg-brand-burgundy/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-brand-ivory rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-brand-burgundy/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-brand-burgundy">
                {dealForm.id ? 'Edit buy-more deal' : 'Create buy-more deal'}
              </h2>
              <button type="button" onClick={() => setDealModal(false)} className="text-brand-burgundy/45">
                <i className="ri-close-line text-xl"></i>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-brand-burgundy/60">
                No code needed. When the cart has enough of this product, the discount applies by itself.
              </p>
              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-1">Product *</label>
                <select
                  value={dealForm.product_id}
                  onChange={(e) => setDealForm({ ...dealForm, product_id: e.target.value })}
                  className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                >
                  <option value="">Select a product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-1">Buy this many *</label>
                  <input
                    type="number"
                    min="2"
                    value={dealForm.buy_quantity}
                    onChange={(e) => setDealForm({ ...dealForm, buy_quantity: e.target.value })}
                    className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-1">Get % off *</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={dealForm.discount_percent}
                    onChange={(e) => setDealForm({ ...dealForm, discount_percent: e.target.value })}
                    className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-1">Name (optional)</label>
                <input
                  value={dealForm.name}
                  onChange={(e) => setDealForm({ ...dealForm, name: e.target.value })}
                  className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  placeholder="Auto-filled if left blank"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-1">Starts</label>
                  <input
                    type="date"
                    value={dealForm.start_date}
                    onChange={(e) => setDealForm({ ...dealForm, start_date: e.target.value })}
                    className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-1">Ends</label>
                  <input
                    type="date"
                    value={dealForm.end_date}
                    onChange={(e) => setDealForm({ ...dealForm, end_date: e.target.value })}
                    className="w-full px-4 py-3 border border-brand-burgundy/15 rounded-xl"
                  />
                </div>
              </div>
              <label className="flex items-center gap-3 text-sm text-brand-burgundy">
                <input
                  type="checkbox"
                  checked={dealForm.is_active}
                  onChange={(e) => setDealForm({ ...dealForm, is_active: e.target.checked })}
                  className="w-4 h-4"
                />
                Active
              </label>
            </div>
            <div className="p-6 border-t border-brand-burgundy/10 flex gap-3">
              <button
                type="button"
                onClick={() => setDealModal(false)}
                className="flex-1 py-3 border border-brand-burgundy/20 rounded-xl font-semibold text-brand-burgundy"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveDeal}
                disabled={saving}
                className="flex-1 py-3 bg-brand-burgundy text-brand-cream rounded-xl font-semibold disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save deal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
