export type FactionColorId =
  | 'amber'
  | 'blue'
  | 'emerald'
  | 'crimson'
  | 'violet'
  | 'cyan'
  | 'rose'
  | 'orange'
  | 'lime'
  | 'indigo';

export type AiFactionId = 'ai1' | 'ai2' | 'ai3' | 'ai4' | 'ai5' | 'ai6';

export type Faction = 'player' | 'neutral' | AiFactionId;

export type DifficultyMode = 'beginner' | 'easy' | 'medium' | 'hard';

export type DifficultyTier = 'Easy' | 'Normal' | 'Hard' | 'Very Hard';

export type ThemeMode = 'dark' | 'light';

export type FontScale = 'small' | 'normal' | 'large';

export interface AppSettings {
  theme: ThemeMode;
  fontScale: FontScale;
  soundEnabled: boolean;
  musicEnabled: boolean;
}

export type GamePhase = 'TITLE' | 'PLAYING' | 'PAUSED' | 'WON' | 'LOST' | 'ROUND_COMPLETE' | 'CAMPAIGN_COMPLETE';

export interface Point2D {
  x: number;
  y: number;
}

export interface DistrictPoly {
  id: string;
  name: string;
  sectorId: string;
  rings: Point2D[][];
  centroid: Point2D;
}

export interface TerritoryNode {
  id: string;
  name: string;
  subDistricts: string[];
  x: number;
  y: number;
  radius: number;
  owner: Faction;
  troops: number;
  troopFrac: number;
  cap: number;
  prodRate: number;
  isCapital: boolean;
  neighbors: string[];
}

export interface MarchingSquad {
  id: string;
  fromId: string;
  toId: string;
  owner: Exclude<Faction, 'neutral'>;
  troops: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number;
  speedPxPerSec: number;
  totalDist: number;
}

export interface VisualPulse {
  id: string;
  x: number;
  y: number;
  color: string;
  age: number;
  duration: number;
  maxRadius: number;
  label?: string;
}

export interface StateMapData {
  slug: string;
  stateName: string;
  districtPolys: DistrictPoly[];
  nodes: Omit<TerritoryNode, 'owner' | 'troops' | 'troopFrac' | 'cap' | 'prodRate' | 'isCapital'>[];
  viewBox: { width: number; height: number };
  isFallback?: boolean;
}

export interface StateLevelConfig {
  level: number;
  slug: string;
  name: string;
  region: string;
  difficulty: DifficultyTier;
  officialDistrictCount: number;
  targetNodeCount: number;
  aiFactionCount: 1 | 2 | 3;
  playerStartNodes: number;
  aiStartNodes: number;
  playerStartTroops: number;
  aiStartTroops: number;
  neutralTroopsRange: [number, number];
  aiProdMult: number;
  aiThinkIntervalSec: number;
  aiMinReserve: number;
  aiMultiStrikeChance: number;
  subtitle: string;
}

export interface IndiaOverviewRegion {
  name: string;
  isUT: boolean;
  slug?: string;
  rings: Point2D[][];
  centroid: Point2D;
}

export interface RoundProgress {
  unlockedLevel: number;
  completedSlugs: string[];
  bestTimes: Record<string, number>;
}

export interface CampaignSave {
  selectedMode: DifficultyMode;
  selectedRivals: 1 | 2 | 3 | 4 | 5 | 6; // 1 = 2 teams, ..., 6 = 7 teams
  unlockedRivalsByMode: Record<DifficultyMode, number>; // highest unlocked rival count (1..6)
  progress: Record<DifficultyMode, Record<number, RoundProgress>>;
  unlockAll: boolean;
  playerColor: FactionColorId;
}

export interface PlayerProfile {
  id: string;
  name: string;
  createdAt: number;
  lastPlayedAt: number;
  totalPlayTimeSec?: number;
  battlesPlayed?: number;
  battlesWon?: number;
  save: CampaignSave;
}

export interface ProfilesStore {
  activeProfileId: string;
  profiles: PlayerProfile[];
}

export interface GameStats {
  elapsedSec: number;
  troopsSent: number;
  captures: number;
  playerPct: number;
  aiPct: number;
  aiBreakdown: { owner: AiFactionId; colorId: FactionColorId; pct: number }[];
  neutralPct: number;
}
