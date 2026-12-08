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
    nameMl: 'സ്വർണ്ണ മഞ്ഞ',
    nameEn: 'Amber Gold',
    swatchHex: '#F59E0B',
    polyFill: 'rgba(217, 119, 6, 0.30)',
    polyHover: 'rgba(245, 158, 11, 0.45)',
    polyBorder: 'rgba(251, 191, 36, 0.80)',
    nodeFill: '#B45309',
    nodeInner: '#F59E0B',
    nodeRing: '#FDE68A',
    squad: '#FBBF24',
    labelColor: '#FEF3C7',
  },
  blue: {
    id: 'blue',
    nameMl: 'രാജനീല',
    nameEn: 'Royal Blue',
    swatchHex: '#3B82F6',
    polyFill: 'rgba(37, 99, 235, 0.30)',
    polyHover: 'rgba(59, 130, 246, 0.45)',
    polyBorder: 'rgba(96, 165, 250, 0.80)',
    nodeFill: '#1D4ED8',
    nodeInner: '#3B82F6',
    nodeRing: '#BFDBFE',
    squad: '#60A5FA',
    labelColor: '#DBEAFE',
  },
  emerald: {
    id: 'emerald',
    nameMl: 'മരതക പച്ച',
    nameEn: 'Emerald',
    swatchHex: '#10B981',
    polyFill: 'rgba(5, 150, 105, 0.30)',
    polyHover: 'rgba(16, 185, 129, 0.45)',
    polyBorder: 'rgba(52, 211, 153, 0.80)',
    nodeFill: '#047857',
    nodeInner: '#10B981',
    nodeRing: '#A7F3D0',
    squad: '#34D399',
    labelColor: '#D1FAE5',
  },
  crimson: {
    id: 'crimson',
    nameMl: 'ചുവപ്പ്',
    nameEn: 'Crimson',
    swatchHex: '#EF4444',
    polyFill: 'rgba(185, 28, 28, 0.30)',
    polyHover: 'rgba(220, 38, 38, 0.45)',
    polyBorder: 'rgba(248, 113, 113, 0.80)',
    nodeFill: '#991B1B',
    nodeInner: '#DC2626',
    nodeRing: '#FECACA',
    squad: '#F87171',
    labelColor: '#FEE2E2',
  },
  violet: {
    id: 'violet',
    nameMl: 'വയലറ്റ്',
    nameEn: 'Violet',
    swatchHex: '#8B5CF6',
    polyFill: 'rgba(109, 40, 217, 0.30)',
    polyHover: 'rgba(139, 92, 246, 0.45)',
    polyBorder: 'rgba(167, 139, 250, 0.80)',
    nodeFill: '#5B21B6',
    nodeInner: '#8B5CF6',
    nodeRing: '#DDD6FE',
    squad: '#A78BFA',
    labelColor: '#EDE9FE',
  },
  cyan: {
    id: 'cyan',
    nameMl: 'ആകാശ നീല',
    nameEn: 'Sky Cyan',
    swatchHex: '#06B6D4',
    polyFill: 'rgba(8, 145, 178, 0.30)',
    polyHover: 'rgba(6, 182, 212, 0.45)',
    polyBorder: 'rgba(34, 211, 238, 0.80)',
    nodeFill: '#0E7490',
    nodeInner: '#06B6D4',
    nodeRing: '#A5F3FC',
    squad: '#22D3EE',
    labelColor: '#CFFAFE',
  },
  rose: {
    id: 'rose',
    nameMl: 'റോസ് പിങ്ക്',
    nameEn: 'Rose Pink',
    swatchHex: '#F43F5E',
    polyFill: 'rgba(225, 29, 72, 0.28)',
    polyHover: 'rgba(244, 63, 94, 0.44)',
    polyBorder: 'rgba(251, 113, 133, 0.80)',
    nodeFill: '#9F1239',
    nodeInner: '#F43F5E',
    nodeRing: '#FECDD3',
    squad: '#FB7185',
    labelColor: '#FFE4E6',
  },
  orange: {
    id: 'orange',
    nameMl: 'ഓറഞ്ച്',
    nameEn: 'Orange',
    swatchHex: '#F97316',
    polyFill: 'rgba(234, 88, 12, 0.30)',
    polyHover: 'rgba(249, 115, 22, 0.45)',
    polyBorder: 'rgba(251, 146, 60, 0.80)',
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
    polyBorder: 'rgba(163, 230, 53, 0.80)',
    nodeFill: '#3F6212',
    nodeInner: '#84CC16',
    nodeRing: '#D9F99D',
    squad: '#A3E635',
    labelColor: '#ECFCCB',
  },
  indigo: {
    id: 'indigo',
    nameMl: 'കടും നീല',
    nameEn: 'Indigo',
    swatchHex: '#6366F1',
    polyFill: 'rgba(79, 70, 229, 0.30)',
    polyHover: 'rgba(99, 102, 241, 0.45)',
    polyBorder: 'rgba(129, 140, 248, 0.80)',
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

export const SELECTABLE_COLORS: FactionColorId[] = [
  'amber',
  'blue',
  'emerald',
  'crimson',
  'violet',
  'cyan',
  'rose',
  'orange',
  'lime',
  'indigo',
];

export function assignRivalColors(playerColor: FactionColorId): Record<AiFactionId, FactionColorId> {
  const priority: FactionColorId[] = [
    'crimson',
    'blue',
    'emerald',
    'violet',
    'cyan',
    'orange',
    'rose',
    'lime',
    'indigo',
    'amber',
  ];
  const available = priority.filter((c) => c !== playerColor);
  return {
    ai1: available[0],
    ai2: available[1],
    ai3: available[2],
    ai4: available[3],
    ai5: available[4],
    ai6: available[5],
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
