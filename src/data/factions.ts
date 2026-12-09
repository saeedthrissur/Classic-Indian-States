import { AiFactionId, Faction, FactionColorId } from '../types/game';
import { Lang } from '../i18n/translations';

export interface FactionPalette {
  id: FactionColorId;
  nameMl: string;
  nameEn: string;
  swatchHex: string;
  polyFill: string;
  polyHover: string;
  polyBorder: string;
  nodeFill: string;
  nodeInner: string;
  nodeRing: string;
  squad: string;
  labelColor: string;
}

export const FACTION_PALETTES: Record<FactionColorId, FactionPalette> = {
  amber: {
    id: 'amber',
    nameMl: 'മഞ്ഞ',
    nameEn: 'Gold Yellow',
    swatchHex: '#FACC15',
    polyFill: 'rgba(234, 179, 8, 0.30)',
    polyHover: 'rgba(250, 204, 21, 0.48)',
    polyBorder: 'rgba(253, 224, 71, 0.90)',
    nodeFill: '#A16207',
    nodeInner: '#EAB308',
    nodeRing: '#FEF08A',
    squad: '#FDE047',
    labelColor: '#FEF9C3',
  },
  crimson: {
    id: 'crimson',
    nameMl: 'ചുവപ്പ്',
    nameEn: 'Vivid Red',
    swatchHex: '#EF4444',
    polyFill: 'rgba(220, 38, 38, 0.32)',
    polyHover: 'rgba(239, 68, 68, 0.48)',
    polyBorder: 'rgba(252, 165, 165, 0.90)',
    nodeFill: '#991B1B',
    nodeInner: '#EF4444',
    nodeRing: '#FECACA',
    squad: '#F87171',
    labelColor: '#FEE2E2',
  },
  blue: {
    id: 'blue',
    nameMl: 'കടും നീല',
    nameEn: 'Royal Blue',
    swatchHex: '#2563EB',
    polyFill: 'rgba(37, 99, 235, 0.34)',
    polyHover: 'rgba(59, 130, 246, 0.50)',
    polyBorder: 'rgba(147, 197, 253, 0.90)',
    nodeFill: '#1E3A8A',
    nodeInner: '#2563EB',
    nodeRing: '#BFDBFE',
    squad: '#60A5FA',
    labelColor: '#DBEAFE',
  },
  emerald: {
    id: 'emerald',
    nameMl: 'പച്ച',
    nameEn: 'Emerald Green',
    swatchHex: '#10B981',
    polyFill: 'rgba(5, 150, 105, 0.32)',
    polyHover: 'rgba(16, 185, 129, 0.48)',
    polyBorder: 'rgba(110, 231, 183, 0.90)',
    nodeFill: '#065F46',
    nodeInner: '#10B981',
    nodeRing: '#A7F3D0',
    squad: '#34D399',
    labelColor: '#D1FAE5',
  },
  violet: {
    id: 'violet',
    nameMl: 'വയലറ്റ്',
    nameEn: 'Purple',
    swatchHex: '#9333EA',
    polyFill: 'rgba(147, 51, 234, 0.32)',
    polyHover: 'rgba(168, 85, 247, 0.48)',
    polyBorder: 'rgba(216, 180, 254, 0.90)',
    nodeFill: '#581C87',
    nodeInner: '#9333EA',
    nodeRing: '#E9D5FF',
    squad: '#C084FC',
    labelColor: '#F3E8FF',
  },
  cyan: {
    id: 'cyan',
    nameMl: 'ആകാശ നീല',
    nameEn: 'Aqua Cyan',
    swatchHex: '#06B6D4',
    polyFill: 'rgba(8, 145, 178, 0.32)',
    polyHover: 'rgba(6, 182, 212, 0.48)',
    polyBorder: 'rgba(103, 232, 249, 0.90)',
    nodeFill: '#155E75',
    nodeInner: '#06B6D4',
    nodeRing: '#A5F3FC',
    squad: '#22D3EE',
    labelColor: '#CFFAFE',
  },
  rose: {
    id: 'rose',
    nameMl: 'പിങ്ക്',
    nameEn: 'Hot Pink',
    swatchHex: '#EC4899',
    polyFill: 'rgba(219, 39, 119, 0.30)',
    polyHover: 'rgba(236, 72, 153, 0.48)',
    polyBorder: 'rgba(249, 168, 212, 0.90)',
    nodeFill: '#9D174D',
    nodeInner: '#EC4899',
    nodeRing: '#FBCFE8',
    squad: '#F472B6',
    labelColor: '#FCE7F3',
  },
  orange: {
    id: 'orange',
    nameMl: 'ഓറഞ്ച്',
    nameEn: 'Bright Orange',
    swatchHex: '#F97316',
    polyFill: 'rgba(234, 88, 12, 0.32)',
    polyHover: 'rgba(249, 115, 22, 0.48)',
    polyBorder: 'rgba(253, 186, 116, 0.90)',
    nodeFill: '#9A3412',
    nodeInner: '#F97316',
    nodeRing: '#FED7AA',
    squad: '#FB923C',
    labelColor: '#FFEDD5',
  },
  lime: {
    id: 'lime',
    nameMl: 'ഇളം പച്ച',
    nameEn: 'Lime',
    swatchHex: '#84CC16',
    polyFill: 'rgba(101, 163, 13, 0.28)',
    polyHover: 'rgba(132, 204, 22, 0.44)',
    polyBorder: 'rgba(163, 230, 53, 0.85)',
    nodeFill: '#3F6212',
    nodeInner: '#84CC16',
    nodeRing: '#D9F99D',
    squad: '#A3E635',
    labelColor: '#ECFCCB',
  },
  indigo: {
    id: 'indigo',
    nameMl: 'ഇൻഡിഗോ',
    nameEn: 'Indigo',
    swatchHex: '#6366F1',
    polyFill: 'rgba(79, 70, 229, 0.30)',
    polyHover: 'rgba(99, 102, 241, 0.45)',
    polyBorder: 'rgba(129, 140, 248, 0.85)',
    nodeFill: '#3730A3',
    nodeInner: '#6366F1',
    nodeRing: '#C7D2FE',
    squad: '#818CF8',
    labelColor: '#E0E7FF',
  },
};

