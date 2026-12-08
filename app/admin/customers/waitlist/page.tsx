'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

type WaitlistRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  created_at: string;
  product_id: string;
  products?: { id: string; name: string; slug: string } | null;
};

export default function AdminWaitlistPage() {
  const [rows, setRows] = useState<WaitlistRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data, error } = await supabase
        .from('waitlist_signups')
        .select('id, name, email, phone, status, created_at, product_id, products(id, name, slug)')
        .order('created_at', { ascending: false })
        .limit(500);

      if (!error && data) {
        setRows(data as unknown as WaitlistRow[]);
      }
      setLoading(false);
    }
    load();
  }, []);

  const grouped = useMemo(() => {
    const map = new Map<string, { productName: string; productId: string; items: WaitlistRow[] }>();
    for (const row of rows) {
      if (filter !== 'all' && row.status !== filter) continue;
      const key = row.product_id;
      const existing = map.get(key);
      if (existing) existing.items.push(row);
      else {
        map.set(key, {
          productId: row.product_id,
          productName: row.products?.name || 'Product',
          items: [row],
        });
      }
    }
    return Array.from(map.values());
  }, [rows, filter]);

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <p className="text-[10px] uppercase tracking-[0.28em] text-brand-gold mb-2">Customers</p>
        <h1 className="font-serif text-3xl md:text-4xl italic text-brand-burgundy font-light">
          Waitlist
        </h1>
        <p className="text-brand-plum/55 mt-2 font-light text-sm">
          People who asked to be notified when a piece is ready. Not orders.
        </p>
        <Link
          href="/admin/customers"
          className="inline-block mt-4 text-[11px] uppercase tracking-[0.16em] text-brand-burgundy hover:opacity-70"
        >
          ← Back to customers
        </Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        {[
          { id: 'all', label: 'All' },
          { id: 'waiting', label: 'Waiting' },
          { id: 'notified', label: 'Notified' },
          { id: 'converted', label: 'Converted' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 text-[11px] uppercase tracking-[0.16em] border transition-colors ${
              filter === f.id
                ? 'bg-brand-burgundy text-brand-cream border-brand-burgundy'
                : 'border-brand-burgundy/20 text-brand-plum/60 hover:border-brand-burgundy/40'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center text-brand-plum/50">
          <i className="ri-loader-4-line animate-spin text-3xl" />
        </div>
      ) : grouped.length === 0 ? (
        <div className="py-16 text-center border border-brand-burgundy/10 bg-brand-cream/50">
          <p className="font-serif italic text-xl text-brand-burgundy mb-2">No waitlist signups yet</p>
          <p className="text-sm text-brand-plum/50">
            When customers join a product waitlist, they will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => (
            <section
              key={group.productId}
              className="border border-brand-burgundy/15 bg-white/40 overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-brand-burgundy/10 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif italic text-xl text-brand-burgundy">{group.productName}</h2>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-brand-plum/45 mt-1">
                    {group.items.length} {group.items.length === 1 ? 'person' : 'people'}
                  </p>
                </div>
              </div>
              <div className="divide-y divide-brand-burgundy/10">
                {group.items.map((row) => (
                  <div
                    key={row.id}
                    className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                  >
                    <div>
                      <p className="text-brand-plum font-medium">{row.name}</p>
                      <p className="text-brand-plum/55">{row.email}</p>
                      {row.phone && <p className="text-brand-plum/45 text-xs mt-0.5">{row.phone}</p>}
                    </div>
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] uppercase tracking-[0.14em] text-brand-burgundy">
                        {row.status}
                      </span>
                      <p className="text-xs text-brand-plum/40 mt-1">
                        {new Date(row.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
