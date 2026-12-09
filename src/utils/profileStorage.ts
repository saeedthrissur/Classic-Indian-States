import { STATE_LEVELS } from '../data/campaignLevels';
import { SELECTABLE_COLORS } from '../data/factions';
import {
  CampaignSave,
  DifficultyMode,
  FactionColorId,
  PlayerProfile,
  ProfilesStore,
  RoundProgress,
} from '../types/game';

export const PROFILES_STORAGE_KEY = 'bharat_conquest_profiles_v1';
const SAVE_V2_KEY = 'bharat_conquest_save_v2';
const LEGACY_V1_KEY = 'bharat_conquest_save_v1';

const ALL_MODES: DifficultyMode[] = ['beginner', 'easy', 'medium', 'hard'];
const RIVAL_TIERS = [1, 2, 3, 4, 5, 6] as const;

function emptyRoundProgress(): RoundProgress {
  return { unlockedLevel: 1, completedSlugs: [], bestTimes: {} };
}

export function createEmptyProgress(): Record<DifficultyMode, Record<number, RoundProgress>> {
  const out = {} as Record<DifficultyMode, Record<number, RoundProgress>>;
  for (const m of ALL_MODES) {
    out[m] = {};
    for (const r of RIVAL_TIERS) {
      out[m][r] = emptyRoundProgress();
    }
  }
  return out;
}

export function createDefaultSave(playerColor: FactionColorId = 'amber'): CampaignSave {
  return {
    selectedMode: 'easy',
    selectedRivals: 1,
    unlockedRivalsByMode: {
      beginner: 1,
      easy: 1,
      medium: 1,
      hard: 1,
    },
    progress: createEmptyProgress(),
    unlockAll: false,
    playerColor,
  };
}

export function sanitizeSave(raw: Partial<CampaignSave> | null | undefined): CampaignSave {
  if (!raw || typeof raw !== 'object') return createDefaultSave();
  const base = createDefaultSave();
  const selectedMode =
    raw.selectedMode && ALL_MODES.includes(raw.selectedMode) ? raw.selectedMode : 'easy';
  const selectedRivals =
    typeof raw.selectedRivals === 'number' && raw.selectedRivals >= 1 && raw.selectedRivals <= 6
      ? (raw.selectedRivals as 1 | 2 | 3 | 4 | 5 | 6)
      : 1;
  const color =
    raw.playerColor && SELECTABLE_COLORS.includes(raw.playerColor) ? raw.playerColor : 'amber';

  for (const m of ALL_MODES) {
    const u = raw.unlockedRivalsByMode?.[m];
    if (typeof u === 'number' && u >= 1 && u <= 6) {
      base.unlockedRivalsByMode[m] = u;
    }
    for (const r of RIVAL_TIERS) {
      const rp = raw.progress?.[m]?.[r];
      if (rp) {
        base.progress[m][r] = {
          unlockedLevel: typeof rp.unlockedLevel === 'number' ? rp.unlockedLevel : 1,
          completedSlugs: Array.isArray(rp.completedSlugs) ? rp.completedSlugs : [],
          bestTimes: rp.bestTimes && typeof rp.bestTimes === 'object' ? rp.bestTimes : {},
        };
      }
    }
  }

  return {
    selectedMode,
    selectedRivals,
    unlockedRivalsByMode: base.unlockedRivalsByMode,
    progress: base.progress,
    unlockAll: Boolean(raw.unlockAll),
    playerColor: color,
  };
}

function migrateSingleSaveFromLegacyKeys(): CampaignSave | null {
  try {
    const v2Raw = localStorage.getItem(SAVE_V2_KEY);
    if (v2Raw) {
      return sanitizeSave(JSON.parse(v2Raw) as Partial<CampaignSave>);
    }

    const v1Raw = localStorage.getItem(LEGACY_V1_KEY);
    if (v1Raw) {
      const leg = JSON.parse(v1Raw) as {
        unlockedLevel?: number;
        completedSlugs?: string[];
        bestTimes?: Record<string, number>;
        unlockAll?: boolean;
        playerColor?: FactionColorId;
      };
      const color =
        leg.playerColor && SELECTABLE_COLORS.includes(leg.playerColor) ? leg.playerColor : 'amber';
      const migrated = createDefaultSave(color);
      migrated.unlockAll = Boolean(leg.unlockAll);
      migrated.progress.easy[1] = {
        unlockedLevel: typeof leg.unlockedLevel === 'number' ? leg.unlockedLevel : 1,
        completedSlugs: Array.isArray(leg.completedSlugs) ? leg.completedSlugs : [],
        bestTimes: leg.bestTimes && typeof leg.bestTimes === 'object' ? leg.bestTimes : {},
      };
      if (migrated.progress.easy[1].completedSlugs.length >= STATE_LEVELS.length) {
        migrated.unlockedRivalsByMode.easy = 2;
      }
      return migrated;
    }
  } catch {
    // ignore corrupt legacy storage
  }
  return null;
}

