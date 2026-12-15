'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  createEmptySizeRow,
  DEFAULT_SIZE_GUIDE,
  type SizeGuideConfig,
  type SizeGuideRow,
} from '@/lib/size-guide';

export default function AdminSizeGuidePage() {
  const [config, setConfig] = useState<SizeGuideConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const authHeaders = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Not signed in');
    return {
      Authorization: `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
    };
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const headers = await authHeaders();
        const res = await fetch('/api/admin/size-guide', { headers });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load');
        setConfig(data as SizeGuideConfig);
      } catch (err: any) {
        setMessage({ type: 'err', text: err.message || 'Could not load size guide' });
        setConfig(structuredClone(DEFAULT_SIZE_GUIDE));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [authHeaders]);

  const updateRow = (index: number, patch: Partial<SizeGuideRow>) => {
    setConfig((prev) => {
      if (!prev) return prev;
      const rows = prev.rows.map((row, i) => (i === index ? { ...row, ...patch } : row));
      return { ...prev, rows };
    });
  };

  const addRow = () => {
    setConfig((prev) => {
      if (!prev) return prev;
      return { ...prev, rows: [...prev.rows, createEmptySizeRow()] };
    });
  };

  const removeRow = (index: number) => {
    setConfig((prev) => {
      if (!prev) return prev;
      if (prev.rows.length <= 1) {
        setMessage({ type: 'err', text: 'Keep at least one size row.' });
        return prev;
      }
      return { ...prev, rows: prev.rows.filter((_, i) => i !== index) };
    });
  };

  const moveRow = (from: number, to: number) => {
    setConfig((prev) => {
      if (!prev) return prev;
      if (to < 0 || to >= prev.rows.length) return prev;
      const rows = [...prev.rows];
      const [item] = rows.splice(from, 1);
      rows.splice(to, 0, item);
      return { ...prev, rows };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    setSaving(true);
    setMessage(null);
    try {
      const headers = await authHeaders();
      const res = await fetch('/api/admin/size-guide', {
        method: 'PUT',
        headers,
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      setConfig(data.config);
      setMessage({
        type: 'ok',
        text: 'Size guide saved. Product pages will update within about a minute.',
      });
    } catch (err: any) {
      setMessage({ type: 'err', text: err.message || 'Could not save' });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !config) {
    return (
      <div className="p-8 text-center text-brand-burgundy/50 text-[11px] uppercase tracking-[0.28em]">
        Loading
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto">
      <p className="text-[10px] uppercase tracking-[0.28em] text-brand-gold mb-2">Products</p>
      <h1 className="font-serif text-3xl md:text-4xl italic text-brand-burgundy font-light">
        Size guide
      </h1>
      <p className="text-brand-plum/55 mt-2 font-light text-sm mb-6 max-w-2xl">
        One shared chart for every product page. Values are shown in centimetres (bust, waist, hip).
      </p>

      <div className="border border-brand-burgundy/20 bg-brand-latte/40 px-4 py-3 text-sm text-brand-plum mb-8">
        <p className="font-medium text-brand-burgundy mb-1">Tips</p>
        <p className="font-light text-brand-plum/70">
          Use ranges like <span className="text-brand-burgundy">78–82</span>. Keep size labels short (XS, S, M…).
          Changes appear on the product “Size guide” tab after you save.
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
        <section className="border border-brand-burgundy/15 bg-white/40 p-6 space-y-4">
          <h2 className="font-serif italic text-xl text-brand-burgundy font-light">Customer note</h2>
          <textarea
            value={config.note}
            onChange={(e) => setConfig({ ...config, note: e.target.value })}
            rows={3}
            className="boutique-input border border-brand-burgundy/15 resize-none"
            placeholder="Shown above the table on product pages"
          />
        </section>

        <section className="border border-brand-burgundy/15 bg-white/40 p-6 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif italic text-xl text-brand-burgundy font-light">Chart</h2>
              <p className="text-xs text-brand-plum/45 font-light mt-1">All measurements in cm</p>
            </div>
            <button
              type="button"
              onClick={addRow}
              className="px-4 py-2 border border-brand-burgundy/20 text-[11px] uppercase tracking-[0.16em] text-brand-burgundy hover:bg-brand-latte/50"
            >
              + Add size
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left min-w-[640px]">
              <thead className="bg-brand-cream text-[10px] uppercase tracking-[0.18em] text-brand-mocha">
                <tr>
                  <th className="px-3 py-3 font-medium w-12" />
                  <th className="px-3 py-3 font-medium">Size</th>
                  <th className="px-3 py-3 font-medium">Bust</th>
                  <th className="px-3 py-3 font-medium">Waist</th>
                  <th className="px-3 py-3 font-medium">Hip</th>
                  <th className="px-3 py-3 font-medium w-28" />
                </tr>
              </thead>
              <tbody>
                {config.rows.map((row, index) => (
                  <tr key={`row-${index}`} className="border-t border-brand-burgundy/10">
                    <td className="px-2 py-2 align-middle">
                      <div className="flex flex-col gap-1">
                        <button
                          type="button"
                          onClick={() => moveRow(index, index - 1)}
                          disabled={index === 0}
                          className="h-7 w-7 border border-brand-burgundy/15 text-brand-burgundy disabled:opacity-30"
                          aria-label="Move up"
                        >
                          <i className="ri-arrow-up-line text-sm" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveRow(index, index + 1)}
                          disabled={index === config.rows.length - 1}
                          className="h-7 w-7 border border-brand-burgundy/15 text-brand-burgundy disabled:opacity-30"
                          aria-label="Move down"
                        >
                          <i className="ri-arrow-down-line text-sm" />
                        </button>
                      </div>
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.size}
                        onChange={(e) => updateRow(index, { size: e.target.value })}
                        className="boutique-input border border-brand-burgundy/15 w-full"
                        placeholder="M"
                        required
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.bust}
                        onChange={(e) => updateRow(index, { bust: e.target.value })}
                        className="boutique-input border border-brand-burgundy/15 w-full"
                        placeholder="86–90"
                        required
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.waist}
                        onChange={(e) => updateRow(index, { waist: e.target.value })}
                        className="boutique-input border border-brand-burgundy/15 w-full"
                        placeholder="68–72"
                        required
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.hip}
                        onChange={(e) => updateRow(index, { hip: e.target.value })}
                        className="boutique-input border border-brand-burgundy/15 w-full"
                        placeholder="92–96"
                        required
                      />
                    </td>
                    <td className="px-2 py-2 align-middle">
                      <button
                        type="button"
                        onClick={() => removeRow(index)}
                        className="text-[11px] uppercase tracking-[0.14em] text-brand-plum/55 hover:text-brand-burgundy"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={saving} className="boutique-btn-primary disabled:opacity-50">
            {saving ? 'Saving…' : 'Save size guide'}
          </button>
          <p className="text-xs text-brand-plum/45 font-light">
            Live preview matches the product page table after save.
          </p>
        </div>
      </form>

      <section className="mt-10 border border-brand-burgundy/15 bg-white/40 p-6">
        <p className="text-[10px] uppercase tracking-[0.22em] text-brand-gold mb-2">Preview</p>
        <h2 className="font-serif italic text-xl text-brand-burgundy font-light mb-3">Size guide</h2>
        <p className="text-brand-mocha/70 text-sm font-light mb-6">{config.note}</p>
        <div className="overflow-x-auto border border-brand-burgundy/10">
          <table className="w-full text-sm text-left">
            <thead className="bg-brand-cream text-[10px] uppercase tracking-[0.18em] text-brand-mocha">
              <tr>
                <th className="px-4 py-3 font-medium">Size</th>
                <th className="px-4 py-3 font-medium">Bust</th>
                <th className="px-4 py-3 font-medium">Waist</th>
                <th className="px-4 py-3 font-medium">Hip</th>
              </tr>
            </thead>
            <tbody>
              {config.rows.map((row, i) => (
                <tr key={`preview-${row.size || i}`} className="border-t border-brand-burgundy/10 text-brand-plum">
                  <td className="px-4 py-3 font-medium">{row.size || '—'}</td>
                  <td className="px-4 py-3 font-light">{row.bust || '—'}</td>
                  <td className="px-4 py-3 font-light">{row.waist || '—'}</td>
                  <td className="px-4 py-3 font-light">{row.hip || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
