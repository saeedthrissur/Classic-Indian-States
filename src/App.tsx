import { useCallback, useEffect, useRef, useState } from 'react';
import { CampaignMapModal } from './components/CampaignMapModal';
import { EndOverlay } from './components/EndOverlay';
import { GameCanvas } from './components/GameCanvas';
import { OfflineIndicator } from './components/PWAInstallButton';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { STATE_LEVELS } from './data/campaignLevels';
import { assignRivalColors, FACTION_PALETTES, SELECTABLE_COLORS } from './data/factions';
import { loadStateMapData } from './engine/mapLoader';
import {
  BattleSimulation,
  createBattleSimulation,
  getBattleStats,
} from './engine/rtsEngine';
import { soundFX } from './engine/sound';
import { getStateDisplayName, Lang, UI_TEXT } from './i18n/translations';
import {
  CampaignSave,
  DifficultyMode,
  FactionColorId,
  GamePhase,
  GameStats,
  RoundProgress,
  StateLevelConfig,
} from './types/game';

const STORAGE_KEY = 'bharat_conquest_save_v2';
const LEGACY_KEY = 'bharat_conquest_save_v1';
const LANG_KEY = 'bharat_conquest_lang_v1';

const ALL_MODES: DifficultyMode[] = ['beginner', 'easy', 'medium', 'hard'];
const RIVAL_TIERS = [1, 2, 3, 4, 5, 6] as const;

function emptyRoundProgress(): RoundProgress {
  return { unlockedLevel: 1, completedSlugs: [], bestTimes: {} };
}

function createEmptyProgress(): Record<DifficultyMode, Record<number, RoundProgress>> {
  const out = {} as Record<DifficultyMode, Record<number, RoundProgress>>;
  for (const m of ALL_MODES) {
    out[m] = {};
    for (const r of RIVAL_TIERS) {
      out[m][r] = emptyRoundProgress();
    }
  }
  return out;
}

function createDefaultSave(playerColor: FactionColorId = 'amber'): CampaignSave {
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

function loadSave(): CampaignSave {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CampaignSave>;
      const base = createDefaultSave();
      const selectedMode =
        parsed.selectedMode && ALL_MODES.includes(parsed.selectedMode)
          ? parsed.selectedMode
          : 'easy';
      const selectedRivals =
        typeof parsed.selectedRivals === 'number' &&
        parsed.selectedRivals >= 1 &&
        parsed.selectedRivals <= 6
          ? (parsed.selectedRivals as 1 | 2 | 3 | 4 | 5 | 6)
          : 1;
      const color =
        parsed.playerColor && SELECTABLE_COLORS.includes(parsed.playerColor)
          ? parsed.playerColor
          : 'amber';

      for (const m of ALL_MODES) {
        const u = parsed.unlockedRivalsByMode?.[m];
        if (typeof u === 'number' && u >= 1 && u <= 6) {
          base.unlockedRivalsByMode[m] = u;
        }
        for (const r of RIVAL_TIERS) {
          const rp = parsed.progress?.[m]?.[r];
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
        unlockAll: Boolean(parsed.unlockAll),
        playerColor: color,
      };
    }

    // Migrate legacy v1 save seamlessly into easy / 1 rival
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    if (legacyRaw) {
      const leg = JSON.parse(legacyRaw) as {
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

    return createDefaultSave();
  } catch {
    return createDefaultSave();
  }
}

function loadLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'ml') return saved;
  } catch {
    // ignore
  }
  return 'ml';
}

function persistSave(save: CampaignSave) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // ignore
  }
}

function getNextRoundTarget(
  mode: DifficultyMode,
  rivals: 1 | 2 | 3 | 4 | 5 | 6
): { mode: DifficultyMode; rivals: 1 | 2 | 3 | 4 | 5 | 6 } | null {
  if (rivals < 6) {
    return { mode, rivals: (rivals + 1) as 1 | 2 | 3 | 4 | 5 | 6 };
  }
  const idx = ALL_MODES.indexOf(mode);
  if (idx >= 0 && idx < ALL_MODES.length - 1) {
    return { mode: ALL_MODES[idx + 1], rivals: 1 };
  }
  return null;
}

