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
import { CampaignSave, FactionColorId, GamePhase, GameStats, StateLevelConfig } from './types/game';

const STORAGE_KEY = 'bharat_conquest_save_v1';
const LANG_KEY = 'bharat_conquest_lang_v1';

const DEFAULT_SAVE: CampaignSave = {
  unlockedLevel: 1,
  completedSlugs: [],
  unlockAll: false,
  bestTimes: {},
  playerColor: 'amber',
};

function loadSave(): CampaignSave {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<CampaignSave>;
    const color =
      parsed.playerColor && SELECTABLE_COLORS.includes(parsed.playerColor)
        ? parsed.playerColor
        : 'amber';
    return {
      unlockedLevel: typeof parsed.unlockedLevel === 'number' ? parsed.unlockedLevel : 1,
      completedSlugs: Array.isArray(parsed.completedSlugs) ? parsed.completedSlugs : [],
      unlockAll: Boolean(parsed.unlockAll),
      bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
      playerColor: color,
    };
  } catch {
    return DEFAULT_SAVE;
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

export default function App() {
  const [save, setSave] = useState<CampaignSave>(() => loadSave());
  const [lang, setLang] = useState<Lang>(() => loadLang());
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
    async (level: StateLevelConfig, overrideColor?: FactionColorId) => {
      setLoadingMap(true);
      setShowCampaignModal(false);
      setCurrentLevel(level);

      const mapData = await loadStateMapData(level);
      const sim = createBattleSimulation(mapData, level, overrideColor ?? save.playerColor);
      simRef.current = sim;
      setStats(getBattleStats(sim));
      setPhase('PLAYING');
      setLoadingMap(false);
    },
    [save.playerColor]
  );

  const handleSelectColor = useCallback((color: FactionColorId) => {
    setSave((prev) => ({ ...prev, playerColor: color }));
    if (simRef.current) {
      simRef.current.playerColor = color;
      simRef.current.aiColors = assignRivalColors(color);
      setStats(getBattleStats(simRef.current));
    }
  }, []);

  const handleResetGame = useCallback(() => {
    setSave((prev) => {
      const freshSave: CampaignSave = { ...DEFAULT_SAVE, playerColor: prev.playerColor };
      persistSave(freshSave);
      return freshSave;
    });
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

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'ml' ? 'en' : 'ml'));
  }, []);

  const handleNextLevel = useCallback(() => {
    const nextIdx = currentLevel.level;
    if (nextIdx < STATE_LEVELS.length) {
      startLevel(STATE_LEVELS[nextIdx]);
    }
  }, [currentLevel, startLevel]);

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
            onTogglePause={handleTogglePause}
            onRestart={() => startLevel(currentLevel)}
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

      {(phase === 'WON' || phase === 'LOST' || phase === 'PAUSED' || phase === 'CAMPAIGN_COMPLETE') && (
        <EndOverlay
          phase={phase}
          level={currentLevel}
          stats={stats}
          lang={lang}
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
          lang={lang}
          currentSlug={currentLevel.slug}
          onSelectLevel={(lvl) => startLevel(lvl)}
          onSelectColor={handleSelectColor}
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
