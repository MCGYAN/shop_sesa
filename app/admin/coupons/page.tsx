'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function AdminCouponsPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<any>(null);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCoupons();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Coupons table might not exist or error fetching:', error);
      } else if (data) {
        setCoupons(data.map((c: any) => ({
          id: c.id,
          code: c.code,
          type: c.discount_type || 'Percentage', // Adjust key if needed (e.g. type)
          value: c.discount_value || c.value || 0,
          minPurchase: c.min_purchase_amount || 0,
          usageLimit: c.usage_limit || null,
          usedCount: c.times_used || 0,
          startDate: c.start_date ? new Date(c.start_date).toLocaleDateString() : 'N/A',
          endDate: c.end_date ? new Date(c.end_date).toLocaleDateString() : null,
          status: isCouponActive(c) ? 'Active' : 'Expired' // Derive status
        })));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isCouponActive = (c: any) => {
    // Simple check
    if (!c.is_active) return false;
    if (c.end_date && new Date(c.end_date) < new Date()) return false;
    return true;
  };

  const statusColors: any = {
    'Active': 'bg-brand-burgundy/10 text-brand-burgundy',
    'Scheduled': 'bg-brand-burgundy/10 text-brand-burgundy',
    'Expired': 'bg-brand-burgundy/5 text-brand-burgundy/80',
    'Disabled': 'bg-brand-burgundy/10 text-brand-burgundy/70'
  };

  const handleEdit = (coupon: any) => {
    setEditingCoupon(coupon);
    setShowEditModal(true);
  };

  const activeCoupons = coupons.filter(c => c.status === 'Active');
  const totalUses = coupons.reduce((sum, c) => sum + c.usedCount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light">Coupons & Promotions</h1>
          <p className="text-brand-burgundy/60 mt-1">Create and manage discount codes</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream px-6 py-3 font-medium tracking-wide transition-colors whitespace-nowrap cursor-pointer"
        >
          <i className="ri-add-line mr-2"></i>
          Create Coupon
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Total Coupons</p>
          <p className="text-2xl font-bold text-brand-burgundy">{coupons.length}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Active</p>
          <p className="text-2xl font-bold text-brand-burgundy">{activeCoupons.length}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Total Uses</p>
          <p className="text-2xl font-bold text-brand-burgundy">{totalUses}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Total Discount</p>
          <p className="text-2xl font-bold text-brand-burgundy">--</p>
        </div>
      </div>

      <div className="bg-brand-ivory border border-brand-burgundy/10">
        <div className="p-6 border-b border-brand-burgundy/10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-burgundy">All Coupons</h2>
            <div className="flex items-center space-x-3">
              <select className="px-4 py-2 pr-8 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy font-medium cursor-pointer">
                <option>All Status</option>
                <option>Active</option>
                <option>Scheduled</option>
                <option>Expired</option>
              </select>
              <select className="px-4 py-2 pr-8 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy font-medium cursor-pointer">
                <option>Sort by Date</option>
                <option>Sort by Usage</option>
                <option>Sort by Value</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-brand-cream border-b border-brand-burgundy/10">
              <tr>
                <th className="text-left py-4 px-6 text-sm font-semibold text-brand-burgundy/80">Code</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Type</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Value</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Min Purchase</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Usage</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Valid Period</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Status</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="p-8 text-center text-brand-burgundy/45">Loading coupons...</td></tr>
              ) : coupons.length === 0 ? (
                <tr><td colSpan={8} className="p-8 text-center text-brand-burgundy/45">No coupons found.</td></tr>
              ) : (
                coupons.map((coupon) => (
                  <tr key={coupon.id} className="border-b border-brand-burgundy/10 hover:bg-brand-burgundy/[0.03] transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-brand-burgundy bg-brand-burgundy/5 px-3 py-1 rounded">{coupon.code}</span>
                        <button className="w-7 h-7 flex items-center justify-center text-brand-burgundy/35 hover:text-brand-burgundy hover:bg-brand-burgundy/5 rounded transition-colors cursor-pointer">
                          <i className="ri-file-copy-line"></i>
                        </button>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-brand-burgundy/80">{coupon.type}</td>
                    <td className="py-4 px-4 font-semibold text-brand-burgundy">
                      {coupon.type === 'Percentage' ? `${coupon.value}%` : coupon.type === 'Fixed Amount' ? `GH₵ ${coupon.value}` : 'Free Shipping'}
                    </td>
                    <td className="py-4 px-4 text-brand-burgundy/80 whitespace-nowrap">
                      {coupon.minPurchase > 0 ? `GH₵ ${coupon.minPurchase.toFixed(2)}` : 'No minimum'}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-brand-burgundy font-semibold">{coupon.usedCount}</span>
                        <span className="text-brand-burgundy/45">/</span>
                        <span className="text-brand-burgundy/60">{coupon.usageLimit || '∞'}</span>
                      </div>
                      {coupon.usageLimit && (
                        <div className="w-24 h-2 bg-brand-burgundy/10 rounded-full mt-2">
                          <div
                            className="h-full bg-brand-burgundy rounded-full"
                            style={{ width: `${Math.min((coupon.usedCount / coupon.usageLimit) * 100, 100)}%` }}
                          ></div>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-sm text-brand-burgundy/80 whitespace-nowrap">{coupon.startDate}</p>
                      <p className="text-sm text-brand-burgundy/45 whitespace-nowrap">{coupon.endDate || 'No expiry'}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusColors[coupon.status] || 'bg-brand-burgundy/5'}`}>
                        {coupon.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEdit(coupon)}
                          className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:text-brand-burgundy hover:bg-brand-burgundy/5 rounded-lg transition-colors cursor-pointer"
                        >
                          <i className="ri-edit-line text-lg"></i>
                        </button>
                        <button className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:text-brand-burgundy/70 hover:bg-brand-burgundy/5 rounded-lg transition-colors cursor-pointer">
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
      </div>

      {/* Modals omitted for brevity but logic remains for state */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-brand-ivory p-8 rounded-lg max-w-lg w-full">
            <h2 className="text-xl font-bold mb-4">Manage Coupon</h2>
            <p className="text-brand-burgundy/60 mb-6">Coupon management functionality coming soon.</p>
            <button
              onClick={() => { setShowAddModal(false); setShowEditModal(false); }}
              className="px-4 py-2 bg-brand-burgundy/10 rounded hover:bg-gray-300"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
