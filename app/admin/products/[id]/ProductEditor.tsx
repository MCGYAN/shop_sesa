'use client';

import { SITE_NAME, SITE_TAGLINE, LOGO_PATH, CONTACT_EMAIL, CONTACT_PHONE, BUSINESS_ADDRESS, SOCIAL_INSTAGRAM, SOCIAL_TIKTOK, CATALOG_PDF_PREFIX, OG_IMAGE_PATH, HERO_IMAGE_PATH, DEFAULT_PRODUCT_BRAND } from '@/lib/site-brand';
import Link from 'next/link';
import { useState } from 'react';

export default function ProductEditor({ productId }: { productId: string }) {
  const [productName, setProductName] = useState('Premium Leather Crossbody Bag');
  const [category, setCategory] = useState('Bags & Accessories');
  const [price, setPrice] = useState('289.00');
  const [comparePrice, setComparePrice] = useState('349.00');
  const [sku, setSku] = useState('LCB-FG-001');
  const [stock, setStock] = useState('15');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [description, setDescription] = useState('Crafted from premium full-grain leather, this sophisticated crossbody bag combines timeless elegance with modern functionality. Features adjustable strap, secure zip closure, and multiple interior pockets.');
  const [status, setStatus] = useState('Active');
  const [featured, setFeatured] = useState(true);
  const [activeTab, setActiveTab] = useState('general');

  const variants = [
    { id: 1, name: 'Forest Green', sku: 'LCB-FG-001', price: 289.00, stock: 15 },
    { id: 2, name: 'Charcoal Black', sku: 'LCB-CB-002', price: 289.00, stock: 8 },
    { id: 3, name: 'Cognac Brown', sku: 'LCB-CG-003', price: 299.00, stock: 12 }
  ];

  const images = [
    'https://readdy.ai/api/search-image?query=elegant%20premium%20leather%20crossbody%20bag%20in%20deep%20forest%20green%20color%20front%20view%20on%20clean%20white%20studio%20background&width=400&height=400&seq=editprod1&orientation=squarish',
    'https://readdy.ai/api/search-image?query=elegant%20premium%20leather%20crossbody%20bag%20side%20detail%20view%20showing%20texture%20on%20white%20background&width=400&height=400&seq=editprod2&orientation=squarish',
    'https://readdy.ai/api/search-image?query=elegant%20premium%20leather%20crossbody%20bag%20interior%20compartment%20view%20on%20white%20background&width=400&height=400&seq=editprod3&orientation=squarish',
    'https://readdy.ai/api/search-image?query=elegant%20premium%20leather%20crossbody%20bag%20lifestyle%20shot%20with%20model%20on%20white%20background&width=400&height=400&seq=editprod4&orientation=squarish'
  ];

  const tabs = [
    { id: 'general', label: 'General', icon: 'ri-information-line' },
    { id: 'pricing', label: 'Pricing & Inventory', icon: 'ri-price-tag-3-line' },
    { id: 'variants', label: 'Variants', icon: 'ri-layout-grid-line' },
    { id: 'images', label: 'Images', icon: 'ri-image-line' },
    { id: 'seo', label: 'SEO', icon: 'ri-search-line' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/products"
            className="w-10 h-10 flex items-center justify-center border-2 border-brand-burgundy/15 rounded-lg hover:border-brand-burgundy/30 transition-colors"
          >
            <i className="ri-arrow-left-line text-xl text-brand-burgundy/80"></i>
          </Link>
          <div>
            <h1 className="font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light">Edit Product</h1>
            <p className="text-brand-burgundy/60 mt-1">Update product information and settings</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button className="px-6 py-3 border-2 border-brand-burgundy/15 text-brand-burgundy/80 rounded-lg hover:border-brand-burgundy/30 transition-colors font-semibold whitespace-nowrap cursor-pointer">
            <i className="ri-eye-line mr-2"></i>
            Preview
          </button>
          <button className="px-6 py-3 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream font-medium tracking-wide transition-colors whitespace-nowrap cursor-pointer">
            <i className="ri-save-line mr-2"></i>
            Save Changes
          </button>
        </div>
      </div>

      <div className="bg-brand-ivory border border-brand-burgundy/10 overflow-hidden">
        <div className="border-b border-brand-burgundy/10 overflow-x-auto">
          <div className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 font-semibold whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-brand-burgundy text-brand-burgundy bg-brand-burgundy/5'
                    : 'border-transparent text-brand-burgundy/60 hover:text-brand-burgundy hover:bg-brand-burgundy/[0.03]'
                }`}
              >
                <i className={`${tab.icon} text-xl`}></i>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-8">
          {activeTab === 'general' && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                  Product Name *
                </label>
                <input
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy"
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  maxLength={500}
                  className="w-full px-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy resize-none"
                  placeholder="Describe your product..."
                />
                <p className="text-sm text-brand-burgundy/45 mt-2">{description.length}/500 characters</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 pr-8 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy cursor-pointer"
                  >
                    <option>Bags & Accessories</option>
                    <option>Home Decor</option>
                    <option>Textiles</option>
                    <option>Lighting</option>
                    <option>Wall Art</option>
                    <option>Kitchen & Dining</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-4 py-3 pr-8 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy cursor-pointer"
                  >
                    <option>Active</option>
                    <option>Draft</option>
                    <option>Archived</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-5 h-5 text-brand-burgundy border-brand-burgundy/15 rounded focus:ring-brand-burgundy/30 cursor-pointer"
                />
                <label className="text-brand-burgundy font-medium">
                  Feature this product on homepage
                </label>
              </div>
            </div>
          )}

          {activeTab === 'pricing' && (
            <div className="space-y-6 max-w-3xl">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                    Price (GH₵) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-burgundy/60 font-semibold">GH₵</span>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full pl-16 pr-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy"
                      step="0.01"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                    Compare at Price (GH₵)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-burgundy/60 font-semibold">GH₵</span>
                    <input
                      type="number"
                      value={comparePrice}
                      onChange={(e) => setComparePrice(e.target.value)}
                      className="w-full pl-16 pr-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy"
                      step="0.01"
                    />
                  </div>
                  <p className="text-sm text-brand-burgundy/45 mt-2">Show original price for comparison</p>
                </div>
              </div>

              <div className="p-4 bg-brand-burgundy/5 border border-brand-burgundy/15 rounded-lg">
                <p className="text-brand-burgundy font-semibold mb-1">Discount Calculation</p>
                <p className="text-brand-burgundy">
                  Savings: GH₵ {(parseFloat(comparePrice) - parseFloat(price)).toFixed(2)} 
                  <span className="ml-2">
                    ({(((parseFloat(comparePrice) - parseFloat(price)) / parseFloat(comparePrice)) * 100).toFixed(0)}% off)
                  </span>
                </p>
              </div>

              <div className="pt-6 border-t border-brand-burgundy/10">
                <h3 className="text-lg font-bold text-brand-burgundy mb-4">Inventory</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                      SKU *
                    </label>
                    <input
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy font-mono"
                      placeholder="PROD-SKU-001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                      Stock Quantity *
                    </label>
                    <input
                      type="number"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full px-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                    Low Stock Threshold
                  </label>
                  <input
                    type="number"
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy"
                  />
                  <p className="text-sm text-brand-burgundy/45 mt-2">Get notified when stock falls below this number</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'variants' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-brand-burgundy">Product Variants</h3>
                  <p className="text-brand-burgundy/60 mt-1">Manage different versions of this product</p>
                </div>
                <button className="px-4 py-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream font-medium tracking-wide transition-colors whitespace-nowrap cursor-pointer">
                  <i className="ri-add-line mr-2"></i>
                  Add Variant
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-brand-cream border-b border-brand-burgundy/10">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-brand-burgundy/80">Variant Name</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-brand-burgundy/80">SKU</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-brand-burgundy/80">Price</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-brand-burgundy/80">Stock</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-brand-burgundy/80">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {variants.map((variant) => (
                      <tr key={variant.id} className="border-b border-brand-burgundy/10">
                        <td className="py-4 px-4">
                          <input
                            type="text"
                            defaultValue={variant.name}
                            className="w-full px-3 py-2 border-2 border-brand-burgundy/15 rounded-lg text-sm"
                          />
                        </td>
                        <td className="py-4 px-4">
                          <input
                            type="text"
                            defaultValue={variant.sku}
                            className="w-full px-3 py-2 border-2 border-brand-burgundy/15 rounded-lg text-sm font-mono"
                          />
                        </td>
                        <td className="py-4 px-4">
                          <input
                            type="number"
                            defaultValue={variant.price}
                            className="w-full px-3 py-2 border-2 border-brand-burgundy/15 rounded-lg text-sm"
                            step="0.01"
                          />
                        </td>
                        <td className="py-4 px-4">
                          <input
                            type="number"
                            defaultValue={variant.stock}
                            className="w-full px-3 py-2 border-2 border-brand-burgundy/15 rounded-lg text-sm"
                          />
                        </td>
                        <td className="py-4 px-4">
                          <button className="w-8 h-8 flex items-center justify-center text-brand-burgundy/60 hover:text-brand-burgundy/70 hover:bg-brand-burgundy/5 rounded-lg transition-colors cursor-pointer">
                            <i className="ri-delete-bin-line text-lg"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'images' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-brand-burgundy mb-1">Product Images</h3>
                <p className="text-brand-burgundy/60">Add up to 10 images. First image will be the primary image.</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <div className="aspect-square bg-brand-burgundy/5 rounded-xl overflow-hidden border-2 border-brand-burgundy/10">
                      <img src={image} alt={`Product ${index + 1}`} className="w-full h-full object-cover" />
                    </div>
                    {index === 0 && (
                      <span className="absolute top-2 left-2 bg-brand-burgundy text-brand-cream px-2 py-1 rounded text-xs font-semibold whitespace-nowrap">
                        Primary
                      </span>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2 rounded-xl">
                      <button className="w-9 h-9 flex items-center justify-center bg-brand-ivory text-brand-burgundy rounded-lg hover:bg-brand-burgundy/5 transition-colors cursor-pointer">
                        <i className="ri-eye-line"></i>
                      </button>
                      <button className="w-9 h-9 flex items-center justify-center bg-brand-ivory text-brand-burgundy/65 rounded-lg hover:bg-brand-burgundy/5 transition-colors cursor-pointer">
                        <i className="ri-delete-bin-line"></i>
                      </button>
                    </div>
                  </div>
                ))}
                
                <button className="aspect-square border-2 border-dashed border-brand-burgundy/15 rounded-xl hover:border-brand-burgundy hover:bg-brand-burgundy/5 transition-colors flex flex-col items-center justify-center space-y-2 text-brand-burgundy/60 hover:text-brand-burgundy cursor-pointer">
                  <i className="ri-upload-2-line text-3xl"></i>
                  <span className="text-sm font-semibold">Upload Image</span>
                </button>
              </div>

              <div className="p-4 bg-brand-cream border border-brand-burgundy/10 rounded-lg">
                <p className="text-sm text-brand-burgundy/80">
                  <strong>Image Guidelines:</strong> Use high-quality images (min 1000x1000px), white or neutral backgrounds work best. 
                  Supported formats: JPG, JPEG, PNG, WebP (max 5MB each). On Mac: if photos look greyed out, export as JPEG from Preview first.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h3 className="text-lg font-bold text-brand-burgundy mb-1">Search Engine Optimization</h3>
                <p className="text-brand-burgundy/60">Optimize how this product appears in search results</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                  Page Title
                </label>
                <input
                  type="text"
                  defaultValue="Premium Leather Crossbody Bag - Elegant & Functional"
                  className="w-full px-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy"
                />
                <p className="text-sm text-brand-burgundy/45 mt-2">60 characters recommended</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                  Meta Description
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  defaultValue="Quality product sourced and inspected for durability and style. Available for retail and wholesale orders."
                  className="w-full px-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy resize-none"
                />
                <p className="text-sm text-brand-burgundy/45 mt-2">160 characters recommended</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                  URL Slug
                </label>
                <div className="flex items-center">
                  <span className="text-brand-burgundy/60 bg-brand-burgundy/5 px-4 py-3 border-2 border-r-0 border-brand-burgundy/15 rounded-l-lg">
                    example.com/product/
                  </span>
                  <input
                    type="text"
                    defaultValue="premium-leather-crossbody-bag"
                    className="flex-1 px-4 py-3 border-2 border-brand-burgundy/15 rounded-r-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-brand-burgundy mb-2">
                  Keywords
                </label>
                <input
                  type="text"
                  defaultValue="SITE_NAME, online store, BUSINESS_ADDRESS"
                  className="w-full px-4 py-3 border-2 border-brand-burgundy/15 rounded-lg focus:outline-none focus:border-brand-burgundy/40 focus:border-brand-burgundy"
                />
                <p className="text-sm text-brand-burgundy/45 mt-2">Separate keywords with commas</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
