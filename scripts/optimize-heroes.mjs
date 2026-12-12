import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const pub = 'public';

const jobs = [
  ['hero-slide-1-desktop.jpg', 'hero-slide-1-desktop.webp', 1600, false],
  ['hero-slide-1-mobile.jpg', 'hero-slide-1-mobile.webp', 900, true],
  ['hero-slide-2-desktop.jpg', 'hero-slide-2-desktop.webp', 1600, false],
  ['hero-slide-3-desktop.jpg', 'hero-slide-3-desktop.webp', 1600, false],
  ['hero-slide-4-desktop.jpg', 'hero-slide-4-desktop.webp', 1600, false],
  ['hero-slide-5-desktop.jpg', 'hero-slide-5-desktop.webp', 1600, false],
  ['hero-slide-6-desktop.jpg', 'hero-slide-6-desktop.webp', 1600, false],
];

// Re-encode existing mobile webps via temp output
for (let i = 2; i <= 6; i++) {
  jobs.push([
    `hero-slide-${i}-mobile.webp`,
    `hero-slide-${i}-mobile-opt.webp`,
    900,
    true,
  ]);
}

for (const [srcName, outName, w, isMobile] of jobs) {
  const src = path.join(pub, srcName);
  const out = path.join(pub, outName);
  if (!fs.existsSync(src)) {
    console.log('missing', srcName);
    continue;
  }
  const before = fs.statSync(src).size;
  await sharp(src)
    .rotate()
    .resize(w, isMobile ? 1600 : 900, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: isMobile ? 68 : 72, effort: 6 })
    .toFile(out);
  console.log(
    srcName,
    '->',
    outName,
    Math.round(before / 1024) + 'KB ->',
    Math.round(fs.statSync(out).size / 1024) + 'KB'
  );
}

for (let i = 2; i <= 6; i++) {
  const opt = path.join(pub, `hero-slide-${i}-mobile-opt.webp`);
  const dest = path.join(pub, `hero-slide-${i}-mobile.webp`);
  if (fs.existsSync(opt)) {
    fs.writeFileSync(dest, fs.readFileSync(opt));
    fs.unlinkSync(opt);
    console.log('replaced', path.basename(dest));
  }
}

console.log('done');
