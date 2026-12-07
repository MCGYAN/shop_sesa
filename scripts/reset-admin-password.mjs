/**
 * Reset admin password and verify sign-in.
 */
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) return {};
  return Object.fromEntries(
    fs
      .readFileSync(envPath, 'utf-8')
      .split('\n')
      .filter((l) => /^[A-Z_]+=/.test(l.trim()))
      .map((l) => {
        const eq = l.indexOf('=');
        const key = l.slice(0, eq).trim();
        let val = l.slice(eq + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        return [key, val];
      })
  );
}

const env = { ...process.env, ...loadEnv() };
const email = process.argv[2] || env.CREATE_ADMIN_EMAIL;
const password = process.argv[3] || env.CREATE_ADMIN_PASSWORD;

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: list, error: listErr } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
if (listErr) {
  console.error(listErr.message);
  process.exit(1);
}

const user = list.users.find((u) => u.email === email);
if (!user) {
  console.error('User not found:', email);
  process.exit(1);
}

const { error: updateErr } = await admin.auth.admin.updateUserById(user.id, {
  password,
  email_confirm: true,
});
if (updateErr) {
  console.error('reset failed:', updateErr.message);
  process.exit(1);
}
console.log('password_reset_ok', email);

const anon = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const { data: signIn, error: signErr } = await anon.auth.signInWithPassword({ email, password });
if (signErr) {
  console.error('verify_signin_failed:', signErr.message);
  process.exit(1);
}
console.log('verify_signin_ok', Boolean(signIn.session));
await anon.auth.signOut();
