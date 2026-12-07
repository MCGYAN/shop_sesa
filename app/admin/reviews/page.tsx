'use client';

import { SITE_NAME, SITE_TAGLINE, LOGO_PATH, CONTACT_EMAIL, CONTACT_PHONE, BUSINESS_ADDRESS, SOCIAL_INSTAGRAM, SOCIAL_TIKTOK, CATALOG_PDF_PREFIX, OG_IMAGE_PATH, HERO_IMAGE_PATH, DEFAULT_PRODUCT_BRAND } from '@/lib/site-brand';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function AdminReviewsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReviews, setSelectedReviews] = useState<string[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once on mount
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          profiles:user_id (full_name, email),
          products:product_id (name, product_images (url))
        `)
        .order('created_at', { ascending: false });

      if (error) {
        // Graceful fallback if table doesn't exist or permissions fail
        console.warn('Error fetching reviews:', error);
        // setReviews([]); // Keep empty
      } else if (data) {
        const formatted = data.map((r: any) => ({
          id: r.id,
          customer: {
            name: r.profiles?.full_name || 'Anonymous',
            email: r.profiles?.email || 'N/A',
            avatar: getInitials(r.profiles?.full_name || r.profiles?.email)
          },
          product: {
            name: r.products?.name || 'Unknown Product',
            image: r.products?.product_images?.[0]?.url || LOGO_PATH
          },
          rating: r.rating,
          title: r.title,
          comment: r.content,
          date: new Date(r.created_at).toLocaleDateString(),
          status: r.status || 'Pending',
          helpful: r.helpful || 0
        }));
        setReviews(formatted);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return '??';
    return name
      .replace(/[^a-zA-Z ]/g, '')
      .split(' ')
      .map(n => n?.[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || '??';
  };

  const filteredReviews = reviews.filter(r =>
    statusFilter === 'all' || r.status.toLowerCase() === statusFilter
  );

  const stats = {
    total: reviews.length,
    pending: reviews.filter(r => r.status.toLowerCase() === 'pending').length,
    approved: reviews.filter(r => r.status.toLowerCase() === 'approved').length,
    rejected: reviews.filter(r => r.status.toLowerCase() === 'rejected').length
  };

  const statusColors: any = {
    'Pending': 'bg-brand-gold/15 text-brand-gold',
    'Approved': 'bg-brand-burgundy/10 text-brand-burgundy',
    'Rejected': 'bg-brand-burgundy/10 text-brand-burgundy/70'
  };

  const handleSelectAll = () => {
    if (selectedReviews.length === filteredReviews.length) {
      setSelectedReviews([]);
    } else {
      setSelectedReviews(filteredReviews.map(r => r.id));
    }
  };

  const handleSelectReview = (reviewId: string) => {
    if (selectedReviews.includes(reviewId)) {
      setSelectedReviews(selectedReviews.filter(id => id !== reviewId));
    } else {
      setSelectedReviews([...selectedReviews, reviewId]);
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedReviews.length === 0) return;
    try {
      let newStatus = '';
      if (action === 'Approve') newStatus = 'Approved';
      if (action === 'Reject') newStatus = 'Rejected';

      if (newStatus) {
        const { error } = await supabase
          .from('reviews')
          .update({ status: newStatus })
          .in('id', selectedReviews);

        if (error) throw error;
        fetchReviews();
        setSelectedReviews([]);
      }
    } catch (err) {
      console.error('Error updating reviews', err);
      alert('Failed to update reviews. Functionality might be limited.');
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <i
            key={star}
            className={`${star <= rating ? 'ri-star-fill text-brand-gold' : 'ri-star-line text-brand-burgundy/20'} text-lg`}
          ></i>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light">Reviews</h1>
          <p className="text-brand-burgundy/60 mt-1">Moderate and manage customer reviews</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={() => setStatusFilter('all')}
          className={`p-4 rounded-xl border-2 transition-all text-left ${statusFilter === 'all' ? 'border-brand-burgundy bg-brand-burgundy/5' : 'border-brand-burgundy/10 bg-brand-ivory'
            }`}
        >
          <p className="text-2xl font-bold text-brand-burgundy">{stats.total}</p>
          <p className="text-sm text-brand-burgundy/60 mt-1">Total Reviews</p>
        </button>
        <button
          onClick={() => setStatusFilter('pending')}
          className={`p-4 rounded-xl border-2 transition-all text-left ${statusFilter === 'pending' ? 'border-brand-gold bg-brand-gold/10' : 'border-brand-burgundy/10 bg-brand-ivory'
            }`}
        >
          <p className="text-2xl font-bold text-brand-gold">{stats.pending}</p>
          <p className="text-sm text-brand-burgundy/60 mt-1">Pending Review</p>
        </button>
        <button
          onClick={() => setStatusFilter('approved')}
          className={`p-4 rounded-xl border-2 transition-all text-left ${statusFilter === 'approved' ? 'border-brand-burgundy bg-brand-burgundy/5' : 'border-brand-burgundy/10 bg-brand-ivory'
            }`}
        >
          <p className="text-2xl font-bold text-brand-burgundy">{stats.approved}</p>
          <p className="text-sm text-brand-burgundy/60 mt-1">Approved</p>
        </button>
        <button
          onClick={() => setStatusFilter('rejected')}
          className={`p-4 rounded-xl border-2 transition-all text-left ${statusFilter === 'rejected' ? 'border-brand-burgundy/40 bg-brand-burgundy/5' : 'border-brand-burgundy/10 bg-brand-ivory'
            }`}
        >
          <p className="text-2xl font-bold text-brand-burgundy/70">{stats.rejected}</p>
          <p className="text-sm text-brand-burgundy/60 mt-1">Rejected</p>
        </button>
      </div>

      <div className="bg-brand-ivory border border-brand-burgundy/10">
        <div className="p-6 border-b border-brand-burgundy/10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-burgundy text-transform capitalize">
              {statusFilter === 'all' ? 'All Reviews' : `${statusFilter} Reviews`}
            </h2>
            <select className="px-4 py-2 pr-8 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy font-medium cursor-pointer">
              <option>Sort by Date</option>
              <option>Sort by Rating</option>
              <option>Sort by Helpful</option>
            </select>
          </div>
        </div>

        {selectedReviews.length > 0 && (
          <div className="p-4 bg-brand-burgundy/5 border-b border-brand-burgundy/15 flex items-center justify-between">
            <p className="text-brand-burgundy font-semibold">
              {selectedReviews.length} review{selectedReviews.length > 1 ? 's' : ''} selected
            </p>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handleBulkAction('Approve')}
                className="px-4 py-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-check-line mr-2"></i>
                Approve
              </button>
              <button
                onClick={() => handleBulkAction('Reject')}
                className="px-4 py-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-close-line mr-2"></i>
                Reject
              </button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-brand-cream border-b border-brand-burgundy/10">
              <tr>
                <th className="py-4 px-6">
                  <input
                    type="checkbox"
                    checked={selectedReviews.length === filteredReviews.length && filteredReviews.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 text-brand-burgundy border-brand-burgundy/15 rounded focus:ring-brand-burgundy/30 cursor-pointer"
                  />
                </th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80 w-1/4">Product</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80 w-1/4">Customer</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80 w-1/3">Review</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Date</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-brand-burgundy/45">Loading reviews...</td></tr>
              ) : filteredReviews.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-brand-burgundy/45">No reviews found in this category.</td></tr>
              ) : (
                filteredReviews.map((review) => (
                  <tr key={review.id} className="border-b border-brand-burgundy/10 hover:bg-brand-burgundy/[0.03] transition-colors">
                    <td className="py-4 px-6">
                      <input
                        type="checkbox"
                        checked={selectedReviews.includes(review.id)}
                        onChange={() => handleSelectReview(review.id)}
                        className="w-4 h-4 text-brand-burgundy border-brand-burgundy/15 rounded focus:ring-brand-burgundy/30 cursor-pointer"
                      />
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <img
                          src={review.product.image}
                          alt={review.product.name}
                          className="w-12 h-12 rounded-lg object-cover border border-brand-burgundy/10"
                        />
                        <span className="text-sm font-medium text-brand-burgundy line-clamp-2">{review.product.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 flex items-center justify-center bg-brand-burgundy/10 text-brand-burgundy rounded-full text-xs font-semibold">
                          {review.customer.avatar}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-brand-burgundy">{review.customer.name}</p>
                          <p className="text-xs text-brand-burgundy/45">{review.customer.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="space-y-1">
                        {renderStars(review.rating)}
                        <p className="text-sm font-bold text-brand-burgundy">{review.title}</p>
                        <p className="text-sm text-brand-burgundy/60 line-clamp-2">{review.comment}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-brand-burgundy/60 whitespace-nowrap">{review.date}</td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusColors[review.status] || 'bg-brand-burgundy/5'}`}>
                        {review.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t border-brand-burgundy/10">
          <p className="text-brand-burgundy/60 text-sm">Showing {filteredReviews.length} reviews</p>
        </div>
      </div>
    </div>
  );
}
