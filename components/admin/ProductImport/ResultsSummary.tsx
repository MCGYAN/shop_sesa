'use client';

import Link from 'next/link';

export interface ImportSummary {
  totalRows: number;
  productsCreated: number;
  variantsCreated: number;
  imagesUploaded: number;
  errors: number;
  warnings: number;
  skipped: number;
  duration: string;
}

export interface ImportError {
  row: number;
  field: string;
  message: string;
}

interface ResultsSummaryProps {
  summary: ImportSummary;
  errors: ImportError[];
  warnings: ImportError[];
  onImportMore: () => void;
}

export default function ResultsSummary({ summary, errors, warnings, onImportMore }: ResultsSummaryProps) {
  const errorCsv =
    errors.length > 0
      ? 'Row,Field,Message\n' +
        errors.map((e) => `${e.row},${e.field},${(e.message ?? '').replace(/"/g, '""')}`).join('\n')
      : '';

  return (
    <div className="border border-brand-burgundy/10 rounded-xl bg-brand-ivory shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-brand-burgundy/10">
        <h3 className="text-lg font-semibold text-brand-burgundy">Import complete</h3>
      </div>
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-2xl font-bold text-brand-burgundy">{summary.productsCreated}</p>
            <p className="text-sm text-brand-burgundy">Products created</p>
          </div>
          <div className="bg-brand-burgundy/5 rounded-lg p-4">
            <p className="text-2xl font-bold text-brand-burgundy">{summary.imagesUploaded}</p>
            <p className="text-sm text-brand-burgundy">Images uploaded</p>
          </div>
          <div className="bg-indigo-50 rounded-lg p-4">
            <p className="text-2xl font-bold text-indigo-700">{summary.variantsCreated}</p>
            <p className="text-sm text-indigo-600">Variants created</p>
          </div>
          <div className="bg-brand-burgundy/5 rounded-lg p-4">
            <p className="text-2xl font-bold text-brand-burgundy/70">{summary.errors}</p>
            <p className="text-sm text-brand-burgundy/65">Errors</p>
          </div>
          <div className="bg-brand-gold/10 rounded-lg p-4">
            <p className="text-2xl font-bold text-brand-gold">{summary.warnings}</p>
            <p className="text-sm text-brand-gold">Warnings</p>
          </div>
          <div className="bg-brand-cream rounded-lg p-4">
            <p className="text-2xl font-bold text-brand-burgundy/80">{summary.skipped}</p>
            <p className="text-sm text-brand-burgundy/60">Skipped</p>
          </div>
        </div>

        {errors.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-brand-burgundy">Errors</h4>
              {errorCsv && (
                <a
                  href={`data:text/csv;charset=utf-8,${encodeURIComponent(errorCsv)}`}
                  download="import-errors.csv"
                  className="text-sm text-brand-burgundy hover:underline"
                >
                  Download error report
                </a>
              )}
            </div>
            <ul className="max-h-40 overflow-y-auto text-sm text-brand-burgundy/70 space-y-1 border border-brand-burgundy/15 rounded-lg p-3 bg-brand-burgundy/5">
              {errors.slice(0, 20).map((e, i) => (
                <li key={i}>
                  Row {e.row}: {e.field}, {e.message}
                </li>
              ))}
              {errors.length > 20 && (
                <li className="text-brand-burgundy/45">… and {errors.length - 20} more (see download)</li>
              )}
            </ul>
          </div>
        )}

        {warnings.length > 0 && (
          <div>
            <h4 className="font-medium text-brand-burgundy mb-2">Warnings</h4>
            <ul className="max-h-32 overflow-y-auto text-sm text-brand-gold space-y-1 border border-brand-gold/20 rounded-lg p-3 bg-brand-gold/10">
              {warnings.slice(0, 10).map((e, i) => (
                <li key={i}>
                  Row {e.row}: {e.field}, {e.message}
                </li>
              ))}
              {warnings.length > 10 && (
                <li className="text-brand-burgundy/45">… and {warnings.length - 10} more</li>
              )}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-2 px-4 py-2 bg-brand-burgundy text-brand-cream rounded-lg hover:bg-brand-burgundy transition-colors"
          >
            <i className="ri-list-check-2" />
            View Products
          </Link>
          <button
            type="button"
            onClick={onImportMore}
            className="inline-flex items-center gap-2 px-4 py-2 border border-brand-burgundy/15 text-brand-burgundy/80 rounded-lg hover:bg-brand-burgundy/[0.03] transition-colors"
          >
            <i className="ri-upload-2-line" />
            Import More
          </button>
        </div>
      </div>
    </div>
  );
}