export const NEUTRAL_PALETTE = {
  polyFill: 'rgba(51, 65, 85, 0.42)',
  polyHover: 'rgba(71, 85, 105, 0.58)',
  polyBorder: 'rgba(148, 163, 184, 0.52)',
  nodeFill: '#334155',
  nodeInner: '#475569',
  nodeRing: '#94A3B8',
  squad: '#CBD5E1',
  labelColor: '#E2E8F0',
};

// 8 maximally distinct, zero-lookalike player color options
export const SELECTABLE_COLORS: FactionColorId[] = [
  'amber',
  'crimson',
  'blue',
  'emerald',
  'violet',
  'cyan',
  'rose',
  'orange',
];

// For each player color, order the 6 rivals so the closest-looking hue is NEVER used on the same map
const RIVAL_CONTRAST_MAP: Record<FactionColorId, FactionColorId[]> = {
  amber: ['crimson', 'blue', 'emerald', 'violet', 'cyan', 'rose'], // excludes orange (warm yellow/orange clash)
  orange: ['blue', 'emerald', 'violet', 'crimson', 'cyan', 'rose'], // excludes amber (yellow/orange clash)
  crimson: ['blue', 'emerald', 'amber', 'violet', 'cyan', 'rose'], // excludes orange (red/orange clash)
  blue: ['crimson', 'amber', 'emerald', 'violet', 'rose', 'orange'], // excludes cyan (blue/cyan clash)
  cyan: ['crimson', 'amber', 'emerald', 'violet', 'rose', 'orange'], // excludes blue (cyan/blue clash)
  emerald: ['crimson', 'amber', 'blue', 'violet', 'rose', 'orange'], // excludes cyan (green/teal adjacency)
  violet: ['amber', 'emerald', 'crimson', 'blue', 'cyan', 'orange'], // excludes rose (purple/pink adjacency)
  rose: ['amber', 'blue', 'emerald', 'violet', 'cyan', 'orange'], // excludes crimson (pink/red adjacency)
  lime: ['crimson', 'blue', 'amber', 'violet', 'cyan', 'rose'],
  indigo: ['crimson', 'amber', 'emerald', 'rose', 'cyan', 'orange'],
};

export function assignRivalColors(playerColor: FactionColorId): Record<AiFactionId, FactionColorId> {
  const picks = RIVAL_CONTRAST_MAP[playerColor] ?? RIVAL_CONTRAST_MAP.amber;
  return {
    ai1: picks[0],
    ai2: picks[1],
    ai3: picks[2],
    ai4: picks[3],
    ai5: picks[4],
    ai6: picks[5],
  };
}

export function getPaletteForOwner(
  owner: Faction,
  playerColor: FactionColorId,
  aiColors: Record<AiFactionId, FactionColorId>
) {
  if (owner === 'neutral') return NEUTRAL_PALETTE;
  if (owner === 'player') return FACTION_PALETTES[playerColor];
  return FACTION_PALETTES[aiColors[owner]];
}

export function getColorLabel(colorId: FactionColorId, lang: Lang): string {
  return lang === 'ml' ? FACTION_PALETTES[colorId].nameMl : FACTION_PALETTES[colorId].nameEn;
}
