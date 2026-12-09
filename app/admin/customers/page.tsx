'use client';

import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';

export default function AdminCustomersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortOption, setSortOption] = useState('Sort by Join Date');
  const [filterStatus, setFilterStatus] = useState('All Customers');
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const isUsableEmail = (email?: string | null) => {
    if (!email) return false;
    const lower = email.toLowerCase();
    if (lower.endsWith('@pos.local') || lower.endsWith('@store.local')) return false;
    if (lower === 'pos-walkin@store.local') return false;
    return true;
  };

  const handleEmailCustomer = (email: string) => {
    if (!isUsableEmail(email)) {
      setActionError('This customer has no real email on file.');
      return;
    }
    window.location.href = `mailto:${encodeURIComponent(email)}`;
  };

  const handleDeleteCustomer = async (customer: { id: string; name: string; email: string }) => {
    if (String(customer.id).startsWith('guest-')) {
      setActionError('This guest record cannot be deleted from here.');
      return;
    }
    const ok = window.confirm(
      `Remove ${customer.name || customer.email} from the customer list?\n\nTheir past orders will stay in Orders.`
    );
    if (!ok) return;

    try {
      setDeletingId(customer.id);
      setActionError(null);
      const { error } = await supabase.from('customers').delete().eq('id', customer.id);
      if (error) throw error;
      setCustomers((prev) => prev.filter((c) => c.id !== customer.id));
      setSelectedCustomers((prev) => prev.filter((id) => id !== customer.id));
    } catch (err: any) {
      console.error('Delete customer failed:', err);
      setActionError(err?.message || 'Could not delete customer.');
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchCustomers();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);

      // Fetch from new customers table (includes both guests and registered users)
      const { data: customerData, error: cError } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });

      if (cError) {
        // Fallback to old profiles-based approach if customers table doesn't exist yet
        console.warn('Customers table not available, falling back to profiles');
        await fetchCustomersFromProfiles();
        return;
      }

      if (customerData) {
        const processed = customerData.map((customer: any) => {
          // Determine status dynamically
          let status = 'New';
          const totalSpent = Number(customer.total_spent) || 0;
          const totalOrders = customer.total_orders || 0;

          if (totalSpent > 1000) status = 'VIP';
          else if (totalOrders > 0) status = 'Active';
          else if (new Date(customer.created_at).getTime() < Date.now() - 30 * 24 * 60 * 60 * 1000) status = 'Inactive';

          const displayName = customer.full_name ||
            (customer.first_name && customer.last_name ? `${customer.first_name} ${customer.last_name}` : null) ||
            customer.first_name ||
            'No Name';

          return {
            id: customer.id,
            name: displayName,
            email: customer.email,
            phone: customer.phone || 'N/A',
            avatar: getInitials(displayName !== 'No Name' ? displayName : customer.email),
            orders: totalOrders,
            totalSpent: totalSpent,
            joined: new Date(customer.created_at).toLocaleDateString(),
            lastOrder: customer.last_order_at ? timeAgo(new Date(customer.last_order_at)) : 'Never',
            status: status,
            rawJoined: new Date(customer.created_at),
            rawLastOrder: customer.last_order_at ? new Date(customer.last_order_at) : null,
            isGuest: !customer.user_id
          };
        });
        setCustomers(processed);
      }
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fallback for when customers table doesn't exist
  const fetchCustomersFromProfiles = async () => {
    try {
      const { data: profiles, error: pError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (pError) throw pError;

      const { data: orders } = await supabase
        .from('orders')
        .select('id, user_id, email, total, created_at, status, shipping_address');

      // Process registered users
      const registeredCustomers = (profiles || []).map((profile: any) => {
        const userOrders = orders?.filter(o => o.user_id === profile.id && o.status !== 'cancelled') || [];
        const totalSpent = userOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
        let lastOrderDate: Date | null = null;
        if (userOrders.length > 0) {
          const dates = userOrders.map(o => new Date(o.created_at).getTime());
          lastOrderDate = new Date(Math.max(...dates));
        }

        let status = 'New';
        if (totalSpent > 1000) status = 'VIP';
        else if (userOrders.length > 0) status = 'Active';

        return {
          id: profile.id,
          name: profile.full_name || 'No Name',
          email: profile.email,
          phone: profile.phone || 'N/A',
          avatar: getInitials(profile.full_name || profile.email),
          orders: userOrders.length,
          totalSpent,
          joined: new Date(profile.created_at).toLocaleDateString(),
          lastOrder: lastOrderDate ? timeAgo(lastOrderDate) : 'Never',
          status,
          rawJoined: new Date(profile.created_at),
          rawLastOrder: lastOrderDate,
          isGuest: false
        };
      });

      // Process guest orders (no user_id)
      const guestOrders = orders?.filter(o => !o.user_id && o.email) || [];
      const guestMap = new Map<string, any>();

      guestOrders.forEach(order => {
        const existing = guestMap.get(order.email);
        const orderTotal = Number(order.total) || 0;
        const orderDate = new Date(order.created_at);

        const firstName = order.shipping_address?.firstName || '';
        const lastName = order.shipping_address?.lastName || '';
        const fullName = order.shipping_address?.full_name || `${firstName} ${lastName}`.trim();

        if (!existing) {
          guestMap.set(order.email, {
            email: order.email,
            name: fullName || 'Guest',
            phone: order.shipping_address?.phone || 'N/A',
            orders: order.status !== 'cancelled' ? 1 : 0,
            totalSpent: order.status !== 'cancelled' ? orderTotal : 0,
            firstOrder: orderDate,
            lastOrder: orderDate
          });
        } else {
          if (order.status !== 'cancelled') {
            existing.orders += 1;
            existing.totalSpent += orderTotal;
          }
          if (orderDate < existing.firstOrder) existing.firstOrder = orderDate;
          if (orderDate > existing.lastOrder) existing.lastOrder = orderDate;
          if (!existing.name || existing.name === 'Guest') existing.name = fullName || existing.name;
        }
      });

      const guestCustomers = Array.from(guestMap.values()).map((guest, idx) => {
        let status = 'New';
        if (guest.totalSpent > 1000) status = 'VIP';
        else if (guest.orders > 0) status = 'Active';

        return {
          id: `guest-${idx}-${guest.email}`,
          name: guest.name || 'Guest',
          email: guest.email,
          phone: guest.phone,
          avatar: getInitials(guest.name || guest.email),
          orders: guest.orders,
          totalSpent: guest.totalSpent,
          joined: guest.firstOrder.toLocaleDateString(),
          lastOrder: timeAgo(guest.lastOrder),
          status,
          rawJoined: guest.firstOrder,
          rawLastOrder: guest.lastOrder,
          isGuest: true
        };
      });

      setCustomers([...registeredCustomers, ...guestCustomers]);
    } catch (error) {
      console.error('Error in fallback fetch:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return '??';
    return name
      .split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const timeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    return "Just now";
  }

  const statusColors: any = {
    'New': 'bg-brand-burgundy/10 text-brand-burgundy',
    'Active': 'bg-brand-burgundy/10 text-brand-burgundy',
    'VIP': 'bg-brand-burgundy/10 text-brand-burgundy',
    'Inactive': 'bg-brand-burgundy/5 text-brand-burgundy/80'
  };

  const handleSelectAll = () => {
    if (selectedCustomers.length === customers.length) {
      setSelectedCustomers([]);
    } else {
      setSelectedCustomers(customers.map(c => c.id));
    }
  };

  const handleSelectCustomer = (customerId: string) => {
    if (selectedCustomers.includes(customerId)) {
      setSelectedCustomers(selectedCustomers.filter(id => id !== customerId));
    } else {
      setSelectedCustomers([...selectedCustomers, customerId]);
    }
  };

  // Memoized filter and sort
  const filteredCustomers = useMemo(() => {
    let result = customers;

    // Filter by Status
    if (filterStatus !== 'All Customers') {
      result = result.filter(c => c.status === filterStatus);
    }

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q)
      );
    }

    // Sort
    result = [...result].sort((a, b) => {
      if (sortOption === 'Sort by Name') return a.name.localeCompare(b.name);
      if (sortOption === 'Sort by Orders') return b.orders - a.orders;
      if (sortOption === 'Sort by Spent') return b.totalSpent - a.totalSpent;
      if (sortOption === 'Sort by Join Date') return b.rawJoined.getTime() - a.rawJoined.getTime();
      return 0;
    });

    return result;
  }, [customers, searchQuery, sortOption, filterStatus]);

  // Derived Stats
  const stats = useMemo(() => ({
    total: customers.length,
    newThisMonth: customers.filter(c => {
      const d = new Date(c.rawJoined);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length,
    vip: customers.filter(c => c.status === 'VIP').length,
    avgLTV: customers.length > 0 ? (customers.reduce((sum, c) => sum + c.totalSpent, 0) / customers.length) : 0
  }), [customers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light">Customers</h1>
          <p className="text-brand-burgundy/60 mt-1">Manage your customer base and relationships</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/customers/waitlist"
            className="border border-brand-burgundy/25 text-brand-burgundy px-5 py-3 text-[11px] uppercase tracking-[0.16em] hover:bg-brand-burgundy hover:text-brand-cream transition-colors"
          >
            Waitlist
          </Link>
          <button className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream px-6 py-3 font-medium tracking-wide transition-colors whitespace-nowrap cursor-pointer">
            <i className="ri-download-line mr-2"></i>
            Export Customers
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Total Customers</p>
          <p className="text-2xl font-bold text-brand-burgundy">{stats.total}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">New This Month</p>
          <p className="text-2xl font-bold text-brand-burgundy">{stats.newThisMonth}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">VIP Customers</p>
          <p className="text-2xl font-bold text-brand-burgundy">{stats.vip}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Avg Lifetime Value</p>
          <p className="text-2xl font-bold text-brand-burgundy">GH₵ {stats.avgLTV.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
        </div>
      </div>

      <div className="bg-brand-ivory border border-brand-burgundy/10">
        <div className="p-6 border-b border-brand-burgundy/10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex-1 max-w-md">
              <div className="relative">
                <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-brand-burgundy/35 text-lg flex items-center justify-center"></i>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, or phone..."
                  className="w-full pl-12 pr-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy text-sm"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 pr-8 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy font-medium cursor-pointer"
              >
                <option>All Customers</option>
                <option>New</option>
                <option>Active</option>
                <option>VIP</option>
                <option>Inactive</option>
              </select>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="px-4 py-3 pr-8 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy font-medium cursor-pointer"
              >
                <option>Sort by Join Date</option>
                <option>Sort by Name</option>
                <option>Sort by Orders</option>
                <option>Sort by Spent</option>
              </select>
            </div>
          </div>
        </div>

        {selectedCustomers.length > 0 && (
          <div className="p-4 bg-brand-burgundy/5 border-b border-brand-burgundy/15 flex items-center justify-between">
            <p className="text-brand-burgundy font-semibold">
              {selectedCustomers.length} customer{selectedCustomers.length > 1 ? 's' : ''} selected
            </p>
            <div className="flex items-center space-x-2">
              <button className="px-4 py-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer">
                <i className="ri-mail-line mr-2"></i>
                Send Email
              </button>
              <button className="px-4 py-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer">
                <i className="ri-vip-crown-line mr-2"></i>
                Mark as VIP
              </button>
              <button className="px-4 py-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer">
                <i className="ri-download-line mr-2"></i>
                Export
              </button>
            </div>
          </div>
        )}

        {actionError && (
          <div className="mx-6 mt-4 mb-0 bg-brand-burgundy/5 border border-brand-burgundy/20 rounded-lg p-3 flex items-start justify-between gap-3">
            <p className="text-sm text-brand-burgundy/70">{actionError}</p>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-brand-burgundy/45 hover:text-brand-burgundy shrink-0"
              aria-label="Dismiss"
            >
              <i className="ri-close-line text-lg"></i>
            </button>
          </div>
        )}

        <div className="overflow-x-auto admin-mobile-scroll -mx-1 px-1">
          <table className="w-full">
            <thead className="bg-brand-cream border-b border-brand-burgundy/10">
              <tr>
                <th className="py-4 px-6">
                  <input
                    type="checkbox"
                    checked={selectedCustomers.length === filteredCustomers.length && filteredCustomers.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-brand-burgundy border-brand-burgundy/15 rounded focus:ring-brand-burgundy/30 cursor-pointer"
                  />
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Customer</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Contact</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Orders</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Total Spent</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Last Order</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Status</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="p-10 text-center text-brand-burgundy/45">Loading customers...</td></tr>
              ) : filteredCustomers.length === 0 ? (
                <tr><td colSpan={8} className="p-10 text-center text-brand-burgundy/45">No customers found.</td></tr>
              ) : (
                filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="border-b border-brand-burgundy/10 hover:bg-brand-burgundy/[0.03] transition-colors">
                    <td className="py-4 px-6">
                      <input
                        type="checkbox"
                        checked={selectedCustomers.includes(customer.id)}
                        onChange={() => handleSelectCustomer(customer.id)}
                        className="w-4 h-4 text-brand-burgundy border-brand-burgundy/15 rounded focus:ring-brand-burgundy/30 cursor-pointer"
                      />
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 flex items-center justify-center bg-brand-burgundy/10 text-brand-burgundy rounded-full font-semibold">
                          {customer.avatar}
                        </div>
                        <div>
                          <Link href={`/admin/customers/${customer.id}`} className="font-semibold text-brand-burgundy hover:text-brand-burgundy whitespace-nowrap">
                            {customer.name}
                          </Link>
                          <p className="text-sm text-brand-burgundy/45">Joined {customer.joined}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-brand-burgundy/80 text-sm">{customer.email}</p>
                      <p className="text-brand-burgundy/60 text-sm">{customer.phone}</p>
                    </td>
                    <td className="py-4 px-4 font-semibold text-brand-burgundy">{customer.orders}</td>
                    <td className="py-4 px-4 font-semibold text-brand-burgundy whitespace-nowrap">GH₵ {customer.totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="py-4 px-4 text-brand-burgundy/80 text-sm whitespace-nowrap">{customer.lastOrder}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusColors[customer.status]}`}>
                          {customer.status}
                        </span>
                        {customer.isGuest && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-brand-burgundy/5 text-brand-burgundy/60">
                            Guest
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <Link
                          href={`/admin/customers/${customer.id}`}
                          title="View customer"
                          className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:text-brand-burgundy hover:bg-brand-burgundy/5 rounded-lg transition-colors"
                        >
                          <i className="ri-eye-line text-lg"></i>
                        </Link>
                        <button
                          type="button"
                          title={isUsableEmail(customer.email) ? 'Email customer' : 'No real email on file'}
                          onClick={() => handleEmailCustomer(customer.email)}
                          disabled={!isUsableEmail(customer.email)}
                          className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:text-brand-burgundy hover:bg-brand-burgundy/5 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <i className="ri-mail-line text-lg"></i>
                        </button>
                        <button
                          type="button"
                          title="Remove from customer list"
                          onClick={() => handleDeleteCustomer(customer)}
                          disabled={deletingId === customer.id}
                          className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:text-brand-burgundy/70 hover:bg-brand-burgundy/5 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
                        >
                          <i className={`${deletingId === customer.id ? 'ri-loader-4-line animate-spin' : 'ri-delete-bin-line'} text-lg`}></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-brand-burgundy/10 flex items-center justify-between">
          <p className="text-brand-burgundy/60">Showing {filteredCustomers.length} of {customers.length} customers</p>
          <div className="flex items-center space-x-2">
            {/* Simple pagination place holder logic or hidden if few */}
          </div>
        </div>
      </div>
    </div>
  );
}
