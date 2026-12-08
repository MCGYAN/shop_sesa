'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  adminPage,
  adminPageHeader,
  adminEyebrow,
  adminTitle,
  adminSubtitle,
  adminCard,
  adminStatCard,
  adminStatLabel,
  adminStatValue,
  adminStatIcon,
  adminBtnPrimary,
  adminBtnSecondary,
  adminBtnGhost,
  adminInput,
  adminTableHead,
  adminBadge,
  adminSegment,
  adminSegmentBtn,
} from '@/components/admin/ui-classes';

export default function InventoryManagementPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [showImportModal, setShowImportModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select(`
          id,
          name,
          sku,
          price,
          quantity,
          categories(name)
        `)
        .order('name');

      if (error) throw error;

      if (data) {
        const mapped = data.map((p: any) => {
          const stock = p.quantity || 0;
          let status = 'good';
          if (stock === 0) status = 'out';
          else if (stock < 10) status = 'low';

          // products.category_id → categories is many-to-one: object, not array
          const categoryData = p.categories as { name: string } | { name: string }[] | null;
          const categoryName = Array.isArray(categoryData)
            ? categoryData[0]?.name
            : categoryData?.name;
          return {
            id: p.id,
            name: p.name,
            sku: p.sku || 'N/A',
            category: categoryName || 'Uncategorized',
            currentStock: stock,
            reorderLevel: 10,
            reorderQuantity: 50,
            price: p.price || 0,
            cost: 0,
            status,
            supplier: 'Standard Supplier',
          };
        });
        setProducts(mapped);
      }
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      stockFilter === 'all' ||
      (stockFilter === 'low' && product.status === 'low') ||
      (stockFilter === 'out' && product.status === 'out') ||
      (stockFilter === 'good' && product.status === 'good');
    return matchesSearch && matchesFilter;
  });

  const lowStockCount = products.filter((p) => p.status === 'low').length;
  const outOfStockCount = products.filter((p) => p.status === 'out').length;
  const totalValue = products.reduce((sum, p) => sum + p.currentStock * p.price, 0);

  const toggleProductSelection = (id: string) => {
    setSelectedProducts((prev) =>
      prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
    );
  };

  const toggleAllProducts = () => {
    if (selectedProducts.length === filteredProducts.length) {
      setSelectedProducts([]);
    } else {
      setSelectedProducts(filteredProducts.map((p) => p.id));
    }
  };

  const handleBulkRestock = () => {
    alert('Bulk restock feature coming soon (requires backend logic).');
    setSelectedProducts([]);
  };

  const handleExportCSV = () => {
    const csvData = [
      ['SKU', 'Product Name', 'Category', 'Current Stock', 'Price', 'Status'],
      ...products.map((p) => [
        p.sku,
        p.name,
        p.category,
        p.currentStock.toString(),
        p.price.toFixed(2),
        p.status,
      ]),
    ];

    const csvContent = csvData.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    setShowExportModal(false);
  };

  const statusBadge = (status: string) => {
    if (status === 'good') {
      return (
        <span className={adminBadge.default}>
          <i className="ri-checkbox-circle-line" />
          In Stock
        </span>
      );
    }
    if (status === 'low') {
      return (
        <span className={adminBadge.gold}>
          <i className="ri-error-warning-line" />
          Low Stock
        </span>
      );
    }
    return (
      <span className={adminBadge.muted}>
        <i className="ri-forbid-line" />
        Out of Stock
      </span>
    );
  };

  return (
    <div className={adminPage}>
      <div className={adminPageHeader}>
        <div>
          <p className={adminEyebrow}>Catalogue</p>
          <h1 className={adminTitle}>Inventory</h1>
          <p className={adminSubtitle}>
            Track stock levels, manage reorders, and keep the floor ready.
          </p>
        </div>
        <Link href="/admin" className={adminBtnPrimary}>
          Back to Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className={adminStatCard}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className={adminStatLabel}>Total Products</p>
              <p className={adminStatValue}>{products.length}</p>
            </div>
            <div className={adminStatIcon}>
              <i className="ri-stack-line text-lg" />
            </div>
          </div>
        </div>

        <div className={adminStatCard}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className={adminStatLabel}>Low Stock</p>
              <p className={`${adminStatValue} text-brand-gold`}>{lowStockCount}</p>
            </div>
            <div className="w-10 h-10 flex items-center justify-center bg-brand-gold/15 text-brand-gold">
              <i className="ri-error-warning-line text-lg" />
            </div>
          </div>
        </div>

        <div className={adminStatCard}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className={adminStatLabel}>Out of Stock</p>
              <p className={`${adminStatValue} text-brand-burgundy/55`}>{outOfStockCount}</p>
            </div>
            <div className="w-10 h-10 flex items-center justify-center bg-brand-burgundy/5 text-brand-burgundy/55">
              <i className="ri-forbid-line text-lg" />
            </div>
          </div>
        </div>

        <div className={adminStatCard}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className={adminStatLabel}>Retail Value</p>
              <p className={adminStatValue}>
                GH₵{totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div className={adminStatIcon}>
              <i className="ri-money-dollar-circle-line text-lg" />
            </div>
          </div>
        </div>
      </div>

      <div className={`${adminCard} p-5 md:p-6`}>
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="flex-1 max-w-md relative">
            <i className="ri-search-line absolute left-4 top-1/2 -translate-y-1/2 text-brand-burgundy/35 text-lg" />
            <input
              type="text"
              placeholder="Search by product name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`${adminInput} pl-11`}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className={adminSegment}>
              {(['all', 'low', 'out', 'good'] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setStockFilter(filter)}
                  className={adminSegmentBtn(stockFilter === filter)}
                >
                  {filter === 'all' && 'All'}
                  {filter === 'low' && 'Low Stock'}
                  {filter === 'out' && 'Out (0)'}
                  {filter === 'good' && 'In Stock'}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowImportModal(true)}
              className={adminBtnPrimary}
            >
              <i className="ri-upload-line" />
              Import CSV
            </button>

            <button
              type="button"
              onClick={() => {
                setShowExportModal(true);
                handleExportCSV();
              }}
              className={adminBtnSecondary}
            >
              <i className="ri-download-line" />
              Export
            </button>
          </div>
        </div>

        {selectedProducts.length > 0 && (
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-brand-burgundy/10 bg-brand-burgundy/[0.03]">
            <p className="text-[11px] uppercase tracking-[0.16em] text-brand-burgundy font-medium">
              {selectedProducts.length} product{selectedProducts.length > 1 ? 's' : ''} selected
            </p>
            <div className="flex items-center gap-3">
              <button type="button" onClick={handleBulkRestock} className={adminBtnPrimary}>
                Bulk Restock
              </button>
              <button
                type="button"
                onClick={() => setSelectedProducts([])}
                className={adminBtnGhost}
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={`${adminCard} overflow-hidden`}>
        <div className="overflow-x-auto admin-mobile-scroll -mx-1 px-1">
          <table className="w-full">
            <thead>
              <tr className={adminTableHead}>
                <th className="px-4 py-3.5 text-left">
                  <input
                    type="checkbox"
                    checked={
                      selectedProducts.length === filteredProducts.length &&
                      filteredProducts.length > 0
                    }
                    onChange={toggleAllProducts}
                    className="w-4 h-4 accent-brand-burgundy cursor-pointer"
                  />
                </th>
                {['Product', 'SKU', 'Category', 'Stock', 'Retail Value', 'Status', 'Actions'].map(
                  (h) => (
                    <th key={h} className="px-4 py-3.5 text-left">
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="p-12 text-center text-[11px] uppercase tracking-[0.28em] text-brand-burgundy/40"
                  >
                    Loading inventory
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="p-12 text-center text-[11px] uppercase tracking-[0.28em] text-brand-burgundy/40"
                  >
                    No products found
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="border-t border-brand-burgundy/5 hover:bg-brand-burgundy/[0.02] transition-colors"
                  >
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(product.id)}
                        onChange={() => toggleProductSelection(product.id)}
                        className="w-4 h-4 accent-brand-burgundy cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm text-brand-burgundy font-medium">{product.name}</p>
                      <p className="text-[11px] text-brand-burgundy/40 mt-0.5">{product.supplier}</p>
                    </td>
                    <td className="px-4 py-4 text-sm text-brand-burgundy/70">{product.sku}</td>
                    <td className="px-4 py-4 text-sm text-brand-burgundy/70">{product.category}</td>
                    <td className="px-4 py-4 text-sm text-brand-burgundy font-medium">
                      {product.currentStock}
                    </td>
                    <td className="px-4 py-4 text-sm text-brand-burgundy font-medium">
                      GH₵{(product.currentStock * product.price).toFixed(2)}
                    </td>
                    <td className="px-4 py-4">{statusBadge(product.status)}</td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="w-8 h-8 flex items-center justify-center text-brand-burgundy/50 hover:text-brand-burgundy transition-colors"
                          title="Edit"
                        >
                          <i className="ri-edit-line text-lg" />
                        </Link>
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="w-8 h-8 flex items-center justify-center text-brand-burgundy/50 hover:text-brand-burgundy transition-colors"
                          title="View"
                        >
                          <i className="ri-eye-line text-lg" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-burgundy/30 backdrop-blur-sm">
          <div className={`${adminCard} w-full max-w-md p-6`}>
            <p className={adminEyebrow}>Import</p>
            <h2 className="font-serif text-2xl text-brand-burgundy italic font-light mb-3">
              CSV Import
            </h2>
            <p className="text-sm text-brand-burgundy/55 mb-6">
              Use Products → Import for the full catalogue CSV workflow.
            </p>
            <div className="flex gap-3">
              <Link href="/admin/products/import" className={adminBtnPrimary}>
                Open Import
              </Link>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className={adminBtnSecondary}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
