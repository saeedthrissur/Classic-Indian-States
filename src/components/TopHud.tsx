import { ArrowLeft, Map, Pause, Play, RotateCcw, Settings } from 'lucide-react';
import { FACTION_PALETTES } from '../data/factions';
import { getModeLabel, getStateDisplayName, Lang, UI_TEXT } from '../i18n/translations';
import {
  DifficultyMode,
  FactionColorId,
  GamePhase,
  GameStats,
  StateLevelConfig,
} from '../types/game';
import { PWAInstallButton } from './PWAInstallButton';

interface TopHudProps {
  level: StateLevelConfig;
  stats: GameStats;
  phase: GamePhase;
  lang: Lang;
  playerColor: FactionColorId;
  difficultyMode: DifficultyMode;
  rivalCount: 1 | 2 | 3 | 4 | 5 | 6;
  onBackToHome: () => void;
  onTogglePause: () => void;
  onRestart: () => void;
  onOpenCampaign: () => void;
  onOpenSettings: () => void;
}

export function TopHud({
  level,
  stats,
  phase,
  lang,
  playerColor,
  difficultyMode,
  rivalCount,
  onBackToHome,
  onTogglePause,
  onRestart,
  onOpenCampaign,
  onOpenSettings,
}: TopHudProps) {
  const t = UI_TEXT[lang];
  const stateName = getStateDisplayName(level.slug, level.name, lang);
  const modeLabel = getModeLabel(difficultyMode, lang);
  const playerPal = FACTION_PALETTES[playerColor];

  return (
    <header className="h-14 shrink-0 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 px-2.5 sm:px-6 flex items-center justify-between gap-2 sm:gap-6 select-none z-20">
      {/* Zone 1: Back Button + Brand + Current Level */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onBackToHome}
          aria-label={t.backBtn}
          title={t.backToHomeTitle}
          className="h-9 inline-flex items-center gap-1 px-2 sm:px-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="hidden sm:inline">{t.backBtn}</span>
        </button>

        <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-amber-600 dark:text-amber-400 whitespace-nowrap shrink-0 hidden md:inline">
          {t.brand}
        </span>
        <span className="text-slate-300 dark:text-slate-600 hidden md:inline" aria-hidden="true">
          ·
        </span>
        <span className="text-xs sm:text-sm text-slate-900 dark:text-slate-100 font-semibold whitespace-nowrap truncate">
          {t.levelShort(level.level, stateName)}
        </span>
        <span className="text-slate-300 dark:text-slate-600 hidden xl:inline" aria-hidden="true">
          ·
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400 hidden xl:inline whitespace-nowrap">
          {modeLabel} · {t.teamsLabel(rivalCount)}
        </span>
      </div>

      {/* Zone 2: Multi-Faction Territory Control Bar */}
      <div className="hidden md:flex flex-col justify-center flex-1 max-w-md min-w-[200px]">
        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 mb-1">
          <span className="font-semibold whitespace-nowrap font-sans" style={{ color: playerPal.swatchHex }}>
            {t.you} {stats.playerPct}%
          </span>
          <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap font-sans">
            {t.neutral} {stats.neutralPct}%
          </span>
          <span className="text-red-600 dark:text-red-400 font-semibold whitespace-nowrap font-sans">
            {t.rival} {stats.aiPct}%
          </span>
        </div>
        <div className="h-2 w-full rounded-sm bg-slate-200 dark:bg-slate-800 overflow-hidden flex border border-slate-300 dark:border-slate-700/70">
          <div
            className="transition-[width] duration-150"
            style={{ width: `${stats.playerPct}%`, backgroundColor: playerPal.swatchHex }}
          />
          <div
            className="bg-slate-400 dark:bg-slate-500 transition-[width] duration-150"
            style={{ width: `${stats.neutralPct}%` }}
          />
          {stats.aiBreakdown.map((ai) => (
            <div
              key={ai.owner}
              className="transition-[width] duration-150"
              style={{
                width: `${ai.pct}%`,
                backgroundColor: FACTION_PALETTES[ai.colorId].swatchHex,
              }}
            />
          ))}
        </div>
      </div>

      {/* Zone 3: Tactical Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <PWAInstallButton lang={lang} compact />

        <button
          type="button"
          onClick={onOpenCampaign}
          className="h-9 inline-flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title={t.campaignTitle}
        >
          <Map className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="hidden sm:inline">{t.statesNav}</span>
        </button>

        <button
          type="button"
          onClick={onTogglePause}
          disabled={phase !== 'PLAYING' && phase !== 'PAUSED'}
          className="w-9 h-9 sm:w-auto sm:h-9 inline-flex items-center justify-center gap-1.5 sm:px-3 text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 disabled:opacity-40 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title={phase === 'PAUSED' ? t.resume : t.pause}
        >
          {phase === 'PAUSED' ? (
            <Play className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Pause className="w-4 h-4 text-slate-700 dark:text-slate-200" />
          )}
          <span className="hidden sm:inline">{phase === 'PAUSED' ? t.resume : t.pause}</span>
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="w-9 h-9 sm:w-auto sm:h-9 inline-flex items-center justify-center gap-1.5 sm:px-3 text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title={t.restart}
        >
          <RotateCcw className="w-4 h-4 text-slate-700 dark:text-slate-200" />
          <span className="hidden sm:inline">{t.restart}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={t.settingsBtn}
          title={t.settingsBtn}
          className="w-9 h-9 inline-flex items-center justify-center text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors shrink-0 cursor-pointer"
        >
          <Settings className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        </button>
      </div>
    </header>
  );
}
