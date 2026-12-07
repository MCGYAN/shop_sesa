'use client';

import { useState } from 'react';

export default function CSVGuide() {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-brand-burgundy/10 rounded-lg bg-brand-cream overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium text-brand-burgundy/80 hover:bg-brand-burgundy/5 transition-colors"
      >
        <span>CSV column specification and format guide</span>
        <i className={`ri-arrow-${open ? 'up' : 'down'}-s-line text-lg text-brand-burgundy/45`} />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-0 text-sm text-brand-burgundy/60 space-y-3 border-t border-brand-burgundy/10">
          <p className="pt-3">
            <strong>Required columns:</strong> name, price (in GH₵). SKU and slug are auto-generated.
          </p>
          <p>
            <strong>Optional:</strong> description (plain text, ~500 chars), category (must match an active category),
            compare_at_price (must be higher than price), quantity, moq, status (Active / Draft / Archived),
            featured (true/false), seo_title, seo_description, keywords (comma-separated → tags),
            low_stock_threshold, preorder_shipping, images (semicolon-separated filenames in images/ folder).
          </p>
          <p>
            <strong>Variants (Color × Size):</strong> Repeat the product on multiple rows with the same name and set
            variant_color, variant_color_hex (e.g. #000000), variant_size (e.g. S, M, L), variant_price, variant_stock.
            Preset colors (Black, White, Red, Navy, etc.) get hex auto-filled if variant_color_hex is omitted.
          </p>
          <p>
            <strong>ZIP structure:</strong> Place products.csv at the root and put images in an images/ folder.
            Reference filenames in the images column (e.g. front.jpg;side.jpg).
          </p>
        </div>
      )}
    </div>
  );
}
