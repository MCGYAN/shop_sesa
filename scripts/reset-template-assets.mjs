import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

const svg = (label, fill, textFill = '#64748b', w = 600, h = 200) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
      <rect width="${w}" height="${h}" fill="${fill}" rx="12"/>
      <text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle"
        font-family="Georgia, serif" font-size="${Math.round(Math.min(w, h) * 0.12)}" fill="${textFill}">${label}</text>
    </svg>`
  );

const solid = (w, h, color) =>
  sharp({
    create: { width: w, height: h, channels: 3, background: color },
  });

ensureDir('public/categories');
ensureDir('public/products');

await solid(1600, 1067, { r: 239, g: 246, b: 255 }).jpeg({ quality: 85 }).toFile('public/hero.jpg');

await sharp(svg('YOUR_LOGO', '#f1f5f9')).png().toFile('public/logo.png');
await sharp(svg('YOUR_LOGO', '#f1f5f9')).png().toFile('public/logo-header.png');
await sharp(svg('YOUR_LOGO', '#1e293b', '#94a3b8')).png().toFile('public/logo-footer.png');
await sharp(svg('YOUR_LOGO', '#f1f5f9')).png().toFile('public/logo-mark.png');
await sharp(svg('YOUR_LOGO', '#eff6ff', '#64748b', 1200, 630))
  .png()
  .toFile('public/og-image.png');

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="64" viewBox="0 0 240 64">
  <rect width="240" height="64" rx="8" fill="#f1f5f9"/>
  <text x="120" y="38" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#64748b">YOUR_LOGO</text>
</svg>`;
fs.writeFileSync('public/logo.svg', logoSvg);

const icon = (size, label) =>
  sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
        <rect width="${size}" height="${size}" fill="#1e293b"/>
        <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
          font-family="Georgia, serif" font-size="${Math.round(size * 0.28)}" fill="#f8fafc">${label}</text>
      </svg>`
    )
  ).png();

await icon(180, 'YS').toFile('public/apple-touch-icon.png');
await icon(192, 'YS').toFile('public/icon-192.png');
await icon(512, 'YS').toFile('public/icon-512.png');
await icon(32, 'YS').toFile('public/favicon.png');

const categoryLabels = [
  ['category-one', 'Category One'],
  ['category-two', 'Category Two'],
  ['category-three', 'Category Three'],
  ['category-four', 'Category Four'],
];
for (const [slug, label] of categoryLabels) {
  await sharp(svg(label, '#e2e8f0', '#475569', 800, 1000))
    .jpeg({ quality: 85 })
    .toFile(`public/categories/${slug}.jpg`);
}

const productLabels = [
  ['sample-product-one', 'Product One'],
  ['sample-product-two', 'Product Two'],
  ['sample-product-three', 'Product Three'],
  ['sample-product-four', 'Product Four'],
];
for (const [slug, label] of productLabels) {
  await sharp(svg(label, '#f1f5f9', '#64748b', 900, 1100))
    .jpeg({ quality: 85 })
    .toFile(`public/products/${slug}.jpg`);
}

const removeIfExists = (p) => {
  if (fs.existsSync(p)) fs.unlinkSync(p);
};

[
  'public/logo-source.png',
  'public/hero.png',
  'public/hero-1.jpg',
  'public/hero-2.jpg',
  'public/hero-3.jpg',
  'public/category-waist-trainers.jpg',
  'public/category-bbl-corsets.jpg',
  'public/category-seamless-shapewear.jpg',
  'public/category-bodysuits-fajas.jpg',
  'public/product-classic-hourglass-waist-trainer.jpg',
  'public/product-curve-lift-bbl-corset.jpg',
  'public/product-seamless-sculpt-bodysuit.jpg',
  'public/product-full-body-faja-shaper.jpg',
  'public/products/sofia-satin-slip-dress.jpg',
  'public/products/bella-ribbed-halter-neck-top.jpg',
  'public/products/elena-ruched-midi-dress.jpg',
  'public/products/milan-lounge-co-ord-set.jpg',
  'public/products/mocha-milkmaid-square-neck-top.jpg',
  'public/categories/two-piece-sets.jpg',
  'public/categories/dresses.jpg',
  'public/categories/new-arrivals.jpg',
  'public/categories/tops.jpg',
].forEach(removeIfExists);

const brandScript = 'scripts/process-shapewearboss-assets.mjs';
if (fs.existsSync(brandScript)) fs.unlinkSync(brandScript);

console.log('placeholder brand assets ready');
