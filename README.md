# SESA

> Effortlessly You. — Comfort in every move. Confidence in every moment.

Premium women’s activewear, athleisure and loungewear.

## Getting Started

```bash
npm install --ignore-scripts
npm run assets:sesa
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without Supabase keys, the shop uses the sample catalog in `lib/mock-catalog.ts`.

## Brand

- Concept: **Editorial Luxury Boutique**
- Identity & copy: `lib/site-brand.ts`
- Essence: **Looking good should feel effortless.** / **Effortlessly You.**
- Primary emotion: **Confidence** (supported by beauty + ease)
- Colors: Burgundy `#642238`, Champagne Gold `#C8A45D`, Soft Ivory `#F5F0E8`, Cocoa `#684D40`
- Type: Cormorant Garamond (headlines) + DM Sans (UI)
- Collections: Choco, Movement, Everyday Edit, Soft Living
- Assets: `npm run assets:sesa`

## Customization

See [CUSTOMIZE.md](./CUSTOMIZE.md). Add WhatsApp number and social URLs in `lib/site-brand.ts`.

## License

See [LICENSE](./LICENSE).
