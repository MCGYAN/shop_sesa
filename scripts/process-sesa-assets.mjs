import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const ASSETS = path.resolve(
  process.env.USERPROFILE || process.env.HOME || '',
  '.cursor/projects/c-Users-user-Desktop-demos-sesa/assets'
);

const files = {
  logo: '77c5f173-82c6-4720-adba-bc6cbb23ee4a-3b4030db-7d4a-4cad-9338-396c263c64e3.png',
  packaging: 'ChatGPT_Image_Nov_22__2026__03_15_46_PM-4da89722-db9f-48d9-ad9c-d954b0859681.png',
  bag: 'ChatGPT_Image_Nov_22__2026__03_15_41_PM-1fd5747b-4735-49c5-9acb-ca74ed502e64.jpg',
  sage: '8427d1869177d211e0c49403bad16e5e-5e91e1f1-f2ed-400d-a9bb-6d951a2c83bf.jpg',
  espresso: 'cf1b731015157bd00a92cbf35da7a11a-6a958256-5a97-4a40-bfc4-bc2dcbb500b5.jpg',
  loungeBrown: '0a537c8151b6cb623b60b2604e431421-ca2f0d0c-cbbd-4242-b16e-323587e0e81c.jpg',
  blushPj: '225348fdd3e11e7183f2cd89c0a995f4-94cee6e7-8ba1-4ce8-bcbd-eef0cb206316.jpg',
  choco: 'ChatGPT_Image_Nov_22__2026__03_15_27_PM-0e33ce05-c0f3-48e4-80c5-4b84d0c660ac.jpg',
  chocoAlt: 'ChatGPT_Image_Nov_22__2026__03_15_35_PM-74866294-953e-4fb1-9b30-417d7cd63ae1.png',
  ruby: 'adef3fadc461af9c47c30fc36e8ca6ac-faad5936-b81b-414d-9a19-da4f1c34781b.jpg',
};

function src(key) {
  const p = path.join(ASSETS, files[key]);
  if (!fs.existsSync(p)) throw new Error(`Missing asset: ${p}`);
  return p;
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

ensureDir('public/categories');
ensureDir('public/products');

const logoSrc = src('logo');
fs.copyFileSync(logoSrc, 'public/logo-source.png');

await sharp(logoSrc).png().toFile('public/logo.png');
await sharp(logoSrc).png().toFile('public/logo-header.png');
await sharp(logoSrc).png().toFile('public/logo-footer.png');
await sharp(logoSrc).png().toFile('public/logo-mark.png');

await sharp(logoSrc)
  .resize(1200, 630, { fit: 'contain', background: '#000000' })
  .png()
  .toFile('public/og-image.png');

async function squareIcon(size, out) {
  await sharp(logoSrc)
    .resize(size, size, { fit: 'contain', background: '#000000' })
    .png()
    .toFile(out);
}

await squareIcon(180, 'public/apple-touch-icon.png');
await squareIcon(192, 'public/icon-192.png');
await squareIcon(512, 'public/icon-512.png');
await squareIcon(32, 'public/favicon.png');

const jpeg = async (from, out, w = 1600) => {
  await sharp(from).resize({ width: w, withoutEnlargement: true }).jpeg({ quality: 88 }).toFile(out);
};

await jpeg(src('sage'), 'public/hero-1.jpg');
await jpeg(src('loungeBrown'), 'public/hero-2.jpg');
await jpeg(src('packaging'), 'public/hero-3.jpg', 1200);
await jpeg(src('sage'), 'public/hero.jpg');

await jpeg(src('espresso'), 'public/categories/activewear.jpg', 900);
await jpeg(src('choco'), 'public/categories/athleisure.jpg', 900);
await jpeg(src('blushPj'), 'public/categories/loungewear.jpg', 900);
await jpeg(src('ruby'), 'public/categories/new-arrivals.jpg', 900);

await jpeg(src('choco'), 'public/products/choco-swirl-set.jpg', 1000);
await jpeg(src('espresso'), 'public/products/espresso-sculpt-set.jpg', 1000);
await jpeg(src('sage'), 'public/products/sage-second-skin-set.jpg', 1000);
await jpeg(src('blushPj'), 'public/products/blush-stripe-lounge-set.jpg', 1000);

// Clean template placeholders if present
for (const f of [
  'public/categories/category-one.jpg',
  'public/categories/category-two.jpg',
  'public/categories/category-three.jpg',
  'public/categories/category-four.jpg',
  'public/products/sample-product-one.jpg',
  'public/products/sample-product-two.jpg',
  'public/products/sample-product-three.jpg',
  'public/products/sample-product-four.jpg',
  'public/logo.svg',
]) {
  if (fs.existsSync(f)) fs.unlinkSync(f);
}

console.log('SESA brand assets ready');
