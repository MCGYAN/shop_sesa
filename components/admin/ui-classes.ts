/** Shared SESA luxury-minimal class tokens for admin surfaces. */

export const adminPage = 'space-y-8';

export const adminPageHeader =
  'flex flex-col md:flex-row md:items-end justify-between gap-4';

export const adminEyebrow =
  'text-[10px] uppercase tracking-[0.3em] text-brand-gold font-medium mb-2';

export const adminTitle =
  'font-serif text-3xl md:text-4xl text-brand-burgundy italic font-light';

export const adminSubtitle = 'mt-2 text-sm text-brand-burgundy/55 max-w-xl';

export const adminCard =
  'bg-brand-ivory border border-brand-burgundy/10';

export const adminStatCard = `${adminCard} p-5`;

export const adminStatLabel =
  'text-[10px] uppercase tracking-[0.18em] text-brand-burgundy/50 font-medium mb-2';

export const adminStatValue = 'font-serif text-3xl text-brand-burgundy';

export const adminStatIcon =
  'w-10 h-10 flex items-center justify-center bg-brand-burgundy/5 text-brand-burgundy';

export const adminBtnPrimary =
  'inline-flex items-center justify-center gap-2 bg-brand-burgundy hover:bg-brand-burgundy/90 text-brand-cream px-5 py-3 text-[11px] uppercase tracking-[0.16em] font-medium transition-colors whitespace-nowrap';

export const adminBtnSecondary =
  'inline-flex items-center justify-center gap-2 border border-brand-burgundy/20 hover:border-brand-burgundy/40 text-brand-burgundy px-5 py-3 text-[11px] uppercase tracking-[0.16em] font-medium transition-colors whitespace-nowrap';

export const adminBtnGhost =
  'inline-flex items-center justify-center gap-2 text-brand-burgundy/60 hover:text-brand-burgundy text-[11px] uppercase tracking-[0.16em] font-medium transition-colors whitespace-nowrap';

export const adminInput =
  'w-full border border-brand-burgundy/15 bg-brand-cream/40 px-4 py-3 text-sm text-brand-burgundy placeholder:text-brand-burgundy/35 focus:outline-none focus:border-brand-burgundy/40';

export const adminTableHead =
  'border-b border-brand-burgundy/10 text-[10px] uppercase tracking-[0.18em] text-brand-burgundy/50 font-medium';

export const adminTableCell = 'py-3.5 px-4 text-sm text-brand-burgundy';

export const adminBadge = {
  default: 'inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-medium bg-brand-burgundy/10 text-brand-burgundy',
  muted: 'inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-medium bg-brand-burgundy/5 text-brand-burgundy/55',
  gold: 'inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-medium bg-brand-gold/15 text-brand-burgundy',
  soft: 'inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] font-medium bg-brand-burgundy/[0.06] text-brand-burgundy/70',
} as const;

export const adminSegment =
  'flex items-center gap-1 bg-brand-burgundy/[0.04] p-1';

export const adminSegmentBtn = (active: boolean) =>
  `px-3 py-2 text-[10px] uppercase tracking-[0.14em] font-medium transition-colors whitespace-nowrap cursor-pointer ${
    active
      ? 'bg-brand-ivory text-brand-burgundy border border-brand-burgundy/10'
      : 'text-brand-burgundy/55 hover:text-brand-burgundy'
  }`;
