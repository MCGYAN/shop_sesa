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
  note: 'Measurements in centimetres. If you are between sizes, we recommend sizing up for ease.',
  rows: [
    { size: 'XS', bust: '78–82', waist: '60–64', hip: '84–88' },
    { size: 'S', bust: '82–86', waist: '64–68', hip: '88–92' },
    { size: 'M', bust: '86–90', waist: '68–72', hip: '92–96' },
    { size: 'L', bust: '90–96', waist: '72–78', hip: '96–102' },
    { size: 'XL', bust: '96–102', waist: '78–84', hip: '102–108' },
  ],
};

const { data: existing, error: readError } = await sb
  .from('store_settings')
  .select('key')
  .eq('key', 'size_guide')
  .maybeSingle();

if (readError) {
  console.error(readError);
  process.exit(1);
}

if (existing) {
  console.log('size_guide already exists');
  process.exit(0);
}

const { error } = await sb.from('store_settings').insert({
  key: 'size_guide',
  value,
  description: 'Global product size guide (bust / waist / hip in cm)',
});

if (error) {
  console.error(error);
  process.exit(1);
}

console.log('seeded size_guide');