export function createNewProfileObject(
  name: string,
  color: FactionColorId = 'amber',
  existingSave?: CampaignSave
): PlayerProfile {
  const now = Date.now();
  const safeSave = existingSave ? sanitizeSave(existingSave) : createDefaultSave(color);
  const inferredPlaySec = inferPlayTimeFromSave(safeSave);
  const inferredWins = countTotalClears(safeSave);
  return {
    id: `prof-${now}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    createdAt: now,
    lastPlayedAt: now,
    totalPlayTimeSec: inferredPlaySec,
    battlesPlayed: inferredWins,
    battlesWon: inferredWins,
    save: safeSave,
  };
}

function inferPlayTimeFromSave(save: CampaignSave): number {
  let sum = 0;
  for (const m of ALL_MODES) {
    for (const r of RIVAL_TIERS) {
      const bt = save.progress[m]?.[r]?.bestTimes;
      if (!bt) continue;
      for (const sec of Object.values(bt)) {
        if (typeof sec === 'number' && Number.isFinite(sec)) {
          sum += sec;
        }
      }
    }
  }
  return Math.round(sum);
}

function countTotalClears(save: CampaignSave): number {
  let total = 0;
  for (const m of ALL_MODES) {
    for (const r of RIVAL_TIERS) {
      total += save.progress[m]?.[r]?.completedSlugs.length ?? 0;
    }
  }
  return total;
}

export function loadProfilesStore(defaultProfileName: string): ProfilesStore {
  try {
    const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProfilesStore>;
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const sanitizedProfiles: PlayerProfile[] = parsed.profiles
          .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string')
          .map((p) => {
            const safeSave = sanitizeSave(p.save);
            const inferredTime = inferPlayTimeFromSave(safeSave);
            const inferredWins = countTotalClears(safeSave);
            return {
              id: p.id,
              name: p.name.trim() || defaultProfileName,
              createdAt: typeof p.createdAt === 'number' ? p.createdAt : Date.now(),
              lastPlayedAt: typeof p.lastPlayedAt === 'number' ? p.lastPlayedAt : Date.now(),
              totalPlayTimeSec:
                typeof p.totalPlayTimeSec === 'number' && p.totalPlayTimeSec >= 0
                  ? p.totalPlayTimeSec
                  : inferredTime,
              battlesPlayed:
                typeof p.battlesPlayed === 'number' && p.battlesPlayed >= 0
                  ? p.battlesPlayed
                  : inferredWins,
              battlesWon:
                typeof p.battlesWon === 'number' && p.battlesWon >= 0
                  ? p.battlesWon
                  : inferredWins,
              save: safeSave,
            };
          });

        if (sanitizedProfiles.length > 0) {
          const hasActive = sanitizedProfiles.some((p) => p.id === parsed.activeProfileId);
          return {
            activeProfileId: hasActive ? (parsed.activeProfileId as string) : sanitizedProfiles[0].id,
            profiles: sanitizedProfiles,
          };
        }
      }
    }
  } catch {
    // ignore corrupt profiles storage
  }

  // First run or migration from v2 / v1 single-user save
  const migratedSave = migrateSingleSaveFromLegacyKeys();
  const initialProfile = createNewProfileObject(
    defaultProfileName,
    migratedSave?.playerColor ?? 'amber',
    migratedSave ?? undefined
  );
  return {
    activeProfileId: initialProfile.id,
    profiles: [initialProfile],
  };
}

export function persistProfilesStore(store: ProfilesStore) {
  try {
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota / private mode errors
  }
}

export function getSuggestedNextColor(existingProfiles: PlayerProfile[]): FactionColorId {
  const used = new Set(existingProfiles.map((p) => p.save.playerColor));
  const unused = SELECTABLE_COLORS.find((c) => !used.has(c));
  return unused ?? SELECTABLE_COLORS[existingProfiles.length % SELECTABLE_COLORS.length];
}

const MODE_BASE_SCORE: Record<DifficultyMode, number> = {
  beginner: 10,
  easy: 15,
  medium: 25,
  hard: 40,
};

export interface LeaderboardEntry {
  profile: PlayerProfile;
  rank: number;
  score: number;
  totalClears: number;
  uniqueStatesCount: number;
  furthestMode: DifficultyMode;
  furthestRivals: number;
  furthestLevel: number;
  furthestClearedCount: number;
  totalPlayTimeSec: number;
  battlesWon: number;
  battlesPlayed: number;
  pointsBehindLeader: number;
  pointsBehindAbove: number;
}

export function computeProfileLeaderboard(profiles: PlayerProfile[]): LeaderboardEntry[] {
  const rawEntries = profiles.map((profile) => {
    const { save } = profile;
    let score = 0;
    let totalClears = 0;
    const uniqueSlugs = new Set<string>();

    let furthestMode: DifficultyMode = save.selectedMode;
    let furthestRivals = save.selectedRivals;
    let furthestLevel = save.progress[save.selectedMode]?.[save.selectedRivals]?.unlockedLevel ?? 1;
    let furthestClearedCount =
      save.progress[save.selectedMode]?.[save.selectedRivals]?.completedSlugs.length ?? 0;
    let highestWeight = -1;

    for (let mIdx = 0; mIdx < ALL_MODES.length; mIdx++) {
      const m = ALL_MODES[mIdx];
      for (const r of RIVAL_TIERS) {
        const rp = save.progress[m]?.[r];
        if (!rp) continue;
        const clears = rp.completedSlugs.length;
        if (clears > 0) {
          const perState = MODE_BASE_SCORE[m] + (r - 1) * 5;
          const roundBonus = clears >= STATE_LEVELS.length ? 50 : 0;
          score += clears * perState + roundBonus;
          totalClears += clears;
          for (const slug of rp.completedSlugs) {
            uniqueSlugs.add(slug);
          }
        }
        if (clears > 0 || rp.unlockedLevel > 1) {
          const weight = mIdx * 1000 + r * 100 + Math.max(clears, rp.unlockedLevel - 1);
          if (weight > highestWeight) {
            highestWeight = weight;
            furthestMode = m;
            furthestRivals = r;
            furthestLevel = rp.unlockedLevel;
            furthestClearedCount = clears;
          }
        }
      }
    }

    const totalPlayTimeSec = Math.round(profile.totalPlayTimeSec ?? inferPlayTimeFromSave(save));
    const battlesWon = profile.battlesWon ?? totalClears;
    const battlesPlayed = Math.max(battlesWon, profile.battlesPlayed ?? battlesWon);

    return {
      profile,
      score,
      totalClears,
      uniqueStatesCount: uniqueSlugs.size,
      furthestMode,
      furthestRivals,
      furthestLevel,
      furthestClearedCount,
      totalPlayTimeSec,
      battlesWon,
      battlesPlayed,
    };
  });

  rawEntries.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.totalClears !== a.totalClears) return b.totalClears - a.totalClears;
    if (a.totalPlayTimeSec !== b.totalPlayTimeSec) return a.totalPlayTimeSec - b.totalPlayTimeSec;
    return a.profile.createdAt - b.profile.createdAt;
  });

  const leaderScore = rawEntries[0]?.score ?? 0;

  return rawEntries.map((entry, idx) => {
    const prevScore = idx > 0 ? rawEntries[idx - 1].score : entry.score;
    return {
      ...entry,
      rank: idx + 1,
      pointsBehindLeader: Math.max(0, leaderScore - entry.score),
      pointsBehindAbove: Math.max(0, prevScore - entry.score),
    };
  });
}

export function formatPlayDuration(totalSec: number, lang: 'ml' | 'en'): string {
  const s = Math.max(0, Math.round(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (lang === 'ml') {
    if (hrs > 0) return `${hrs}മ ${mins}മി`;
    if (mins > 0) return `${mins}മി ${secs}സെ`;
    return `${secs}സെ`;
  }
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}
