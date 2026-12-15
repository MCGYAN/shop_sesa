/**
 * Heroes should keep original resolution.
 * This script is intentionally a no-op reminder — do not downscale campaign masters.
 *
 * Speed comes from next/image responsive srcset + AVIF/WebP delivery,
 * not from shrinking the source files.
 */
console.log(
  [
    'Skipped.',
    'Hero slides use original files in public/ (see HERO_SLIDES in lib/site-brand.ts).',
    'Do not downscale those masters — it makes the homepage look soft.',
  ].join('\n')
);
