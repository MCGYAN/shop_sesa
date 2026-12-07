'use client';

import Link from 'next/link';
import ImportForm from '@/components/admin/ProductImport/ImportForm';

export default function ImportProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-sm text-brand-burgundy/45">
        <Link href="/admin" className="hover:text-brand-burgundy/80">
          Admin
        </Link>
        <span>/</span>
        <Link href="/admin/products" className="hover:text-brand-burgundy/80">
          Products
        </Link>
        <span>/</span>
        <span className="text-brand-burgundy font-medium">Import</span>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-brand-burgundy">Import Products</h1>
        <p className="mt-1 text-brand-burgundy/60">
          Bulk import products from a CSV file and images (ZIP or separate upload).
        </p>
      </div>

      <ImportForm />
    </div>
  );
}
