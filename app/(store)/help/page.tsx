'use client';

import { useState } from 'react';
import Link from 'next/link';
import PageHero from '@/components/PageHero';

const categories = [
  {
    id: 'orders',
    title: 'Orders & Delivery',
    icon: 'ri-shopping-bag-line',
    count: 12,
    articles: [
      { id: 1, title: 'How do I track my order?', views: 1247 },
      { id: 2, title: 'What are the delivery times?', views: 892 },
      { id: 3, title: 'Can I change my delivery address?', views: 654 },
      { id: 4, title: 'What if my order is delayed?', views: 543 },
      { id: 5, title: 'Do you offer express delivery?', views: 421 }
    ]
  },
  {
    id: 'returns',
    title: 'Returns & Refunds',
    icon: 'ri-arrow-left-right-line',
    count: 10,
    articles: [
      { id: 6, title: 'How do I return an item?', views: 2341 },
      { id: 7, title: 'What is your return policy?', views: 1876 },
      { id: 8, title: 'When will I get my refund?', views: 1432 },
      { id: 9, title: 'Can I exchange instead of return?', views: 987 },
      { id: 10, title: 'How do I print a return label?', views: 765 }
    ]
  },
  {
    id: 'payment',
    title: 'Payment & Pricing',
    icon: 'ri-bank-card-line',
    count: 8,
    articles: [
      { id: 11, title: 'What payment methods do you accept?', views: 1654 },
      { id: 12, title: 'Is my payment information secure?', views: 1234 },
      { id: 13, title: 'Can I pay in installments?', views: 987 },
      { id: 14, title: 'Do you accept gift cards?', views: 543 },
      { id: 15, title: 'Why was my payment declined?', views: 432 }
    ]
  },
  {
    id: 'account',
    title: 'Account & Profile',
    icon: 'ri-user-line',
    count: 9,
    articles: [
      { id: 16, title: 'How do I create an account?', views: 876 },
      { id: 17, title: 'I forgot my password', views: 1543 },
      { id: 18, title: 'How do I update my email?', views: 654 },
      { id: 19, title: 'Can I delete my account?', views: 432 },
      { id: 20, title: 'How do I manage my addresses?', views: 543 }
    ]
  },
  {
    id: 'products',
    title: 'Products & Stock',
    icon: 'ri-gift-line',
    count: 7,
    articles: [
      { id: 21, title: 'When will items be back in stock?', views: 1987 },
      { id: 22, title: 'How do I use the size guide?', views: 876 },
      { id: 23, title: 'Are your products authentic?', views: 765 },
      { id: 24, title: 'Do you offer gift wrapping?', views: 543 },
      { id: 25, title: 'How do I care for my product?', views: 432 }
    ]
  },
  {
    id: 'loyalty',
    title: 'Loyalty & Rewards',
    icon: 'ri-medal-line',
    count: 6,
    articles: [
      { id: 26, title: 'How do I earn loyalty points?', views: 2134 },
      { id: 27, title: 'How do I redeem my points?', views: 1765 },
      { id: 28, title: 'Do my points expire?', views: 987 },
      { id: 29, title: 'What are the loyalty tiers?', views: 654 },
      { id: 30, title: 'How does the referral program work?', views: 543 }
    ]
  }
];

const popularArticles = [
  { id: 1, title: 'How do I track my order?', category: 'Orders', views: 1247 },
  { id: 6, title: 'How do I return an item?', category: 'Returns', views: 2341 },
  { id: 26, title: 'How do I earn loyalty points?', category: 'Loyalty', views: 2134 },
  { id: 21, title: 'When will items be back in stock?', category: 'Products', views: 1987 },
  { id: 7, title: 'What is your return policy?', category: 'Returns', views: 1876 }
];

