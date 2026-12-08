import { useCallback, useEffect, useRef, useState } from 'react';
import { CampaignMapModal } from './components/CampaignMapModal';
import { EndOverlay } from './components/EndOverlay';
import { GameCanvas } from './components/GameCanvas';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { STATE_LEVELS } from './data/campaignLevels';
import { loadStateMapData } from './engine/mapLoader';
import {
  BattleSimulation,
  createBattleSimulation,
  getBattleStats,
} from './engine/rtsEngine';
import { soundFX } from './engine/sound';
import { CampaignSave, GamePhase, GameStats, StateLevelConfig } from './types/game';

const STORAGE_KEY = 'bharat_conquest_save_v1';

const DEFAULT_SAVE: CampaignSave = {
  unlockedLevel: 1,
  completedSlugs: [],
  unlockAll: false,
  bestTimes: {},
};

function loadSave(): CampaignSave {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<CampaignSave>;
    return {
      unlockedLevel: typeof parsed.unlockedLevel === 'number' ? parsed.unlockedLevel : 1,
      completedSlugs: Array.isArray(parsed.completedSlugs) ? parsed.completedSlugs : [],
      unlockAll: Boolean(parsed.unlockAll),
      bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

function persistSave(save: CampaignSave) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const [save, setSave] = useState<CampaignSave>(() => loadSave());
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [currentLevel, setCurrentLevel] = useState<StateLevelConfig>(() => {
    const initialSave = loadSave();
    const idx = Math.min(STATE_LEVELS.length - 1, Math.max(0, initialSave.unlockedLevel - 1));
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
    neutralPct: 100,
  });

  const simRef = useRef<BattleSimulation | null>(null);

  useEffect(() => {
    persistSave(save);
  }, [save]);

  const startLevel = useCallback(async (level: StateLevelConfig) => {
    setLoadingMap(true);
    setShowCampaignModal(false);
    setCurrentLevel(level);

    const mapData = await loadStateMapData(level);
    const sim = createBattleSimulation(mapData, level);
    simRef.current = sim;
    setStats(getBattleStats(sim));
    setPhase('PLAYING');
    setLoadingMap(false);
  }, []);

  const handleOutcome = useCallback(
    (outcome: 'WON' | 'LOST') => {
      if (outcome === 'LOST') {
        setPhase('LOST');
        return;
      }

      const elapsed = simRef.current?.elapsedSec ?? 0;
      setSave((prev) => {
        const nextCompleted = prev.completedSlugs.includes(currentLevel.slug)
          ? prev.completedSlugs
          : [...prev.completedSlugs, currentLevel.slug];
        const prevBest = prev.bestTimes[currentLevel.slug];
        const nextBest = prevBest === undefined ? elapsed : Math.min(prevBest, elapsed);
        const nextUnlocked = Math.min(
          STATE_LEVELS.length,
          Math.max(prev.unlockedLevel, currentLevel.level + 1)
        );

        const allDone = nextCompleted.length >= STATE_LEVELS.length;
        setPhase(allDone || currentLevel.level === STATE_LEVELS.length ? 'CAMPAIGN_COMPLETE' : 'WON');

        return {
          ...prev,
          unlockedLevel: nextUnlocked,
          completedSlugs: nextCompleted,
          bestTimes: {
            ...prev.bestTimes,
            [currentLevel.slug]: nextBest,
          },
        };
      });
    },
    [currentLevel]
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

  const handleNextLevel = useCallback(() => {
    const nextIdx = currentLevel.level; // level is 1-based, so level === next 0-based index
    if (nextIdx < STATE_LEVELS.length) {
      startLevel(STATE_LEVELS[nextIdx]);
    }
  }, [currentLevel, startLevel]);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#0F172A] text-slate-100">
      {phase === 'TITLE' ? (
        <div className="flex-1 overflow-y-auto">
          <TitleScreen
            save={save}
            onPlayCurrent={() => startLevel(currentLevel)}
            onOpenCampaign={() => setShowCampaignModal(true)}
          />
        </div>
      ) : (
        <>
          <TopHud
            level={currentLevel}
            stats={stats}
            phase={phase}
            muted={muted}
            onTogglePause={handleTogglePause}
            onRestart={() => startLevel(currentLevel)}
            onOpenCampaign={() => setShowCampaignModal(true)}
            onToggleMute={handleToggleMute}
          />

          {/* Compact mobile territory bar */}
          <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 py-1.5 flex items-center gap-3 text-[11px] font-mono tabular-nums">
            <span className="text-amber-400 font-semibold shrink-0">You {stats.playerPct}%</span>
            <div className="h-1.5 flex-1 rounded-sm bg-slate-800 overflow-hidden flex">
              <div className="bg-amber-500" style={{ width: `${stats.playerPct}%` }} />
              <div className="bg-slate-500" style={{ width: `${stats.neutralPct}%` }} />
              <div className="bg-red-600" style={{ width: `${stats.aiPct}%` }} />
            </div>
            <span className="text-red-400 font-semibold shrink-0">Rival {stats.aiPct}%</span>
          </div>

          <div className="relative flex-1 min-h-0 flex flex-col">
            {loadingMap ? (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-300">
                Preparing {currentLevel.name} District Cartography...
              </div>
            ) : (
              <GameCanvas
                simRef={simRef}
                phase={phase}
                onStatsTick={setStats}
                onOutcome={handleOutcome}
              />
            )}
          </div>
        </>
      )}

      {(phase === 'WON' || phase === 'LOST' || phase === 'PAUSED' || phase === 'CAMPAIGN_COMPLETE') && (
        <EndOverlay
          phase={phase}
          level={currentLevel}
          stats={stats}
          hasNextLevel={currentLevel.level < STATE_LEVELS.length}
          onNextLevel={handleNextLevel}
          onRetry={() => startLevel(currentLevel)}
          onResume={() => setPhase('PLAYING')}
          onOpenCampaign={() => setShowCampaignModal(true)}
        />
      )}

      {showCampaignModal && (
        <CampaignMapModal
          save={save}
          currentSlug={currentLevel.slug}
          onSelectLevel={(lvl) => startLevel(lvl)}
          onToggleUnlockAll={() =>
            setSave((prev) => ({ ...prev, unlockAll: !prev.unlockAll }))
          }
          onClose={() => setShowCampaignModal(false)}
        />
      )}
    </div>
  );
}
