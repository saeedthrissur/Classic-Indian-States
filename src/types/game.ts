export type Faction = 'player' | 'ai' | 'neutral';

export type DifficultyTier = 'Easy' | 'Normal' | 'Hard' | 'Very Hard';

export type GamePhase = 'TITLE' | 'PLAYING' | 'PAUSED' | 'WON' | 'LOST' | 'CAMPAIGN_COMPLETE';

export interface Point2D {
  x: number;
  y: number;
}

export interface DistrictPoly {
  id: string;
  name: string;
  sectorId: string;
  rings: Point2D[][]; // outer + holes in normalized canvas coords (0..1000, 0..700)
  centroid: Point2D;
}

export interface TerritoryNode {
  id: string;
  name: string;
  subDistricts: string[]; // official district names belonging to this node/sector
  x: number;
  y: number;
  radius: number;
  owner: Faction;
  troops: number;
  troopFrac: number;
  cap: number; // native passive cap (65), stacks can go higher via reinforcement
  prodRate: number; // base troops per second
  isCapital: boolean;
  neighbors: string[]; // adjacent territory IDs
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
  progress: number; // 0..1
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
  level: number; // 1..28
  slug: string;
  name: string;
  region: string;
  difficulty: DifficultyTier;
  officialDistrictCount: number;
  targetNodeCount: number; // clustered sectors or sub-nodes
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

export interface CampaignSave {
  unlockedLevel: number;
  completedSlugs: string[];
  unlockAll: boolean;
  bestTimes: Record<string, number>;
}

export interface GameStats {
  elapsedSec: number;
  troopsSent: number;
  captures: number;
  playerPct: number;
  aiPct: number;
  neutralPct: number;
}