export default function HelpCenterPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filteredCategories = selectedCategory
    ? categories.filter(cat => cat.id === selectedCategory)
    : categories;

  const filteredArticles = searchQuery
    ? categories.flatMap(cat => 
        cat.articles.filter(article => 
          article.title.toLowerCase().includes(searchQuery.toLowerCase())
        ).map(article => ({ ...article, category: cat.title }))
      )
    : [];

  return (
    <div className="min-h-screen bg-brand-cream">
      <PageHero title="How can we help you?" subtitle="Search our help center or browse by category" />

      <div className="max-w-2xl mx-auto px-4 -mt-8 mb-4 relative z-10">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for articles..."
            className="boutique-input pl-14 py-4 text-base shadow-sm"
          />
          <i className="ri-search-line absolute left-5 top-1/2 -translate-y-1/2 text-xl text-brand-plum/40"></i>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-brand-plum/40 hover:text-brand-burgundy"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          )}
        </div>

        {searchQuery && filteredArticles.length > 0 && (
          <div className="mt-4 bg-white/80 backdrop-blur-sm border border-brand-burgundy/15 rounded-sm text-left max-h-96 overflow-y-auto">
            {filteredArticles.map((article) => (
              <Link
                key={article.id}
                href={`/help/article/${article.id}`}
                className="block p-4 hover:bg-brand-latte/30 border-b border-brand-burgundy/10 last:border-0"
              >
                <p className="font-medium text-brand-plum">{article.title}</p>
                <p className="text-sm text-brand-plum/60 mt-1">
                  {article.category} • {article.views.toLocaleString()} views
                </p>
              </Link>
            ))}
          </div>
        )}

        {searchQuery && filteredArticles.length === 0 && (
          <div className="mt-4 bg-white/80 border border-brand-burgundy/15 rounded-sm p-6 text-center">
            <i className="ri-file-search-line text-4xl text-brand-plum/30 mb-2"></i>
            <p className="text-brand-plum font-medium">No results found</p>
            <p className="text-sm text-brand-plum/60 mt-1">Try different keywords or browse categories below</p>
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="font-serif italic text-2xl text-brand-burgundy">Browse by Category</h2>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-brand-burgundy hover:text-brand-plum font-medium whitespace-nowrap text-sm"
            >
              <i className="ri-arrow-left-line mr-2"></i>
              All Categories
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {filteredCategories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className="bg-white/50 rounded-sm p-6 text-left transition-all border border-brand-burgundy/15 hover:border-brand-burgundy/40"
            >
              <div className="w-14 h-14 flex items-center justify-center bg-brand-latte/40 rounded-sm mb-4">
                <i className={`${category.icon} text-3xl text-brand-burgundy`}></i>
              </div>
              <h3 className="font-serif italic text-xl text-brand-plum mb-2">{category.title}</h3>
              <p className="text-brand-plum/60 text-sm">{category.count} articles</p>
              
              {selectedCategory === category.id && (
                <div className="mt-6 pt-6 border-t border-brand-burgundy/15 space-y-3">
                  {category.articles.map((article) => (
                    <Link
                      key={article.id}
                      href={`/help/article/${article.id}`}
                      className="block text-sm text-brand-plum/70 hover:text-brand-burgundy font-medium"
                    >
                      • {article.title}
                    </Link>
                  ))}
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="bg-white/50 rounded-sm border border-brand-burgundy/15 p-8 mb-12">
          <h2 className="font-serif italic text-2xl text-brand-burgundy mb-6">Popular Articles</h2>
          <div className="space-y-4">
            {popularArticles.map((article, index) => (
              <Link
                key={article.id}
                href={`/help/article/${article.id}`}
                className="flex items-center justify-between p-4 hover:bg-brand-latte/30 rounded-sm transition-colors"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 flex items-center justify-center bg-brand-latte/40 text-brand-burgundy rounded-full font-serif italic font-semibold">
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-brand-plum">{article.title}</p>
                    <p className="text-sm text-brand-plum/60">{article.category}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-brand-plum/50">{article.views.toLocaleString()} views</span>
                  <i className="ri-arrow-right-s-line text-2xl text-brand-plum/30"></i>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Link
            href="/support/ticket"
            className="bg-white/50 rounded-sm border border-brand-burgundy/15 p-6 hover:border-brand-burgundy/40 transition-all text-center"
          >
            <div className="w-16 h-16 flex items-center justify-center bg-brand-latte/40 rounded-full mx-auto mb-4">
              <i className="ri-customer-service-2-line text-3xl text-brand-burgundy"></i>
            </div>
            <h3 className="font-serif italic text-lg text-brand-plum mb-2">Contact Support</h3>
            <p className="text-brand-plum/60 text-sm mb-4">Get help from our support team</p>
            <span className="text-brand-burgundy font-medium whitespace-nowrap text-sm">Create Ticket →</span>
          </Link>

          <Link
            href="/returns"
            className="bg-white/50 rounded-sm border border-brand-burgundy/15 p-6 hover:border-brand-burgundy/40 transition-all text-center"
          >
            <div className="w-16 h-16 flex items-center justify-center bg-brand-latte/40 rounded-full mx-auto mb-4">
              <i className="ri-arrow-left-right-line text-3xl text-brand-burgundy"></i>
            </div>
            <h3 className="font-serif italic text-lg text-brand-plum mb-2">Start a Return</h3>
            <p className="text-brand-plum/60 text-sm mb-4">Return or exchange your item</p>
            <span className="text-brand-burgundy font-medium whitespace-nowrap text-sm">Initiate Return →</span>
          </Link>

          <Link
            href="/order-tracking"
            className="bg-white/50 rounded-sm border border-brand-burgundy/15 p-6 hover:border-brand-burgundy/40 transition-all text-center"
          >
            <div className="w-16 h-16 flex items-center justify-center bg-brand-latte/40 rounded-full mx-auto mb-4">
              <i className="ri-map-pin-line text-3xl text-brand-burgundy"></i>
            </div>
            <h3 className="font-serif italic text-lg text-brand-plum mb-2">Track Order</h3>
            <p className="text-brand-plum/60 text-sm mb-4">Check your order status</p>
            <span className="text-brand-burgundy font-medium whitespace-nowrap text-sm">Track Now →</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
