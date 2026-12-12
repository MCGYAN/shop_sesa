# Asset Replacement Guide

## Favicon package (`/public/favicon/`)

Generated as gold SESA logo on brand burgundy (`#8F3048`). Regenerate with:

```bash
node scripts/generate-favicons.mjs
```

| File | Purpose |
|------|---------|
| `/public/favicon/favicon.ico` | Multi-size browser tab icon |
| `/public/favicon/favicon-16x16.png` | Tab / bookmarks |
| `/public/favicon/favicon-32x32.png` | Standard PNG favicon |
| `/public/favicon/favicon-48x48.png` | High-DPI / Windows |
| `/public/favicon/apple-touch-icon.png` | iOS home screen (180×180) |
| `/public/favicon/android-chrome-192x192.png` | Android / PWA |
| `/public/favicon/android-chrome-512x512.png` | PWA splash / maskable |
| `/public/favicon/site.webmanifest` | Compact web app manifest |
| `/public/favicon/browserconfig.xml` | Windows tile |

Root mirrors (`/favicon.ico`, `/apple-touch-icon.png`, `/icon-192.png`, `/icon-512.png`) stay in sync for legacy paths.

## Other brand assets

| File | Size | Purpose |
|------|------|---------|
| `/public/logo.png` | — | Header / footer logo |
| `/public/og-image.png` | 1200×630 | Social share preview |
| `/public/manifest.json` | — | Full PWA manifest |

## Tools

- [RealFaviconGenerator](https://realfavicongenerator.net)
- [OG Playground](https://og-playground.vercel.app)
- [Squoosh](https://squoosh.app) — image compression
