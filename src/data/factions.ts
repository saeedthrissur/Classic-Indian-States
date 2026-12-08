import { AiFactionId, Faction, FactionColorId } from '../types/game';
import { Lang } from '../i18n/translations';

export interface FactionPalette {
  id: FactionColorId;
  nameMl: string;
  nameEn: string;
  swatchHex: string;
  barClass: string;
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
    barClass: 'bg-amber-500',
    polyFill: 'rgba(217, 119, 6, 0.30)',
    polyHover: 'rgba(245, 158, 11, 0.45)',
    polyBorder: 'rgba(251, 191, 36, 0.78)',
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
    barClass: 'bg-blue-500',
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
    barClass: 'bg-emerald-500',
    polyFill: 'rgba(5, 150, 105, 0.30)',
    polyHover: 'rgba(16, 185, 129, 0.45)',
    polyBorder: 'rgba(52, 211, 153, 0.78)',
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
    barClass: 'bg-red-500',
    polyFill: 'rgba(185, 28, 28, 0.30)',
    polyHover: 'rgba(220, 38, 38, 0.45)',
    polyBorder: 'rgba(248, 113, 113, 0.78)',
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
    barClass: 'bg-violet-500',
    polyFill: 'rgba(109, 40, 217, 0.30)',
    polyHover: 'rgba(139, 92, 246, 0.45)',
    polyBorder: 'rgba(167, 139, 250, 0.78)',
    nodeFill: '#5B21B6',
    nodeInner: '#8B5CF6',
    nodeRing: '#DDD6FE',
    squad: '#A78BFA',
    labelColor: '#EDE9FE',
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

export const SELECTABLE_COLORS: FactionColorId[] = ['amber', 'blue', 'emerald', 'crimson', 'violet'];

export function assignRivalColors(playerColor: FactionColorId): Record<AiFactionId, FactionColorId> {
  // Prefer crimson first for classic rivalry when player isn't crimson, then blue, violet, emerald, amber
  const priority: FactionColorId[] = ['crimson', 'blue', 'violet', 'emerald', 'amber'];
  const available = priority.filter((c) => c !== playerColor);
  return {
    ai1: available[0],
    ai2: available[1],
    ai3: available[2],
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
