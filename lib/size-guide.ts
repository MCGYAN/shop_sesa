import { SIZE_GUIDE } from '@/lib/site-brand';
import { supabaseAdmin } from '@/lib/supabase-admin';

export type SizeGuideRow = {
  size: string;
  bust: string;
  waist: string;
  hip: string;
};

export type SizeGuideConfig = {
  note: string;
  rows: SizeGuideRow[];
};

export const DEFAULT_SIZE_GUIDE_NOTE =
  'Measurements in centimetres. If you are between sizes, we recommend sizing up for ease.';

export const DEFAULT_SIZE_GUIDE: SizeGuideConfig = {
  note: DEFAULT_SIZE_GUIDE_NOTE,
  rows: SIZE_GUIDE.map((row) => ({
    size: row.size,
    bust: row.bust,
    waist: row.waist,
    hip: row.hip,
  })),
};

export function createEmptySizeRow(): SizeGuideRow {
  return { size: '', bust: '', waist: '', hip: '' };
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function normalizeSizeGuide(raw: unknown): SizeGuideConfig {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SIZE_GUIDE);
  }

  const data = raw as Record<string, unknown>;
  const note = isNonEmptyString(data.note) ? data.note.trim() : DEFAULT_SIZE_GUIDE_NOTE;
  const rowsRaw = Array.isArray(data.rows) ? data.rows : [];

  const rows: SizeGuideRow[] = rowsRaw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const row = item as Record<string, unknown>;
      const size = isNonEmptyString(row.size) ? row.size.trim() : '';
      if (!size) return null;
      return {
        size,
        bust: isNonEmptyString(row.bust) ? row.bust.trim() : '',
        waist: isNonEmptyString(row.waist) ? row.waist.trim() : '',
        hip: isNonEmptyString(row.hip) ? row.hip.trim() : '',
      } satisfies SizeGuideRow;
    })
    .filter((row): row is SizeGuideRow => row !== null);

  if (rows.length === 0) {
    return structuredClone(DEFAULT_SIZE_GUIDE);
  }

  return { note, rows };
}

export function validateSizeGuideForSave(config: SizeGuideConfig): string | null {
  if (!Array.isArray(config.rows) || config.rows.length === 0) {
    return 'Add at least one size row.';
  }

  for (let i = 0; i < config.rows.length; i++) {
    const row = config.rows[i];
    const label = `Row ${i + 1}`;
    if (!row.size.trim()) return `${label}: enter a size label (e.g. S).`;
    if (!row.bust.trim()) return `${label} (${row.size}): enter bust.`;
    if (!row.waist.trim()) return `${label} (${row.size}): enter waist.`;
    if (!row.hip.trim()) return `${label} (${row.size}): enter hip.`;
  }

  const sizes = config.rows.map((r) => r.size.trim().toLowerCase());
  const dup = sizes.find((s, i) => sizes.indexOf(s) !== i);
  if (dup) {
    return `Duplicate size “${dup.toUpperCase()}”. Each size should appear once.`;
  }

  return null;
}

export async function getSizeGuideConfig(): Promise<SizeGuideConfig> {
  try {
    const { data, error } = await supabaseAdmin
      .from('store_settings')
      .select('value')
      .eq('key', 'size_guide')
      .maybeSingle();

    if (error || !data?.value) {
      return structuredClone(DEFAULT_SIZE_GUIDE);
    }

    return normalizeSizeGuide(data.value);
  } catch {
    return structuredClone(DEFAULT_SIZE_GUIDE);
  }
}
