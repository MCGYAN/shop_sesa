'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

export default function CustomerDetailsPage() {
    const router = useRouter();
    const params = useParams();
    const customerId = params.id as string;
    
    const [customer, setCustomer] = useState<any>(null);
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchCustomerData = useCallback(async () => {
        try {
            // 1. Fetch Profile
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', customerId)
                .single();

            if (profileError) throw profileError;

            // 2. Fetch Orders
            const { data: ordersData, error: ordersError } = await supabase
                .from('orders')
                .select('*')
                .eq('user_id', customerId)
                .order('created_at', { ascending: false });

            if (ordersError && ordersError.code !== 'PGRST116') { // Ignore not found if simply no orders? No, select returns empty array usually
                // Actually select returns empty array if no match, not error.
            }

            setCustomer(profile);
            setOrders(ordersData || []);
        } catch (err) {
            console.error('Error fetching customer:', err);
        } finally {
            setLoading(false);
        }
    }, [customerId]);

    useEffect(() => {
        if (customerId) {
            fetchCustomerData();
        }
    }, [customerId, fetchCustomerData]);

    if (loading) return <div className="p-8 text-center text-brand-burgundy/45">Loading customer details...</div>;
    if (!customer) return <div className="p-8 text-center text-brand-burgundy/60">Customer not found</div>;

    const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-4">
                    <Link href="/admin/customers" className="p-2 hover:bg-brand-burgundy/5 rounded-lg text-brand-burgundy/45 transition-colors">
                        <i className="ri-arrow-left-line text-xl"></i>
                    </Link>
                    <div className="w-16 h-16 bg-brand-burgundy/10 rounded-full flex items-center justify-center text-brand-burgundy text-2xl font-bold">
                        {customer.full_name?.charAt(0) || customer.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h1 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light">{customer.full_name || 'No Name'}</h1>
                        <p className="text-brand-burgundy/45">{customer.email}</p>
                    </div>
                </div>
                <div className="flex space-x-3">
                    <button className="px-4 py-2 border border-brand-burgundy/15 rounded-lg text-brand-burgundy/80 font-medium hover:bg-brand-burgundy/[0.03] cursor-pointer">
                        <i className="ri-mail-send-line mr-2"></i>
                        Send Email
                    </button>
                    <button className="px-4 py-2 bg-brand-burgundy text-brand-cream rounded-lg font-bold hover:bg-brand-burgundy cursor-pointer">
                        Edit Customer
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-brand-ivory p-6 rounded-xl shadow-sm border border-brand-burgundy/10">
                    <p className="text-sm font-medium text-brand-burgundy/45 mb-1">Total Spent</p>
                    <p className="text-2xl font-bold text-brand-burgundy">GH₵{totalSpent.toFixed(2)}</p>
                </div>
                <div className="bg-brand-ivory p-6 rounded-xl shadow-sm border border-brand-burgundy/10">
                    <p className="text-sm font-medium text-brand-burgundy/45 mb-1">Total Orders</p>
                    <p className="text-2xl font-bold text-brand-burgundy">{orders.length}</p>
                </div>
                <div className="bg-brand-ivory p-6 rounded-xl shadow-sm border border-brand-burgundy/10">
                    <p className="text-sm font-medium text-brand-burgundy/45 mb-1">Last Order</p>
                    <p className="text-xl font-bold text-brand-burgundy">
                        {orders[0] ? new Date(orders[0].created_at).toLocaleDateString() : 'Never'}
                    </p>
                </div>
                <div className="bg-brand-ivory p-6 rounded-xl shadow-sm border border-brand-burgundy/10">
                    <p className="text-sm font-medium text-brand-burgundy/45 mb-1">Phone</p>
                    <p className="text-lg font-bold text-brand-burgundy">{customer.phone || 'N/A'}</p>
                </div>
            </div>

            {/* Orders History */}
            <div className="bg-brand-ivory border border-brand-burgundy/10 overflow-hidden">
                <div className="px-6 py-4 border-b border-brand-burgundy/10">
                    <h2 className="text-lg font-bold text-brand-burgundy">Order History</h2>
                </div>

                {orders.length === 0 ? (
                    <div className="p-8 text-center text-brand-burgundy/45">No orders found.</div>
                ) : (
                    <table className="w-full text-left">
                        <thead className="bg-brand-cream text-brand-burgundy/60 text-xs uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">Order ID</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Total</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-burgundy/5">
                            {orders.map(order => (
                                <tr key={order.id} className="hover:bg-brand-burgundy/[0.03]">
                                    <td className="px-6 py-4 text-sm font-medium text-brand-burgundy">
                                        <Link href={`/admin/orders/${order.id}`}>#{order.id.slice(0, 8)}</Link>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-brand-burgundy/60">
                                        {new Date(order.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                                            ${order.status === 'completed' || order.status === 'delivered' ? 'bg-brand-burgundy/10 text-brand-burgundy' :
                                                order.status === 'pending' ? 'bg-brand-gold/15 text-brand-gold' :
                                                    order.status === 'cancelled' ? 'bg-brand-burgundy/10 text-brand-burgundy/70' : 'bg-brand-burgundy/10 text-brand-burgundy'}`}>
                                            {order.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold text-brand-burgundy">
                                        GH₵{(order.total || 0).toFixed(2)}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Link href={`/admin/orders/${order.id}`} className="text-brand-burgundy/35 hover:text-brand-burgundy">
                                            <i className="ri-eye-line text-lg"></i>
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
