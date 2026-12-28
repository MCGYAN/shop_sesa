/** Host image bytes on Supabase when possible — avoids Vercel /_next/image quota. */
export function shouldBypassVercelImageOptimizer(src: string): boolean {
  if (!src) return false;
  return src.includes('.supabase.co/storage/');
}
