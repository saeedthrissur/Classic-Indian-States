import { useCallback, useEffect, useRef, useState } from 'react';
import { CampaignMapModal } from './components/CampaignMapModal';
import { EndOverlay } from './components/EndOverlay';
import { GameCanvas } from './components/GameCanvas';
import { ProfileModal } from './components/ProfileModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { SettingsModal } from './components/SettingsModal';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { STATE_LEVELS } from './data/campaignLevels';
import { assignRivalColors, FACTION_PALETTES } from './data/factions';
import { loadStateMapData } from './engine/mapLoader';
import {
  BattleSimulation,
  createBattleSimulation,
  getBattleStats,
} from './engine/rtsEngine';
import { soundFX } from './engine/sound';
import { getStateDisplayName, Lang, UI_TEXT } from './i18n/translations';
import {
  AppSettings,
  CampaignSave,
  DifficultyMode,
  FactionColorId,
  GamePhase,
  GameStats,
  PlayerProfile,
  ProfilesStore,
  StateLevelConfig,
} from './types/game';
import {
  createDefaultSave,
  createNewProfileObject,
  loadProfilesStore,
  persistProfilesStore,
} from './utils/profileStorage';

const LANG_KEY = 'bharat_conquest_lang_v1';
const SETTINGS_KEY = 'bharat_conquest_settings_v1';
const ALL_MODES: DifficultyMode[] = ['beginner', 'easy', 'medium', 'hard'];

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  fontScale: 'normal',
  soundEnabled: true,
  musicEnabled: true,
};

function loadLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'ml') return saved;
  } catch {
    // ignore
  }
  return 'ml';
}

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      theme: parsed.theme === 'light' || parsed.theme === 'dark' ? parsed.theme : 'dark',
      fontScale:
        parsed.fontScale === 'small' || parsed.fontScale === 'normal' || parsed.fontScale === 'large'
          ? parsed.fontScale
          : 'normal',
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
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

