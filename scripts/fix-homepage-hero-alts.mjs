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

const { data, error } = await sb
  .from('store_settings')
  .select('value')
  .eq('key', 'homepage_hero')
  .maybeSingle();

if (error) {
  console.error(error);
  process.exit(1);
}

if (!data?.value) {
  console.log('no homepage_hero row');
  process.exit(0);
}

const value = structuredClone(data.value);
if (Array.isArray(value.slides)) {
  value.slides = value.slides.map((slide) => ({
    ...slide,
    alt: typeof slide.alt === 'string' ? slide.alt.replace(/\s*[—–]\s*/g, ': ') : slide.alt,
  }));
}

const { error: writeError } = await sb
  .from('store_settings')
  .update({ value, updated_at: new Date().toISOString() })
  .eq('key', 'homepage_hero');

if (writeError) {
  console.error(writeError);
  process.exit(1);
}

console.log('updated homepage_hero alts');
