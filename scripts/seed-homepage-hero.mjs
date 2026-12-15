import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs
    .readFileSync('.env.local', 'utf8')
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      const key = l.slice(0, i);
      let val = l.slice(i + 1);
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      return [key, val];
    })
);

const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

const value = {
  mode: 'slider',
  slides: [
    {
      id: 'slide-1',
      desktop: '/hero-slide-1-desktop.jpg',
      mobile: '/hero-slide-1-mobile.jpg',
      alt: 'SESA campaign — friends in coordinated beige athleisure',
    },
    {
      id: 'slide-2',
      desktop: '/hero-slide-2-desktop.jpg',
      mobile: '/hero-slide-2-mobile.webp',
      alt: 'SESA campaign — striped styles and shopping bags',
    },
    {
      id: 'slide-3',
      desktop: '/hero-slide-3-desktop.jpg',
      mobile: '/hero-slide-3-mobile.webp',
      alt: 'SESA campaign — presenting the SESA bag',
    },
    {
      id: 'slide-4',
      desktop: '/hero-slide-4-desktop.jpg',
      mobile: '/hero-slide-4-mobile.webp',
      alt: 'SESA campaign — stillness with the SESA bag',
    },
    {
      id: 'slide-5',
      desktop: '/hero-slide-5-desktop.jpg',
      mobile: '/hero-slide-5-mobile.webp',
      alt: 'SESA campaign — polished beige athleisure group',
    },
    {
      id: 'slide-6',
      desktop: '/hero-slide-6-desktop.jpg',
      mobile: '/hero-slide-6-mobile.webp',
      alt: 'SESA campaign — smiling with SESA shopping bag',
    },
  ],
};

const { data: existing, error: readError } = await sb
  .from('store_settings')
  .select('key')
  .eq('key', 'homepage_hero')
  .maybeSingle();

if (readError) {
  console.error(readError);
  process.exit(1);
}

if (existing) {
  console.log('homepage_hero already exists');
  process.exit(0);
}

const { error } = await sb.from('store_settings').insert({
  key: 'homepage_hero',
  value,
  description: 'Homepage hero: single image or slider with desktop 16:9 and mobile 9:16 slots',
});

if (error) {
  console.error(error);
  process.exit(1);
}

console.log('seeded homepage_hero');
