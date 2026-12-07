import { useState, useEffect, useCallback, Fragment } from 'react';
import { supabase } from '@/lib/supabase';

interface SalesStat {
    productId: string;
    productName: string;
    ordersCount: number;
    itemsSold: number;
    totalRevenue: number;
    _orderIds: Set<string>;
    variants: Map<string, { quantity: number; revenue: number }>;
}

interface VariantDisplay {
    name: string;
    quantity: number;
    revenue: number;
}

export default function ProductSalesStats({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [period, setPeriod] = useState<'24h' | '7d' | '30d' | 'all'>('7d');
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState<(Omit<SalesStat, '_orderIds' | 'variants'> & { variants: VariantDisplay[] })[]>([]);
    const [expandedProduct, setExpandedProduct] = useState<string | null>(null);

    const fetchStats = useCallback(async () => {
        setLoading(true);

        // Calculate the start date based on period
        let startDate: string | null = null;
        const now = new Date();

        if (period === '24h') {
            const d = new Date(now);
            d.setHours(d.getHours() - 24);
            startDate = d.toISOString();
        } else if (period === '7d') {
            const d = new Date(now);
            d.setDate(d.getDate() - 7);
            startDate = d.toISOString();
        } else if (period === '30d') {
            const d = new Date(now);
            d.setDate(d.getDate() - 30);
            startDate = d.toISOString();
        }
        // 'all' leaves startDate as null

        try {
            // We fetch order_items and filter by the parent order's created_at
            let query = supabase
                .from('order_items')
                .select(`
          quantity,
          product_name,
          product_id,
          variant_name,
          total_price,
          orders!inner (
            id,
            created_at,
            status,
            payment_status
          )
        `);

            // Only include paid orders (confirmed) and exclude cancelled
            query = query.eq('orders.payment_status', 'paid').neq('orders.status', 'cancelled');

            if (startDate) {
                query = query.gte('orders.created_at', startDate);
            }

            const { data, error } = await query;

            if (error) throw error;

            if (data) {
                const map = new Map<string, SalesStat>();

                data.forEach((item: any) => {
                    const pid = item.product_id || item.product_name;

                    if (!map.has(pid)) {
                        map.set(pid, {
                            productId: pid,
                            productName: item.product_name,
                            ordersCount: 0,
                            itemsSold: 0,
                            totalRevenue: 0,
                            _orderIds: new Set(),
                            variants: new Map()
                        });
                    }

                    const entry = map.get(pid)!;
                    entry.itemsSold += (item.quantity || 0);
                    entry.totalRevenue += (item.total_price || 0);

                    // Track variants
                    const variantName = item.variant_name || 'Default';
                    const existing = entry.variants.get(variantName) || { quantity: 0, revenue: 0 };
                    existing.quantity += (item.quantity || 0);
                    existing.revenue += (item.total_price || 0);
                    entry.variants.set(variantName, existing);

                    const orderId = item.orders?.id;
                    if (orderId && !entry._orderIds.has(orderId)) {
                        entry.ordersCount++;
                        entry._orderIds.add(orderId);
                    }
                });

                // Convert to array and sort by items sold
                const result = Array.from(map.values())
                    .map(({ _orderIds, variants, ...rest }) => ({
                        ...rest,
                        variants: Array.from(variants.entries())
                            .map(([name, data]) => ({ name, ...data }))
                            .sort((a, b) => b.quantity - a.quantity)
                    }))
                    .sort((a, b) => b.itemsSold - a.itemsSold);

                setStats(result);
            }
        } catch (err) {
            console.error('Error fetching product stats:', err);
        } finally {
            setLoading(false);
        }
    }, [period]);

    useEffect(() => {
        if (isOpen) fetchStats();
    }, [isOpen, period, fetchStats]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-burgundy/70 backdrop-blur-sm">
            <div className="bg-brand-ivory rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">

                {/* Header */}
                <div className="p-6 border-b border-brand-burgundy/10 flex justify-between items-center bg-brand-cream/80">
                    <div>
                        <h2 className="text-xl font-bold text-brand-burgundy">Product Sales Breakdown</h2>
                        <p className="text-sm text-brand-burgundy/45 mt-1">See which products are performing best</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-brand-burgundy/5 transition-colors cursor-pointer"
                    >
                        <i className="ri-close-line text-2xl text-brand-burgundy/45"></i>
                    </button>
                </div>

                {/* Filters */}
                <div className="px-6 py-4 bg-brand-ivory border-b border-brand-burgundy/10 flex gap-2">
                    {(['24h', '7d', '30d', 'all'] as const).map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${period === p
                                    ? 'bg-brand-burgundy text-brand-cream shadow-md shadow-brand-burgundy/10'
                                    : 'bg-brand-cream text-brand-burgundy/60 hover:bg-brand-burgundy/5 border border-transparent'
                                }`}
                        >
                            {p === 'all' ? 'All Time' : p === '24h' ? 'Last 24 Hours' : p === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-auto bg-brand-cream/50">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-brand-cream text-brand-burgundy/45 font-semibold uppercase tracking-wider sticky top-0 border-b border-brand-burgundy/10">
                            <tr>
                                <th className="p-4 pl-6">Product Name</th>
                                <th className="p-4 text-center">Orders Count</th>
                                <th className="p-4 text-center">Items Sold (Qty)</th>
                                <th className="p-4 text-right pr-6">Revenue (Est.)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-burgundy/5 bg-brand-ivory">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="p-12 text-center text-brand-burgundy/45">
                                        <i className="ri-loader-4-line text-3xl animate-spin text-brand-burgundy mb-2 block"></i>
                                        Loading sales data...
                                    </td>
                                </tr>
                            ) : stats.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="p-12 text-center text-brand-burgundy/45">
                                        <i className="ri-inbox-line text-3xl mb-2 block text-brand-burgundy/20"></i>
                                        No products sold in this period.
                                    </td>
                                </tr>
                            ) : (
                                stats.map((s) => (
                                    <Fragment key={s.productId}>
                                    {(() => {
                                        const hasVariants = s.variants.length > 1 || (s.variants.length === 1 && s.variants[0].name !== 'Default');
                                        return (
                                    <>
                                    <tr 
                                        className={`hover:bg-brand-burgundy/5/30 transition-colors ${hasVariants ? 'cursor-pointer' : ''}`}
                                        onClick={() => hasVariants && setExpandedProduct(expandedProduct === s.productId ? null : s.productId)}
                                    >
                                        <td className="p-4 pl-6 font-medium text-brand-burgundy">
                                            <div className="flex items-center space-x-2">
                                                {hasVariants ? (
                                                    <i className={`ri-arrow-${expandedProduct === s.productId ? 'down' : 'right'}-s-line text-brand-burgundy/35`}></i>
                                                ) : (
                                                    <span className="w-4"></span>
                                                )}
                                                <span>{s.productName}</span>
                                                {hasVariants && (
                                                    <span className="text-[10px] bg-brand-burgundy/10 text-brand-burgundy px-1.5 py-0.5 rounded-full font-semibold">
                                                        {s.variants.length} variants
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-burgundy/10 text-brand-burgundy">
                                                {s.ordersCount}
                                            </span>
                                        </td>
                                        <td className="p-4 text-center">
                                            <span className="font-bold text-brand-burgundy text-base">{s.itemsSold}</span>
                                        </td>
                                        <td className="p-4 text-right pr-6 text-brand-burgundy/60 font-mono">
                                            {s.totalRevenue > 0 ? s.totalRevenue.toLocaleString() : '-'}
                                        </td>
                                    </tr>
                                    {expandedProduct === s.productId && hasVariants && (
                                        s.variants.map((v) => (
                                            <tr key={`${s.productId}-${v.name}`} className="bg-brand-cream/70 border-l-2 border-brand-burgundy/15">
                                                <td className="p-3 pl-14 text-brand-burgundy/60 text-xs">
                                                    <span className="inline-flex items-center space-x-1.5">
                                                        <i className="ri-price-tag-3-line text-purple-400"></i>
                                                        <span className="font-medium">{v.name}</span>
                                                    </span>
                                                </td>
                                                <td className="p-3 text-center text-xs text-brand-burgundy/35">, </td>
                                                <td className="p-3 text-center text-xs font-semibold text-brand-burgundy/80">{v.quantity}</td>
                                                <td className="p-3 text-right pr-6 text-xs text-brand-burgundy/45 font-mono">
                                                    {v.revenue > 0 ? v.revenue.toLocaleString() : '-'}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                    </>
                                        );
                                    })()}
                                    </Fragment>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 border-t border-brand-burgundy/10 bg-brand-cream text-xs text-brand-burgundy/45 flex justify-between">
                    <span>* Only paid/confirmed orders. Click a row to see variant breakdown</span>
                    <span>Showing top {stats.length} products</span>
                </div>
            </div>
        </div>
    );
}