function getActiveProfile(store: ProfilesStore): PlayerProfile {
  return store.profiles.find((p) => p.id === store.activeProfileId) ?? store.profiles[0];
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => loadLang());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [store, setStore] = useState<ProfilesStore>(() =>
    loadProfilesStore(UI_TEXT[loadLang()].defaultPlayerName)
  );
  const [phase, setPhase] = useState<GamePhase>('TITLE');
  const [currentLevel, setCurrentLevel] = useState<StateLevelConfig>(() => {
    const initStore = loadProfilesStore(UI_TEXT[loadLang()].defaultPlayerName);
    const activeSave = getActiveProfile(initStore).save;
    const prog = activeSave.progress[activeSave.selectedMode][activeSave.selectedRivals];
    const idx = Math.min(STATE_LEVELS.length - 1, Math.max(0, prog.unlockedLevel - 1));
    return STATE_LEVELS[idx];
  });
  const [loadingMap, setLoadingMap] = useState(false);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [profileModalTab, setProfileModalTab] = useState<'accounts' | 'leaderboard' | null>(null);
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
  const committedBattleSecRef = useRef<number>(0);

  const activeProfile = getActiveProfile(store);
  const save = activeProfile.save;

  useEffect(() => {
    persistProfilesStore(store);
  }, [store]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    const rootPx =
      settings.fontScale === 'small' ? '14px' : settings.fontScale === 'large' ? '18px' : '16px';
    document.documentElement.style.fontSize = rootPx;
    soundFX.setSoundEnabled(settings.soundEnabled);
    soundFX.setMusicEnabled(settings.musicEnabled);
  }, [settings]);

  // Unlock Web Audio cleanly on first pointer/key interaction
  useEffect(() => {
    const unlockAudio = () => {
      soundFX.unlock();
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  const updateActiveProfile = useCallback(
    (updater: (profile: PlayerProfile) => PlayerProfile) => {
      setStore((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) => (p.id === prev.activeProfileId ? updater(p) : p)),
      }));
    },
    []
  );

  const updateActiveSave = useCallback(
    (updater: (prevSave: CampaignSave) => CampaignSave) => {
      updateActiveProfile((prof) => ({
        ...prof,
        lastPlayedAt: Date.now(),
        save: updater(prof.save),
      }));
    },
    [updateActiveProfile]
  );

  const commitActiveBattleTime = useCallback(
    (outcomeForCounter?: 'WON' | 'LOST') => {
      const sim = simRef.current;
      if (!sim) return;
      const deltaSec = Math.max(0, Math.round(sim.elapsedSec - committedBattleSecRef.current));
      committedBattleSecRef.current = sim.elapsedSec;
      const shouldIncrementPlayed = Boolean(outcomeForCounter);

      if (deltaSec === 0 && !shouldIncrementPlayed) return;

      updateActiveProfile((prof) => ({
        ...prof,
        lastPlayedAt: Date.now(),
        totalPlayTimeSec: (prof.totalPlayTimeSec ?? 0) + deltaSec,
        battlesPlayed: (prof.battlesPlayed ?? 0) + (shouldIncrementPlayed ? 1 : 0),
        battlesWon: (prof.battlesWon ?? 0) + (outcomeForCounter === 'WON' ? 1 : 0),
      }));
    },
    [updateActiveProfile]
  );

  const startLevel = useCallback(
    async (
      level: StateLevelConfig,
      overrideColor?: FactionColorId,
      overrideMode?: DifficultyMode,
      overrideRivals?: 1 | 2 | 3 | 4 | 5 | 6
    ) => {
      commitActiveBattleTime();
      committedBattleSecRef.current = 0;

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
    [commitActiveBattleTime, save.playerColor, save.selectedMode, save.selectedRivals]
  );

  const handleSelectColor = useCallback(
    (color: FactionColorId) => {
      updateActiveSave((prev) => ({ ...prev, playerColor: color }));
      if (simRef.current) {
        simRef.current.playerColor = color;
        simRef.current.aiColors = assignRivalColors(color);
        setStats(getBattleStats(simRef.current));
      }
    },
    [updateActiveSave]
  );

  const handleSelectMode = useCallback(
    (mode: DifficultyMode) => {
      updateActiveSave((prev) => {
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
    },
    [updateActiveSave]
  );

  const handleSelectRivals = useCallback(
    (rivals: 1 | 2 | 3 | 4 | 5 | 6) => {
      updateActiveSave((prev) => {
        const rp = prev.progress[prev.selectedMode][rivals];
        const idx = Math.min(STATE_LEVELS.length - 1, Math.max(0, rp.unlockedLevel - 1));
        setCurrentLevel(STATE_LEVELS[idx]);
        return {
          ...prev,
          selectedRivals: rivals,
        };
      });
    },
    [updateActiveSave]
  );

  const handleResetActiveProfile = useCallback(() => {
    committedBattleSecRef.current = 0;
    updateActiveProfile((prof) => ({
      ...prof,
      lastPlayedAt: Date.now(),
      totalPlayTimeSec: 0,
      battlesPlayed: 0,
      battlesWon: 0,
      save: createDefaultSave(prof.save.playerColor),
    }));
    simRef.current = null;
    setCurrentLevel(STATE_LEVELS[0]);
    setShowCampaignModal(false);
    setPhase('TITLE');
  }, [updateActiveProfile]);

  const handleSelectProfile = useCallback(
    (profileId: string) => {
      commitActiveBattleTime();
      committedBattleSecRef.current = 0;
      setStore((prev) => {
        const target = prev.profiles.find((p) => p.id === profileId);
        if (!target) return prev;
        const prog = target.save.progress[target.save.selectedMode][target.save.selectedRivals];
        const idx = Math.min(STATE_LEVELS.length - 1, Math.max(0, prog.unlockedLevel - 1));
        setCurrentLevel(STATE_LEVELS[idx]);
        return {
          ...prev,
          activeProfileId: target.id,
          profiles: prev.profiles.map((p) =>
            p.id === target.id ? { ...p, lastPlayedAt: Date.now() } : p
          ),
        };
      });
      simRef.current = null;
      setShowCampaignModal(false);
      setPhase('TITLE');
    },
    [commitActiveBattleTime]
  );

  const handleCreateProfile = useCallback(
    (name: string, color: FactionColorId) => {
      commitActiveBattleTime();
      committedBattleSecRef.current = 0;
      const newProf = createNewProfileObject(name, color);
      setStore((prev) => ({
        activeProfileId: newProf.id,
        profiles: [...prev.profiles, newProf],
      }));
      simRef.current = null;
      setCurrentLevel(STATE_LEVELS[0]);
      setShowCampaignModal(false);
      setPhase('TITLE');
    },
    [commitActiveBattleTime]
  );

  const handleRenameProfile = useCallback((profileId: string, nextName: string) => {
    setStore((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) =>
        p.id === profileId ? { ...p, name: nextName } : p
      ),
    }));
  }, []);

  const handleDeleteProfile = useCallback((profileId: string) => {
    setStore((prev) => {
      if (prev.profiles.length <= 1) return prev;
      const remaining = prev.profiles.filter((p) => p.id !== profileId);
      const nextActive =
        prev.activeProfileId === profileId ? remaining[0].id : prev.activeProfileId;
      const activeProf = remaining.find((p) => p.id === nextActive) ?? remaining[0];
      const prog = activeProf.save.progress[activeProf.save.selectedMode][activeProf.save.selectedRivals];
      const idx = Math.min(STATE_LEVELS.length - 1, Math.max(0, prog.unlockedLevel - 1));
      setCurrentLevel(STATE_LEVELS[idx]);
      return {
        activeProfileId: nextActive,
        profiles: remaining,
      };
    });
  }, []);

  const handleOutcome = useCallback(
    (outcome: 'WON' | 'LOST') => {
      commitActiveBattleTime(outcome);
      if (outcome === 'LOST') {
        setPhase('LOST');
        return;
      }

      const sim = simRef.current;
      const activeMode = sim?.difficultyMode ?? save.selectedMode;
      const activeRivals = sim?.rivalCount ?? save.selectedRivals;
      const elapsed = sim?.elapsedSec ?? 0;

      updateActiveSave((prev) => {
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
    [commitActiveBattleTime, currentLevel, save.selectedMode, save.selectedRivals, updateActiveSave]
  );

  const handleTogglePause = useCallback(() => {
    setPhase((p) => {
      if (p === 'PLAYING') {
        commitActiveBattleTime();
        return 'PAUSED';
      }
      if (p === 'PAUSED') return 'PLAYING';
      return p;
    });
  }, [commitActiveBattleTime]);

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
    updateActiveSave((prev) => ({
      ...prev,
      selectedMode: nextRoundTarget.mode,
      selectedRivals: nextRoundTarget.rivals,
    }));
    startLevel(STATE_LEVELS[0], save.playerColor, nextRoundTarget.mode, nextRoundTarget.rivals);
  }, [nextRoundTarget, save.playerColor, startLevel, updateActiveSave]);

  const t = UI_TEXT[lang];
  const stateLabel = getStateDisplayName(currentLevel.slug, currentLevel.name, lang);
  const playerPal = FACTION_PALETTES[save.playerColor];

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-slate-100">
      <OfflineIndicator lang={lang} />

      {phase === 'TITLE' ? (
        <div className="flex-1 overflow-y-auto">
          <TitleScreen
            save={save}
            activeProfileName={activeProfile.name}
            lang={lang}
            onOpenSettings={() => setShowSettingsModal(true)}
            onOpenProfiles={() => setProfileModalTab('accounts')}
            onOpenLeaderboard={() => setProfileModalTab('leaderboard')}
            onSelectColor={handleSelectColor}
            onSelectMode={handleSelectMode}
            onSelectRivals={handleSelectRivals}
            onPlayCurrent={() => startLevel(currentLevel)}
            onPlayLevel={(lvl) => startLevel(lvl)}
            onOpenCampaign={() => setShowCampaignModal(true)}
          />
        </div>
      ) : (
        <>
          <TopHud
            level={currentLevel}
            stats={stats}
            phase={phase}
            lang={lang}
            playerColor={save.playerColor}
            difficultyMode={activeSimMode}
            rivalCount={activeSimRivals}
            onTogglePause={handleTogglePause}
            onRestart={() => startLevel(currentLevel, save.playerColor, activeSimMode, activeSimRivals)}
            onOpenCampaign={() => {
              commitActiveBattleTime();
              setShowCampaignModal(true);
            }}
            onOpenSettings={() => setShowSettingsModal(true)}
          />

          {/* Compact mobile multi-faction territory bar */}
          <div className="md:hidden bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-4 py-1.5 flex items-center gap-3 text-[11px] font-mono tabular-nums">
            <span className="font-semibold shrink-0 font-sans" style={{ color: playerPal.swatchHex }}>
              {t.you} {stats.playerPct}%
            </span>
            <div className="h-1.5 flex-1 rounded-sm bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
              <div style={{ width: `${stats.playerPct}%`, backgroundColor: playerPal.swatchHex }} />
              <div className="bg-slate-400 dark:bg-slate-500" style={{ width: `${stats.neutralPct}%` }} />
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
            <span className="text-red-600 dark:text-red-400 font-semibold shrink-0 font-sans">
              {t.rival} {stats.aiPct}%
            </span>
          </div>

          <div className="relative flex-1 min-h-0 flex flex-col">
            {loadingMap ? (
              <div className="flex-1 flex items-center justify-center text-sm text-slate-600 dark:text-slate-300">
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
          activeProfileName={activeProfile.name}
          difficultyMode={activeSimMode}
          rivalCount={activeSimRivals}
          nextRoundTarget={nextRoundTarget}
          hasNextLevel={currentLevel.level < STATE_LEVELS.length}
          onNextLevel={handleNextLevel}
          onAdvanceRound={handleAdvanceRound}
          onRetry={() => startLevel(currentLevel, save.playerColor, activeSimMode, activeSimRivals)}
          onResume={() => setPhase('PLAYING')}
          onOpenCampaign={() => setShowCampaignModal(true)}
          onOpenProfiles={() => setProfileModalTab('accounts')}
          onOpenLeaderboard={() => setProfileModalTab('leaderboard')}
        />
      )}

      {showCampaignModal && (
        <CampaignMapModal
          save={save}
          activeProfileName={activeProfile.name}
          lang={lang}
          currentSlug={currentLevel.slug}
          onSelectLevel={(lvl) => startLevel(lvl)}
          onSelectColor={handleSelectColor}
          onSelectMode={handleSelectMode}
          onSelectRivals={handleSelectRivals}
          onToggleUnlockAll={() =>
            updateActiveSave((prev) => ({ ...prev, unlockAll: !prev.unlockAll }))
          }
          onOpenSettings={() => setShowSettingsModal(true)}
          onOpenProfiles={() => setProfileModalTab('accounts')}
          onClose={() => setShowCampaignModal(false)}
        />
      )}

      {profileModalTab !== null && (
        <ProfileModal
          profiles={store.profiles}
          activeProfileId={store.activeProfileId}
          lang={lang}
          initialTab={profileModalTab}
          onSelectProfile={handleSelectProfile}
          onCreateProfile={handleCreateProfile}
          onRenameProfile={handleRenameProfile}
          onDeleteProfile={handleDeleteProfile}
          onClose={() => setProfileModalTab(null)}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          lang={lang}
          settings={settings}
          activeProfileName={activeProfile.name}
          onChangeLang={setLang}
          onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
          onResetGame={handleResetActiveProfile}
          onClose={() => setShowSettingsModal(false)}
        />
      )}
    </div>
  );
}
