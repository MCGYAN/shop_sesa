/**
 * Generate a complete RealFavicon-style package from the existing SESA brand mark.
 * Source: public/icon-512.png (gold mark + wordmark on black).
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import pngToIco from 'png-to-ico';

const root = process.cwd();
const sourcePath = path.join(root, 'public', 'icon-512.png');
const outDir = path.join(root, 'public', 'favicon');
const publicDir = path.join(root, 'public');
const appDir = path.join(root, 'app');

async function ensureDir(dir) {
  await fs.promises.mkdir(dir, { recursive: true });
}

async function makePng(input, size, outPath, { paddingRatio = 0.08 } = {}) {
  const pad = Math.round(size * paddingRatio);
  const inner = Math.max(1, size - pad * 2);
  const resized = await sharp(input)
    .resize(inner, inner, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 1 },
    })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 1 },
    },
  })
    .composite([{ input: resized, gravity: 'centre' }])
    .png({ compressionLevel: 9 })
    .toFile(outPath);
}

async function main() {
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing source: ${sourcePath}`);
  }

  await ensureDir(outDir);

  // Trim near-white / transparent borders from source if present
  const trimmed = await sharp(sourcePath)
    .trim({ threshold: 8 })
    .png()
    .toBuffer();

  const sizes = [
    { name: 'favicon-16x16.png', size: 16, pad: 0.06 },
    { name: 'favicon-32x32.png', size: 32, pad: 0.06 },
    { name: 'favicon-48x48.png', size: 48, pad: 0.06 },
    { name: 'apple-touch-icon.png', size: 180, pad: 0.08 },
    { name: 'android-chrome-192x192.png', size: 192, pad: 0.08 },
    { name: 'android-chrome-512x512.png', size: 512, pad: 0.08 },
  ];

  for (const item of sizes) {
    const out = path.join(outDir, item.name);
    await makePng(trimmed, item.size, out, { paddingRatio: item.pad });
    console.log('wrote', path.relative(root, out));
  }

  // Multi-size ICO from 16/32/48
  const icoBuf = await pngToIco([
    path.join(outDir, 'favicon-16x16.png'),
    path.join(outDir, 'favicon-32x32.png'),
    path.join(outDir, 'favicon-48x48.png'),
  ]);
  await fs.promises.writeFile(path.join(outDir, 'favicon.ico'), icoBuf);
  console.log('wrote public/favicon/favicon.ico');

  // site.webmanifest (inside favicon pack)
  const webmanifest = {
    name: 'SESA',
    short_name: 'SESA',
    description: 'Effortlessly You. Fashion and lifestyle for every version of you.',
    start_url: '/',
    display: 'standalone',
    background_color: '#000000',
    theme_color: '#8F3048',
    icons: [
      {
        src: '/favicon/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/favicon/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
  await fs.promises.writeFile(
    path.join(outDir, 'site.webmanifest'),
    JSON.stringify(webmanifest, null, 2)
  );

  // Windows tile
  const browserconfig = `<?xml version="1.0" encoding="utf-8"?>
<browserconfig>
  <msapplication>
    <tile>
      <square150x150logo src="/favicon/android-chrome-192x192.png"/>
      <TileColor>#8F3048</TileColor>
    </tile>
  </msapplication>
</browserconfig>
`;
  await fs.promises.writeFile(path.join(outDir, 'browserconfig.xml'), browserconfig);

  // Mirror into public root + app/ for Next.js file conventions & legacy paths
  const mirrors = [
    ['favicon.ico', path.join(publicDir, 'favicon.ico')],
    ['favicon.ico', path.join(appDir, 'favicon.ico')],
    ['favicon-32x32.png', path.join(publicDir, 'favicon.png')],
    ['favicon-48x48.png', path.join(publicDir, 'favicon-48.png')],
    ['apple-touch-icon.png', path.join(publicDir, 'apple-touch-icon.png')],
    ['android-chrome-192x192.png', path.join(publicDir, 'icon-192.png')],
    ['android-chrome-512x512.png', path.join(publicDir, 'icon-512.png')],
    ['apple-touch-icon.png', path.join(appDir, 'apple-icon.png')],
    ['android-chrome-192x192.png', path.join(appDir, 'icon.png')],
  ];

  for (const [srcName, dest] of mirrors) {
    await fs.promises.copyFile(path.join(outDir, srcName), dest);
    console.log('mirrored', path.relative(root, dest));
  }

  console.log('Favicon package complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