export default function App() {
  const [save, setSave] = useState<CampaignSave>(() => loadSave());
  const [lang, setLang] = useState<Lang>(() => loadLang());
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [currentLevel, setCurrentLevel] = useState<StateLevelConfig>(() => {
    const init = loadSave();
    const prog = init.progress[init.selectedMode][init.selectedRivals];
    const idx = Math.min(STATE_LEVELS.length - 1, Math.max(0, prog.unlockedLevel - 1));
    return STATE_LEVELS[idx];
  });
  const [loadingMap, setLoadingMap] = useState(false);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [muted, setMuted] = useState(false);
  const [stats, setStats] = useState<GameStats>({
    elapsedSec: 0,
    troopsSent: 0,
    captures: 0,
    playerPct: 0,
    aiPct: 0,
    aiBreakdown: [],
    neutralPct: 100,
  });

  const simRef = useRef<BattleSimulation | null>(null);

  useEffect(() => {
    persistSave(save);
  }, [save]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const startLevel = useCallback(
    async (
      level: StateLevelConfig,
      overrideColor?: FactionColorId,
      overrideMode?: DifficultyMode,
      overrideRivals?: 1 | 2 | 3 | 4 | 5 | 6
    ) => {
      setLoadingMap(true);
      setShowCampaignModal(false);
      setCurrentLevel(level);

      const mode = overrideMode ?? save.selectedMode;
      const rivals = overrideRivals ?? save.selectedRivals;
      const color = overrideColor ?? save.playerColor;

      const mapData = await loadStateMapData(level);
      const sim = createBattleSimulation(mapData, level, color, mode, rivals);
      simRef.current = sim;
      setStats(getBattleStats(sim));
      setPhase('PLAYING');
      setLoadingMap(false);
    },
    [save.playerColor, save.selectedMode, save.selectedRivals]
  );

  const handleSelectColor = useCallback((color: FactionColorId) => {
    setSave((prev) => ({ ...prev, playerColor: color }));
    if (simRef.current) {
      simRef.current.playerColor = color;
      simRef.current.aiColors = assignRivalColors(color);
      setStats(getBattleStats(simRef.current));
    }
  }, []);

  const handleSelectMode = useCallback((mode: DifficultyMode) => {
    setSave((prev) => {
      const unlockedMax = prev.unlockedRivalsByMode[mode] ?? 1;
      const nextRivals = (
        prev.unlockAll || prev.selectedRivals <= unlockedMax ? prev.selectedRivals : unlockedMax
      ) as 1 | 2 | 3 | 4 | 5 | 6;
      const rp = prev.progress[mode][nextRivals];
      const idx = Math.min(STATE_LEVELS.length - 1, Math.max(0, rp.unlockedLevel - 1));
      setCurrentLevel(STATE_LEVELS[idx]);
      return {
        ...prev,
        selectedMode: mode,
        selectedRivals: nextRivals,
      };
    });
  }, []);

  const handleSelectRivals = useCallback((rivals: 1 | 2 | 3 | 4 | 5 | 6) => {
    setSave((prev) => {
      const rp = prev.progress[prev.selectedMode][rivals];
      const idx = Math.min(STATE_LEVELS.length - 1, Math.max(0, rp.unlockedLevel - 1));
      setCurrentLevel(STATE_LEVELS[idx]);
      return {
        ...prev,
        selectedRivals: rivals,
      };
    });
  }, []);

  const handleResetGame = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_KEY);
    } catch {
      // ignore
    }
    const fresh = createDefaultSave('amber');
    persistSave(fresh);
    setSave(fresh);
    simRef.current = null;
    setCurrentLevel(STATE_LEVELS[0]);
    setShowCampaignModal(false);
    setPhase('TITLE');
  }, []);

  const handleOutcome = useCallback(
    (outcome: 'WON' | 'LOST') => {
      if (outcome === 'LOST') {
        setPhase('LOST');
        return;
      }

      const sim = simRef.current;
      const activeMode = sim?.difficultyMode ?? save.selectedMode;
      const activeRivals = sim?.rivalCount ?? save.selectedRivals;
      const elapsed = sim?.elapsedSec ?? 0;

      setSave((prev) => {
        const curRound = prev.progress[activeMode][activeRivals];
        const nextCompleted = curRound.completedSlugs.includes(currentLevel.slug)
          ? curRound.completedSlugs
          : [...curRound.completedSlugs, currentLevel.slug];
        const prevBest = curRound.bestTimes[currentLevel.slug];
        const nextBest = prevBest === undefined ? elapsed : Math.min(prevBest, elapsed);
        const nextUnlockedLvl = Math.min(
          STATE_LEVELS.length,
          Math.max(curRound.unlockedLevel, currentLevel.level + 1)
        );

        const roundCleared = nextCompleted.length >= STATE_LEVELS.length;
        const nextUnlockedRival = roundCleared
          ? Math.min(6, Math.max(prev.unlockedRivalsByMode[activeMode], activeRivals + 1))
          : prev.unlockedRivalsByMode[activeMode];

        if (roundCleared && currentLevel.level === STATE_LEVELS.length) {
          const target = getNextRoundTarget(activeMode, activeRivals);
          setPhase(target ? 'ROUND_COMPLETE' : 'CAMPAIGN_COMPLETE');
        } else if (roundCleared && curRound.completedSlugs.length < STATE_LEVELS.length) {
          const target = getNextRoundTarget(activeMode, activeRivals);
          setPhase(target ? 'ROUND_COMPLETE' : 'CAMPAIGN_COMPLETE');
        } else {
          setPhase('WON');
        }

        return {
          ...prev,
          unlockedRivalsByMode: {
            ...prev.unlockedRivalsByMode,
            [activeMode]: nextUnlockedRival,
          },
          progress: {
            ...prev.progress,
            [activeMode]: {
              ...prev.progress[activeMode],
              [activeRivals]: {
                unlockedLevel: nextUnlockedLvl,
                completedSlugs: nextCompleted,
                bestTimes: {
                  ...curRound.bestTimes,
                  [currentLevel.slug]: nextBest,
                },
              },
            },
          },
        };
      });
    },
    [currentLevel, save.selectedMode, save.selectedRivals]
  );

  const handleTogglePause = useCallback(() => {
    setPhase((p) => (p === 'PLAYING' ? 'PAUSED' : p === 'PAUSED' ? 'PLAYING' : p));
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundFX.muted = next;
      return next;
    });
  }, []);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'ml' ? 'en' : 'ml'));
  }, []);

  const handleNextLevel = useCallback(() => {
    const nextIdx = currentLevel.level;
    if (nextIdx < STATE_LEVELS.length) {
      startLevel(STATE_LEVELS[nextIdx]);
    }
  }, [currentLevel, startLevel]);

  const activeSimMode = simRef.current?.difficultyMode ?? save.selectedMode;
  const activeSimRivals = simRef.current?.rivalCount ?? save.selectedRivals;
  const nextRoundTarget = getNextRoundTarget(activeSimMode, activeSimRivals);

  const handleAdvanceRound = useCallback(() => {
    if (!nextRoundTarget) return;
    setSave((prev) => ({
      ...prev,
      selectedMode: nextRoundTarget.mode,
      selectedRivals: nextRoundTarget.rivals,
    }));
    startLevel(STATE_LEVELS[0], save.playerColor, nextRoundTarget.mode, nextRoundTarget.rivals);
  }, [nextRoundTarget, save.playerColor, startLevel]);

  const t = UI_TEXT[lang];
  const stateLabel = getStateDisplayName(currentLevel.slug, currentLevel.name, lang);
  const playerPal = FACTION_PALETTES[save.playerColor];

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#0F172A] text-slate-100">
      <OfflineIndicator lang={lang} />

      {phase === 'TITLE' ? (
        <div className="flex-1 overflow-y-auto">
          <TitleScreen
            save={save}
            lang={lang}
            onToggleLang={handleToggleLang}
            onSelectColor={handleSelectColor}
            onSelectMode={handleSelectMode}
            onSelectRivals={handleSelectRivals}
            onPlayCurrent={() => startLevel(currentLevel)}
            onOpenCampaign={() => setShowCampaignModal(true)}
            onResetGame={handleResetGame}
          />
        </div>
      ) : (
        <>
          <TopHud
            level={currentLevel}
            stats={stats}
            phase={phase}
            muted={muted}
            lang={lang}
            playerColor={save.playerColor}
            difficultyMode={activeSimMode}
            rivalCount={activeSimRivals}
            onTogglePause={handleTogglePause}
            onRestart={() => startLevel(currentLevel, save.playerColor, activeSimMode, activeSimRivals)}
            onOpenCampaign={() => setShowCampaignModal(true)}
            onToggleMute={handleToggleMute}
          />

          {/* Compact mobile multi-faction territory bar */}
          <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 py-1.5 flex items-center gap-3 text-[11px] font-mono tabular-nums">
            <span className="font-semibold shrink-0 font-sans" style={{ color: playerPal.squad }}>
              {t.you} {stats.playerPct}%
            </span>
            <div className="h-1.5 flex-1 rounded-sm bg-slate-800 overflow-hidden flex">
              <div style={{ width: `${stats.playerPct}%`, backgroundColor: playerPal.swatchHex }} />
              <div className="bg-slate-500" style={{ width: `${stats.neutralPct}%` }} />
              {stats.aiBreakdown.map((ai) => (
                <div
                  key={ai.owner}
                  style={{
                    width: `${ai.pct}%`,
                    backgroundColor: FACTION_PALETTES[ai.colorId].swatchHex,
                  }}
                />
              ))}
            </div>
            <span className="text-red-400 font-semibold shrink-0 font-sans">
              {t.rival} {stats.aiPct}%
            </span>
          </div>

          <div className="relative flex-1 min-h-0 flex flex-col">
            {loadingMap ? (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-300">
                {t.loadingMap(stateLabel)}
              </div>
            ) : (
              <GameCanvas
                simRef={simRef}
                phase={phase}
                lang={lang}
                onStatsTick={setStats}
                onOutcome={handleOutcome}
              />
            )}
          </div>
        </>
      )}

      {(phase === 'WON' ||
        phase === 'LOST' ||
        phase === 'PAUSED' ||
        phase === 'ROUND_COMPLETE' ||
        phase === 'CAMPAIGN_COMPLETE') && (
        <EndOverlay
          phase={phase}
          level={currentLevel}
          stats={stats}
          lang={lang}
          difficultyMode={activeSimMode}
          rivalCount={activeSimRivals}
          nextRoundTarget={nextRoundTarget}
          hasNextLevel={currentLevel.level < STATE_LEVELS.length}
          onNextLevel={handleNextLevel}
          onAdvanceRound={handleAdvanceRound}
          onRetry={() => startLevel(currentLevel, save.playerColor, activeSimMode, activeSimRivals)}
          onResume={() => setPhase('PLAYING')}
          onOpenCampaign={() => setShowCampaignModal(true)}
        />
      )}

      {showCampaignModal && (
        <CampaignMapModal
          save={save}
          lang={lang}
          currentSlug={currentLevel.slug}
          onSelectLevel={(lvl) => startLevel(lvl)}
          onSelectColor={handleSelectColor}
          onSelectMode={handleSelectMode}
          onSelectRivals={handleSelectRivals}
          onToggleUnlockAll={() =>
            setSave((prev) => ({ ...prev, unlockAll: !prev.unlockAll }))
          }
          onToggleLang={handleToggleLang}
          onResetGame={handleResetGame}
          onClose={() => setShowCampaignModal(false)}
        />
      )}
    </div>
  );
}
