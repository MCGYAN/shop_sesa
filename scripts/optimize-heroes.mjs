/**
 * Rebuild hero WebPs from high-res JPG sources into versioned filenames
 * (avoids Windows lock on overwrite + busts long-lived CDN cache).
 */
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const pub = 'public';
const VERSION = 'v32';
const slides = [1, 2, 3, 4, 5, 6];

async function writeWebp(src, out, width, height, quality) {
  const before = fs.statSync(src).size;
  await sharp(src)
    .rotate()
    .resize(width, height, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality, effort: 5, smartSubsample: true })
    .toFile(out);
  const after = fs.statSync(out).size;
  const meta = await sharp(out).metadata();
  console.log(
    path.basename(src),
    '->',
    path.basename(out),
    `${meta.width}x${meta.height}`,
    `${Math.round(before / 1024)}KB -> ${Math.round(after / 1024)}KB`
  );
}

for (const i of slides) {
  const desktopSrc =
    [`hero-slide-${i}-desktop.jpg`, `hero-slide-${i}.jpg`]
      .map((f) => path.join(pub, f))
      .find((f) => fs.existsSync(f)) || null;

  const mobileJpg = path.join(pub, `hero-slide-${i}-mobile.jpg`);
  const mobileWebp = path.join(pub, `hero-slide-${i}-mobile.webp`);
  const mobileSrc = fs.existsSync(mobileJpg)
    ? mobileJpg
    : fs.existsSync(mobileWebp)
      ? mobileWebp
      : null;

  if (desktopSrc) {
    await writeWebp(
      desktopSrc,
      path.join(pub, `hero-slide-${i}-desktop-${VERSION}.webp`),
      2560,
      1440,
      86
    );
  } else {
    console.log('missing desktop source for slide', i);
  }

  if (mobileSrc) {
    await writeWebp(
      mobileSrc,
      path.join(pub, `hero-slide-${i}-mobile-${VERSION}.webp`),
      1200,
      2400,
      84
    );
  } else {
    console.log('missing mobile source for slide', i);
  }
}

console.log('done');
console.log(`Update HERO_SLIDES to use *-desktop-${VERSION}.webp / *-mobile-${VERSION}.webp`);
