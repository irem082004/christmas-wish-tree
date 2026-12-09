export type OrnamentType =
  | 'bauble'
  | 'snow_globe'
  | 'candy_cane'
  | 'stocking'
  | 'bell'
  | 'star'
  | 'gingerbread';

export type OrnamentColorId =
  | 'crimson_red'
  | 'snow_white'
  | 'metallic_gold'
  | 'emerald_green'
  | 'ice_blue'
  | 'rose_gold';

export type FontStyleId = 'calligraphy' | 'serif' | 'cursive' | 'modern';

/**
 * Strictly public ornament metadata fetched exclusively from `public_ornaments`
 * or sanitized from Realtime INSERT events. Never contains wish_text or photo_url.
 */
export interface PublicOrnament {
  id: string;
  ornament_type: OrnamentType;
  ornament_color: string;
  slot_index: number;
  created_at: string;
}

/**
 * Private wish record returned exclusively to the authenticated owner
 * via RLS-protected `public.wishes` query matching their verified email.
 */
export interface OwnedWish extends PublicOrnament {
  wish_text: string;
  font_style: FontStyleId;
  photo_url: string | null;
  owner_email: string;
  unlock_at: string | null;
  is_notified: boolean;
}

export interface WishSubmissionInput {
  wishText: string;
  fontStyle: FontStyleId;
  photoFile: File | null;
  ornamentType: OrnamentType;
  ornamentColor: OrnamentColorId;
}

export interface OrnamentPaletteOption {
  id: OrnamentColorId;
  label: string;
  hex: string;
  accentHex: string;
  metalness: number;
  roughness: number;
  swatchClass: string;
}

export interface OrnamentTypeOption {
  id: OrnamentType;
  label: string;
  shortDescription: string;
}

export interface FontStyleOption {
  id: FontStyleId;
  label: string;
  sample: string;
  className: string;
}

export const ORNAMENT_TYPES: OrnamentTypeOption[] = [
  {
    id: 'bauble',
    label: 'Classic Bauble',
    shortDescription: 'Hand-blown glass orb with gilded crown',
  },
  {
    id: 'snow_globe',
    label: 'Glass Snow Globe',
    shortDescription: 'Crystal dome enclosing a tiny winter pine',
  },
  {
    id: 'candy_cane',
    label: 'Striped Candy Cane',
    shortDescription: 'Peppermint-twisted holiday cane',
  },
  {
    id: 'stocking',
    label: 'Christmas Stocking',
    shortDescription: 'Cozy winter boot with snow-white cuff',
  },
  {
    id: 'bell',
    label: 'Golden Bell',
    shortDescription: 'Resonant festive bell with ribbon bow',
  },
  {
    id: 'star',
    label: 'Festive Star',
    shortDescription: 'Faceted celestial five-point charm',
  },
  {
    id: 'gingerbread',
    label: 'Gingerbread Charm',
    shortDescription: 'Iced spiced-cookie keepsake',
  },
];

export const ORNAMENT_COLORS: OrnamentPaletteOption[] = [
  {
    id: 'crimson_red',
    label: 'Crimson Red',
    hex: '#B91C1C',
    accentHex: '#FDE047',
    metalness: 0.42,
    roughness: 0.22,
    swatchClass: 'from-red-600 via-[#B91C1C] to-red-900',
  },
  {
    id: 'snow_white',
    label: 'Snow White',
    hex: '#FAFAFA',
    accentHex: '#EAB308',
    metalness: 0.18,
    roughness: 0.26,
    swatchClass: 'from-white via-[#FAFAFA] to-slate-200',
  },
  {
    id: 'metallic_gold',
    label: 'Metallic Gold',
    hex: '#EAB308',
    accentHex: '#FEF08A',
    metalness: 0.85,
    roughness: 0.18,
    swatchClass: 'from-yellow-300 via-amber-400 to-yellow-700',
  },
  {
    id: 'emerald_green',
    label: 'Emerald Green',
    hex: '#059669',
    accentHex: '#FDE047',
    metalness: 0.48,
    roughness: 0.22,
    swatchClass: 'from-emerald-400 via-emerald-600 to-emerald-900',
  },
  {
    id: 'ice_blue',
    label: 'Ice Blue',
    hex: '#38BDF8',
    accentHex: '#F0F9FF',
    metalness: 0.52,
    roughness: 0.16,
    swatchClass: 'from-sky-200 via-sky-400 to-cyan-700',
  },
  {
    id: 'rose_gold',
    label: 'Rose Gold',
    hex: '#E18E96',
    accentHex: '#FCE7F3',
    metalness: 0.78,
    roughness: 0.2,
    swatchClass: 'from-rose-200 via-rose-400 to-amber-700',
  },
];

export const FONT_STYLES: FontStyleOption[] = [
  {
    id: 'calligraphy',
    label: 'Calligraphy',
    sample: 'Aa',
    className: 'font-calligraphy text-[28px] sm:text-[32px] leading-[1.45] tracking-wide',
  },
  {
    id: 'serif',
    label: 'Classic Serif',
    sample: 'Aa',
    className: 'font-serif italic text-[18px] sm:text-[20px] leading-[1.75]',
  },
  {
    id: 'cursive',
    label: 'Cursive Script',
    sample: 'Aa',
    className: 'font-cursive text-[22px] sm:text-[25px] leading-[1.6]',
  },
  {
    id: 'modern',
    label: 'Clean Modern',
    sample: 'Aa',
    className: 'font-modern text-[16px] sm:text-[17px] leading-[1.75] font-medium',
  },
];

const VALID_ORNAMENT_TYPES = new Set<OrnamentType>(ORNAMENT_TYPES.map((o) => o.id));
const VALID_FONT_STYLES = new Set<FontStyleId>(FONT_STYLES.map((f) => f.id));

export function normalizeOrnamentType(raw: unknown): OrnamentType {
  if (typeof raw === 'string' && VALID_ORNAMENT_TYPES.has(raw as OrnamentType)) {
    return raw as OrnamentType;
  }
  return 'bauble';
}

export function normalizeFontStyle(raw: unknown): FontStyleId {
  if (typeof raw === 'string' && VALID_FONT_STYLES.has(raw as FontStyleId)) {
    return raw as FontStyleId;
  }
  return 'calligraphy';
}

export function resolveOrnamentPalette(colorKeyOrHex: string): OrnamentPaletteOption {
  const byId = ORNAMENT_COLORS.find((c) => c.id === colorKeyOrHex);
  if (byId) return byId;

  const lower = colorKeyOrHex?.toLowerCase?.() ?? '';
  const byHex = ORNAMENT_COLORS.find((c) => c.hex.toLowerCase() === lower);
  if (byHex) return byHex;

  if (/^#[0-9a-f]{6}$/i.test(colorKeyOrHex)) {
    return {
      id: 'crimson_red',
      label: 'Custom',
      hex: colorKeyOrHex,
      accentHex: '#FDE047',
      metalness: 0.45,
      roughness: 0.22,
      swatchClass: 'from-red-600 to-red-800',
    };
  }

  return ORNAMENT_COLORS[0];
}

export function getOrnamentLabel(type: OrnamentType): string {
  return ORNAMENT_TYPES.find((o) => o.id === type)?.label ?? 'Christmas Ornament';
}
