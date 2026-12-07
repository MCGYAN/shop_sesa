'use client';

import { SITE_NAME, SITE_TAGLINE, LOGO_PATH, CONTACT_EMAIL, CONTACT_PHONE, BUSINESS_ADDRESS, SOCIAL_INSTAGRAM, SOCIAL_TIKTOK, CATALOG_PDF_PREFIX, OG_IMAGE_PATH, HERO_IMAGE_PATH, DEFAULT_PRODUCT_BRAND } from '@/lib/site-brand';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminDashboard() {
  const [dateRange, setDateRange] = useState('7days'); // logic not implemented for this demo, just UI
  const [loading, setLoading] = useState(true);

  // Real Stats
  const [stats, setStats] = useState([
    {
      title: 'Total Revenue',
      value: 'GH₵ 0.00',
      change: '0%', // Placeholder trend
      trend: 'up',
      icon: 'ri-money-dollar-circle-line',
      color: 'blue'
    },
    {
      title: 'Orders',
      value: '0',
      change: '0%',
      trend: 'up',
      icon: 'ri-shopping-bag-line',
      color: 'blue'
    },
    {
      title: 'Customers', // This is total active users for us currently
      value: '0',
      change: '0%',
      trend: 'up',
      icon: 'ri-group-line',
      color: 'purple'
    },
    {
      title: 'Avg Order Value',
      value: 'GH₵ 0.00',
      change: '0%',
      trend: 'up',
      icon: 'ri-line-chart-line',
      color: 'amber'
    }
  ]);

  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        // 1. Fetch ALL Orders for count & customers
        const { data: allOrdersData, error: ordersError } = await supabase
          .from('orders')
          .select('total, status, payment_status, created_at, email');

        if (ordersError) throw ordersError;

        // Only count PAID orders for revenue & avg order value
        const paidOrders = allOrdersData?.filter(o => o.payment_status === 'paid') || [];
        const totalRevenue = paidOrders.reduce((sum, order) => sum + (order.total || 0), 0);
        const totalOrders = allOrdersData?.length || 0;
        const paidOrderCount = paidOrders.length;
        const avgOrderValue = paidOrderCount > 0 ? totalRevenue / paidOrderCount : 0;

        // 2. Fetch Customers Count (approximation using orders unique emails if we don't have user metrics access)
        // Since we can't query auth.users directly from client, we'll estimate active customers via orders or just keep it 0 if we can't.
        // Actually, best to just show "Orders" or "Recent Signups" if we had a public profiles table.
        // We'll use unique emails from orders as a proxy for "Customers"
        const uniqueCustomers = new Set(allOrdersData?.map(o => o.email)).size;


        // Process Chart Data (Last 7 Days) - only count PAID orders as revenue
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return d.toISOString().split('T')[0];
        });

        const chartMap = last7Days.reduce((acc: any, date) => {
          acc[date] = 0;
          return acc;
        }, {});

        paidOrders.forEach(order => {
          const date = new Date(order.created_at).toISOString().split('T')[0];
          if (chartMap[date] !== undefined) {
            chartMap[date] += (order.total || 0);
          }
        });

        const processedChartData = Object.keys(chartMap).map(date => ({
          date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          revenue: chartMap[date]
        }));
        setChartData(processedChartData);

        setStats([
          {
            title: 'Total Revenue',
            value: `GH₵ ${totalRevenue.toFixed(2)}`,
            change: '+0%', // Dynamic change requires date filtering logic which is complex
            trend: 'up',
            icon: 'ri-money-dollar-circle-line',
            color: 'blue'
          },
          {
            title: 'Orders',
            value: totalOrders.toString(),
            change: '+0%',
            trend: 'up',
            icon: 'ri-shopping-bag-line',
            color: 'blue'
          },
          {
            title: 'Customers (Active)',
            value: uniqueCustomers.toString(), // Proxy
            change: '+0%',
            trend: 'up',
            icon: 'ri-group-line',
            color: 'purple'
          },
          {
            title: 'Avg Order Value',
            value: `GH₵ ${avgOrderValue.toFixed(2)}`,
            change: '+0%',
            trend: 'up',
            icon: 'ri-line-chart-line',
            color: 'amber'
          }
        ]);

        // 3. Fetch Recent Orders (only paid orders)
        const { data: recentOrdersData } = await supabase
          .from('orders')
          .select('id, order_number, user_id, email, created_at, total, status, shipping_address')
          .eq('payment_status', 'paid')
          .order('created_at', { ascending: false })
          .limit(5);

        if (recentOrdersData) {
          const formattedRecent = recentOrdersData.map((o: any) => {
            const addr = o.shipping_address || {};
            const customerName = (addr.firstName && addr.lastName)
              ? `${addr.firstName.trim()} ${addr.lastName.trim()}`
              : addr.full_name || addr.firstName || o.email.split('@')[0];
            return {
              id: o.id,
              displayId: o.order_number,
              customer: customerName,
              email: o.email,
              date: new Date(o.created_at).toLocaleDateString(),
              total: o.total,
              status: o.status,
              items: 1
            };
          });
          setRecentOrders(formattedRecent);
        }

        // 4. Fetch Low Stock Products
        const { data: lowStockData } = await supabase
          .from('products')
          .select('name, quantity')
          .lt('quantity', 10)
          .limit(5);

        if (lowStockData) {
          setLowStockProducts(lowStockData.map((p: any) => ({
            name: p.name,
            stock: p.quantity,
            status: p.quantity === 0 ? 'critical' : 'low'
          })));
        }

        // 5. Fetch Top Products (Approximation: High Price or just Random for now, 
        // real top selling requires aggregation on order_items which is complex for client-side)
        // real top selling requires aggregation on order_items which is complex for client-side)
        const { data: productData } = await supabase.from('products').select('*, product_images(url)').limit(4);
        if (productData) {
          setTopProducts(productData.map((p: any) => ({
            id: p.slug, // Use slug for link
            name: p.name,
            image: p.product_images?.[0]?.url || LOGO_PATH,
            sales: 0, // Mocked for now
            revenue: 0, // Mocked for now
            stock: p.quantity
          })));
        }

      } catch (error) {
        console.error('Error loading dashboard:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  const statusColors: any = {
    pending: 'bg-brand-gold/15 text-brand-burgundy',
    processing: 'bg-brand-burgundy/10 text-brand-burgundy',
    shipped: 'bg-brand-mocha/10 text-brand-mocha',
    delivered: 'bg-brand-burgundy/15 text-brand-burgundy',
    cancelled: 'bg-brand-burgundy/5 text-brand-burgundy/60',
  };

  const quickActions = [
    {
      title: 'Feature Modules',
      description: 'Manage 40+ store features',
      icon: 'ri-puzzle-line',
      color: 'purple',
      link: '/admin/modules',
      badge: '40 Features'
    },
    {
      title: 'Inventory Management',
      description: 'Track stock & manage reorders',
      icon: 'ri-stack-line',
      color: 'amber',
      link: '/admin/inventory'
    },
    // ... reduced list for brevity or keep all if desired
  ];

  if (loading) {
    return (
      <div className="py-16 text-center text-[11px] uppercase tracking-[0.28em] text-brand-burgundy/40">
        Loading
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-10">
        <p className="text-[10px] uppercase tracking-[0.3em] text-brand-gold font-medium mb-2">Overview</p>
        <h1 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light">Dashboard</h1>
        <div className="sesa-burgundy-rule mt-4 ml-0" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-brand-ivory border border-brand-burgundy/10 p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 flex items-center justify-center bg-brand-burgundy/5 text-brand-burgundy">
                <i className={`${stat.icon} text-xl`} />
              </div>
              <span className="text-[11px] text-brand-gold font-medium tracking-wide">{stat.change}</span>
            </div>
            <h3 className="font-serif text-2xl text-brand-burgundy mb-1">{stat.value}</h3>
            <p className="text-[10px] uppercase tracking-[0.18em] text-brand-mocha/55">{stat.title}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-brand-ivory border border-brand-burgundy/10 p-5 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl text-brand-burgundy italic font-light">Revenue</h2>
            <select
              className="bg-transparent border-b border-brand-burgundy/20 text-brand-burgundy text-[11px] uppercase tracking-[0.14em] py-1 focus:outline-none"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="7days">Last 7 days</option>
              <option value="30days">Last 30 days</option>
            </select>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#742B45" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#742B45" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#DADBE6" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#827A88' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#827A88' }} tickFormatter={(value) => `GH₵${value}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#F2F2F7', border: '1px solid rgba(116, 43, 69,0.12)', borderRadius: 0 }}
                  formatter={(value) => [`GH₵${(value as number)?.toFixed(2) ?? '0.00'}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#742B45" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-brand-ivory border border-brand-burgundy/10 p-5 md:p-6">
          <h2 className="font-serif text-xl text-brand-burgundy italic font-light mb-4">Quick actions</h2>
          <div className="space-y-2">
            {[
              { href: '/admin/products/new', icon: 'ri-add-line', label: 'Add product' },
              { href: '/admin/pos', icon: 'ri-computer-line', label: 'Open POS' },
              { href: '/admin/orders', icon: 'ri-file-list-line', label: 'Manage orders' },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center justify-between px-3 py-3.5 border border-brand-burgundy/10 text-brand-burgundy hover:bg-brand-burgundy hover:text-brand-cream transition-colors group"
              >
                <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] font-medium">
                  <i className={`${action.icon} text-lg`} />
                  {action.label}
                </div>
                <i className="ri-arrow-right-line opacity-50 group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-brand-ivory border border-brand-burgundy/10 p-5 md:p-6 overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-xl text-brand-burgundy italic font-light">Recent orders</h2>
            <Link href="/admin/orders" className="text-[11px] uppercase tracking-[0.18em] text-brand-burgundy/60 hover:text-brand-burgundy">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            {recentOrders.length === 0 ? (
              <p className="text-brand-mocha/50 text-sm font-light text-center py-8">No recent orders.</p>
            ) : (
              <table className="w-full">
                <thead className="border-b border-brand-burgundy/10">
                  <tr>
                    {['Order', 'Customer', 'Date', 'Total', 'Status'].map((h) => (
                      <th key={h} className="text-left py-3 px-3 text-[10px] uppercase tracking-[0.18em] text-brand-burgundy/50 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-brand-burgundy/5">
                      <td className="py-3.5 px-3">
                        <Link href={`/admin/orders/${order.id}`} className="text-brand-burgundy text-sm font-medium hover:underline">
                          {order.displayId}
                        </Link>
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="text-sm text-brand-burgundy">{order.customer}</p>
                        <p className="text-[11px] text-brand-mocha/50">{order.email}</p>
                      </td>
                      <td className="py-3.5 px-3 text-sm text-brand-mocha/70 whitespace-nowrap">{order.date}</td>
                      <td className="py-3.5 px-3 text-sm text-brand-burgundy font-medium whitespace-nowrap">
                        GH₵ {order.total.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-medium ${statusColors[order.status] || 'bg-brand-latte text-brand-mocha'}`}>
                          {order.status === 'shipped' ? 'Packaged' : order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="bg-brand-ivory border border-brand-burgundy/10 p-5 md:p-6">
          <h2 className="font-serif text-xl text-brand-burgundy italic font-light mb-4">Low stock</h2>
          {lowStockProducts.length === 0 ? (
            <p className="text-brand-mocha/50 text-sm font-light">Inventory looks good.</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((product, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-brand-burgundy/5">
                  <div className="flex-1 min-w-0 pr-3">
                    <p className="text-sm text-brand-burgundy truncate">{product.name}</p>
                    <p className="text-[11px] text-brand-mocha/50 mt-0.5">Stock: {product.stock}</p>
                  </div>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-brand-burgundy/70">
                    {product.status === 'critical' ? 'Critical' : 'Low'}
                  </span>
                </div>
              ))}
            </div>
          )}
          <Link href="/admin/products?filter=low-stock" className="inline-block mt-5 text-[11px] uppercase tracking-[0.18em] text-brand-burgundy/60 hover:text-brand-burgundy">
            View products
          </Link>
        </div>
      </div>

      <div className="bg-brand-ivory border border-brand-burgundy/10 p-5 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-xl text-brand-burgundy italic font-light">Products</h2>
          <Link href="/admin/products" className="text-[11px] uppercase tracking-[0.18em] text-brand-burgundy/60 hover:text-brand-burgundy">
            View all
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {topProducts.map((product) => (
            <div key={product.id} className="border border-brand-burgundy/10 p-3">
              <div className="aspect-[3/4] bg-brand-latte overflow-hidden mb-3">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
              </div>
              <h3 className="font-serif text-brand-burgundy text-sm mb-2 line-clamp-2">{product.name}</h3>
              <div className="pt-2 border-t border-brand-burgundy/10 flex items-center justify-between">
                <span className="text-[11px] text-brand-mocha/55">Stock: {product.stock}</span>
                <Link href={`/admin/products/${product.id}`} className="text-[11px] uppercase tracking-[0.14em] text-brand-burgundy hover:underline">
                  Edit
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
