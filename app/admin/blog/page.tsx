'use client';

import Link from 'next/link';
import { useState } from 'react';

export default function AdminBlogPage() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedPosts, setSelectedPosts] = useState<number[]>([]);

  const posts = [
    {
      id: 1,
      title: '10 Essential Tips for Creating a Minimalist Home',
      slug: '10-essential-tips-minimalist-home',
      author: 'Sarah Johnson',
      category: 'Interior Design',
      image: 'https://readdy.ai/api/search-image?query=modern%20minimalist%20living%20room%20interior%20design%20with%20clean%20lines%20natural%20light%20and%20simple%20elegant%20furniture%20in%20neutral%20tones&width=600&height=400&seq=blogadm1&orientation=landscape',
      excerpt: 'Discover how to transform your living space into a serene minimalist haven with these practical tips...',
      status: 'Published',
      views: 2456,
      comments: 23,
      publishDate: 'Dec 15, 2024',
      featured: true
    },
    {
      id: 2,
      title: 'The Art of Choosing Perfect Home Textiles',
      slug: 'art-of-choosing-perfect-home-textiles',
      author: 'Michael Chen',
      category: 'Home Styling',
      image: 'https://readdy.ai/api/search-image?query=luxurious%20home%20textiles%20collection%20with%20cotton%20linens%20throws%20and%20pillows%20in%20natural%20cream%20and%20beige%20tones%20on%20elegant%20display&width=600&height=400&seq=blogadm2&orientation=landscape',
      excerpt: 'Learn the secrets to selecting textiles that elevate your home aesthetic and comfort...',
      status: 'Published',
      views: 1892,
      comments: 18,
      publishDate: 'Dec 10, 2024',
      featured: true
    },
    {
      id: 3,
      title: 'Sustainable Living: Eco-Friendly Home Products Guide',
      slug: 'sustainable-living-eco-friendly-guide',
      author: 'Emma Williams',
      category: 'Sustainability',
      image: 'https://readdy.ai/api/search-image?query=eco-friendly%20sustainable%20home%20products%20including%20natural%20materials%20bamboo%20organic%20cotton%20and%20reusable%20items%20arranged%20aesthetically&width=600&height=400&seq=blogadm3&orientation=landscape',
      excerpt: 'Make conscious choices for your home with our comprehensive guide to sustainable products...',
      status: 'Published',
      views: 3124,
      comments: 31,
      publishDate: 'Dec 5, 2024',
      featured: true
    },
    {
      id: 4,
      title: 'Lighting Design: Creating Ambiance in Every Room',
      slug: 'lighting-design-creating-ambiance',
      author: 'David Martinez',
      category: 'Interior Design',
      image: 'https://readdy.ai/api/search-image?query=elegant%20contemporary%20home%20lighting%20design%20with%20brass%20fixtures%20pendant%20lights%20and%20table%20lamps%20creating%20warm%20ambient%20atmosphere&width=600&height=400&seq=blogadm4&orientation=landscape',
      excerpt: 'Master the art of lighting to transform the mood and functionality of your spaces...',
      status: 'Draft',
      views: 0,
      comments: 0,
      publishDate: 'Dec 25, 2024',
      featured: false
    },
    {
      id: 5,
      title: 'Gift Guide: Thoughtful Home Accessories',
      slug: 'gift-guide-thoughtful-home-accessories',
      author: 'Sarah Johnson',
      category: 'Gift Ideas',
      image: 'https://readdy.ai/api/search-image?query=curated%20collection%20of%20elegant%20home%20accessories%20and%20decor%20items%20beautifully%20arranged%20as%20gift%20ideas%20on%20clean%20white%20background&width=600&height=400&seq=blogadm5&orientation=landscape',
      excerpt: 'Find the perfect gifts for home lovers with our carefully curated selection...',
      status: 'Scheduled',
      views: 0,
      comments: 0,
      publishDate: 'Dec 22, 2024',
      featured: false
    },
    {
      id: 6,
      title: 'Color Psychology: Choosing the Right Palette',
      slug: 'color-psychology-choosing-palette',
      author: 'Michael Chen',
      category: 'Home Styling',
      image: 'https://readdy.ai/api/search-image?query=color%20palette%20swatches%20and%20paint%20samples%20in%20harmonious%20neutral%20and%20earth%20tones%20for%20interior%20design%20inspiration&width=600&height=400&seq=blogadm6&orientation=landscape',
      excerpt: 'Understand how colors affect mood and create the perfect atmosphere in your home...',
      status: 'Published',
      views: 1567,
      comments: 14,
      publishDate: 'Nov 28, 2024',
      featured: false
    }
  ];

  const statusColors: any = {
    'Published': 'bg-brand-burgundy/10 text-brand-burgundy',
    'Draft': 'bg-brand-burgundy/5 text-brand-burgundy/80',
    'Scheduled': 'bg-brand-burgundy/10 text-brand-burgundy'
  };

  const handleSelectAll = () => {
    if (selectedPosts.length === posts.length) {
      setSelectedPosts([]);
    } else {
      setSelectedPosts(posts.map(p => p.id));
    }
  };

  const handleSelectPost = (postId: number) => {
    if (selectedPosts.includes(postId)) {
      setSelectedPosts(selectedPosts.filter(id => id !== postId));
    } else {
      setSelectedPosts([...selectedPosts, postId]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light">Blog Posts</h1>
          <p className="text-brand-burgundy/60 mt-1">Create and manage your blog content</p>
        </div>
        <Link href="/admin/blog/new" className="bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream px-6 py-3 font-medium tracking-wide transition-colors whitespace-nowrap">
          <i className="ri-add-line mr-2"></i>
          New Post
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Total Posts</p>
          <p className="text-2xl font-bold text-brand-burgundy">{posts.length}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Published</p>
          <p className="text-2xl font-bold text-brand-burgundy">{posts.filter(p => p.status === 'Published').length}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Total Views</p>
          <p className="text-2xl font-bold text-brand-burgundy">{posts.reduce((sum, p) => sum + p.views, 0).toLocaleString()}</p>
        </div>
        <div className="bg-brand-ivory border border-brand-burgundy/10 p-4">
          <p className="text-sm text-brand-burgundy/60 mb-1">Comments</p>
          <p className="text-2xl font-bold text-brand-burgundy">{posts.reduce((sum, p) => sum + p.comments, 0)}</p>
        </div>
      </div>

      <div className="bg-brand-ivory border border-brand-burgundy/10">
        <div className="p-6 border-b border-brand-burgundy/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <select className="px-4 py-2 pr-8 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy font-medium cursor-pointer">
                <option>All Status</option>
                <option>Published</option>
                <option>Draft</option>
                <option>Scheduled</option>
              </select>
              <select className="px-4 py-2 pr-8 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy font-medium cursor-pointer">
                <option>All Categories</option>
                <option>Interior Design</option>
                <option>Home Styling</option>
                <option>Sustainability</option>
                <option>Gift Ideas</option>
              </select>
              <select className="px-4 py-2 pr-8 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy font-medium cursor-pointer">
                <option>Sort by Date</option>
                <option>Sort by Views</option>
                <option>Sort by Comments</option>
              </select>
            </div>
            <div className="flex border-2 border-brand-burgundy/15 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`w-10 h-10 flex items-center justify-center transition-colors ${
                  viewMode === 'grid' ? 'bg-brand-burgundy text-brand-cream' : 'bg-brand-ivory text-brand-burgundy/80 hover:bg-brand-burgundy/[0.03]'
                }`}
              >
                <i className="ri-grid-line text-xl"></i>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`w-10 h-10 flex items-center justify-center border-l-2 border-brand-burgundy/15 transition-colors ${
                  viewMode === 'list' ? 'bg-brand-burgundy text-brand-cream' : 'bg-brand-ivory text-brand-burgundy/80 hover:bg-brand-burgundy/[0.03]'
                }`}
              >
                <i className="ri-list-check text-xl"></i>
              </button>
            </div>
          </div>
        </div>

        {selectedPosts.length > 0 && (
          <div className="p-4 bg-brand-burgundy/5 border-b border-brand-burgundy/15 flex items-center justify-between">
            <p className="text-brand-burgundy font-semibold">
              {selectedPosts.length} post{selectedPosts.length > 1 ? 's' : ''} selected
            </p>
            <div className="flex items-center space-x-2">
              <button className="px-4 py-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream rounded-lg text-sm font-medium transition-colors whitespace-nowrap">
                Publish
              </button>
              <button className="px-4 py-2 bg-brand-burgundy/80 hover:bg-brand-burgundy text-brand-cream rounded-lg text-sm font-medium transition-colors whitespace-nowrap">
                Draft
              </button>
              <button className="px-4 py-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream rounded-lg text-sm font-medium transition-colors whitespace-nowrap">
                Delete
              </button>
            </div>
          </div>
        )}

        {viewMode === 'grid' ? (
          <div className="p-6 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <div key={post.id} className="border-2 border-brand-burgundy/10 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative">
                  <input
                    type="checkbox"
                    checked={selectedPosts.includes(post.id)}
                    onChange={() => handleSelectPost(post.id)}
                    className="absolute top-3 left-3 w-5 h-5 text-brand-burgundy border-brand-burgundy/15 rounded focus:ring-brand-burgundy/30 cursor-pointer z-10"
                  />
                  <div className="aspect-video bg-brand-burgundy/5 overflow-hidden">
                    <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                  </div>
                  {post.featured && (
                    <span className="absolute top-3 right-3 bg-brand-gold text-brand-burgundy px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap">
                      Featured
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-brand-burgundy">{post.category}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[post.status]}`}>
                      {post.status}
                    </span>
                  </div>
                  <h3 className="font-bold text-brand-burgundy mb-2 line-clamp-2">{post.title}</h3>
                  <p className="text-sm text-brand-burgundy/60 mb-3 line-clamp-2">{post.excerpt}</p>
                  <div className="flex items-center justify-between text-sm text-brand-burgundy/60 mb-4 pb-4 border-b border-brand-burgundy/10">
                    <span className="flex items-center">
                      <i className="ri-eye-line mr-1"></i>
                      {post.views}
                    </span>
                    <span className="flex items-center">
                      <i className="ri-chat-3-line mr-1"></i>
                      {post.comments}
                    </span>
                    <span className="whitespace-nowrap">{post.publishDate}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Link
                      href={`/admin/blog/${post.id}`}
                      className="flex-1 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream py-2 rounded-lg text-sm font-medium text-center transition-colors whitespace-nowrap"
                    >
                      Edit Post
                    </Link>
                    <button className="w-9 h-9 flex items-center justify-center border-2 border-brand-burgundy/15 text-brand-burgundy/80 hover:border-brand-burgundy hover:text-brand-burgundy rounded-lg transition-colors">
                      <i className="ri-eye-line"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-brand-cream border-b border-brand-burgundy/10">
                <tr>
                  <th className="py-4 px-6">
                    <input
                      type="checkbox"
                      checked={selectedPosts.length === posts.length}
                      onChange={handleSelectAll}
                      className="w-4 h-4 text-brand-burgundy border-brand-burgundy/15 rounded focus:ring-brand-burgundy/30 cursor-pointer"
                    />
                  </th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Post</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Author</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Category</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Views</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Comments</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Status</th>
                  <th className="text-left py-4 px-4 text-sm font-semibold text-brand-burgundy/80">Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id} className="border-b border-brand-burgundy/10 hover:bg-brand-burgundy/[0.03] transition-colors">
                    <td className="py-4 px-6">
                      <input
                        type="checkbox"
                        checked={selectedPosts.includes(post.id)}
                        onChange={() => handleSelectPost(post.id)}
                        className="w-4 h-4 text-brand-burgundy border-brand-burgundy/15 rounded focus:ring-brand-burgundy/30 cursor-pointer"
                      />
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-20 h-14 bg-brand-burgundy/5 rounded-lg overflow-hidden">
                          <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <Link href={`/admin/blog/${post.id}`} className="font-semibold text-brand-burgundy hover:text-brand-burgundy">
                            {post.title}
                          </Link>
                          <p className="text-sm text-brand-burgundy/45 mt-1">{post.publishDate}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-brand-burgundy/80">{post.author}</td>
                    <td className="py-4 px-4 text-brand-burgundy/80">{post.category}</td>
                    <td className="py-4 px-4 font-semibold text-brand-burgundy">{post.views}</td>
                    <td className="py-4 px-4 font-semibold text-brand-burgundy">{post.comments}</td>
                    <td className="py-4 px-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${statusColors[post.status]}`}>
                        {post.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-2">
                        <Link
                          href={`/admin/blog/${post.id}`}
                          className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:text-brand-burgundy hover:bg-brand-burgundy/5 rounded-lg transition-colors"
                        >
                          <i className="ri-edit-line text-lg"></i>
                        </Link>
                        <button className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:text-brand-burgundy hover:bg-brand-burgundy/5 rounded-lg transition-colors">
                          <i className="ri-eye-line text-lg"></i>
                        </button>
                        <button className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:text-brand-burgundy/70 hover:bg-brand-burgundy/5 rounded-lg transition-colors">
                          <i className="ri-delete-bin-line text-lg"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-6 border-t border-brand-burgundy/10 flex items-center justify-between">
          <p className="text-brand-burgundy/60">Showing {posts.length} posts</p>
          <div className="flex items-center space-x-2">
            <button className="w-10 h-10 flex items-center justify-center border-2 border-brand-burgundy/15 rounded-lg hover:border-brand-burgundy/30 transition-colors">
              <i className="ri-arrow-left-s-line text-xl text-brand-burgundy/60"></i>
            </button>
            <button className="w-10 h-10 flex items-center justify-center bg-brand-burgundy text-brand-cream font-medium tracking-wide">1</button>
            <button className="w-10 h-10 flex items-center justify-center border-2 border-brand-burgundy/15 rounded-lg hover:border-brand-burgundy/30 transition-colors">
              <i className="ri-arrow-right-s-line text-xl text-brand-burgundy/60"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
