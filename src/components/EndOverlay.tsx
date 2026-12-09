import { ArrowLeft, ArrowRight, Map, RotateCcw, Trophy, Users } from 'lucide-react';
import { getModeLabel, getStateDisplayName, Lang, UI_TEXT } from '../i18n/translations';
import { DifficultyMode, GamePhase, GameStats, StateLevelConfig } from '../types/game';

interface EndOverlayProps {
  phase: Extract<GamePhase, 'WON' | 'LOST' | 'PAUSED' | 'ROUND_COMPLETE' | 'CAMPAIGN_COMPLETE'>;
  level: StateLevelConfig;
  stats: GameStats;
  lang: Lang;
  activeProfileName: string;
  difficultyMode: DifficultyMode;
  rivalCount: 1 | 2 | 3 | 4 | 5 | 6;
  nextRoundTarget: { mode: DifficultyMode; rivals: 1 | 2 | 3 | 4 | 5 | 6 } | null;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onAdvanceRound: () => void;
  onRetry: () => void;
  onResume: () => void;
  onBackToHome: () => void;
  onOpenCampaign: () => void;
  onOpenProfiles: () => void;
  onOpenLeaderboard: () => void;
}

export function EndOverlay({
  phase,
  level,
  stats,
  lang,
  activeProfileName,
  difficultyMode,
  rivalCount,
  nextRoundTarget,
  hasNextLevel,
  onNextLevel,
  onAdvanceRound,
  onRetry,
  onResume,
  onBackToHome,
  onOpenCampaign,
  onOpenProfiles,
  onOpenLeaderboard,
}: EndOverlayProps) {
  const isWon = phase === 'WON';
  const isRoundComplete = phase === 'ROUND_COMPLETE';
  const isCampaignComplete = phase === 'CAMPAIGN_COMPLETE';
  const isLost = phase === 'LOST';
  const isPaused = phase === 'PAUSED';

  const t = UI_TEXT[lang];
  const stateName = getStateDisplayName(level.slug, level.name, lang);
  const modeName = getModeLabel(difficultyMode, lang);

  const mins = Math.floor(stats.elapsedSec / 60);
  const secs = Math.floor(stats.elapsedSec % 60);
  const timeFormatted = `${mins}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/70 dark:bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg p-6 sm:p-8 shadow-2xl space-y-6 text-center">
        {(isCampaignComplete || isRoundComplete) && (
          <div className="mx-auto w-12 h-12 rounded-full bg-amber-500/15 border border-amber-400/50 flex items-center justify-center">
            <Trophy className="w-6 h-6 text-amber-600 dark:text-amber-400" />
          </div>
        )}

        <div className="space-y-2">
          <div className="text-xs font-mono tracking-wider text-slate-500 dark:text-slate-400 font-sans">
            {t.levelShort(level.level, stateName)} · {modeName} · {t.teamsLabel(rivalCount)}
          </div>

          <h2
            className={`font-display text-2xl sm:text-4xl font-bold tracking-tight ${
              isCampaignComplete || isRoundComplete || isWon
                ? 'text-amber-600 dark:text-amber-400'
                : isLost
                ? 'text-red-600 dark:text-red-400'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {isCampaignComplete
              ? t.endAkhand
              : isRoundComplete
              ? t.endRoundTitle(rivalCount + 1)
              : isWon
              ? t.endWon
              : isLost
              ? t.endLost
              : t.endPaused}
          </h2>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {isCampaignComplete
              ? t.endAkhandDesc
              : isRoundComplete
              ? t.endRoundDesc(
                  modeName,
                  rivalCount + 1,
                  nextRoundTarget && nextRoundTarget.mode === difficultyMode
                    ? nextRoundTarget.rivals + 1
                    : null
                )
              : isWon
              ? t.endWonDesc(stateName)
              : isLost
              ? t.endLostDesc(stateName)
              : t.endPausedDesc}
          </p>
        </div>

        {/* Battle Telemetry Row */}
        <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-200 dark:border-slate-800 text-center">
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.statTime}</div>
            <div className="font-mono tabular-nums text-base font-bold text-slate-900 dark:text-white mt-0.5">
              {timeFormatted}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.statCaptures}</div>
            <div className="font-mono tabular-nums text-base font-bold text-slate-900 dark:text-white mt-0.5">
              {stats.captures}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.statSent}</div>
            <div className="font-mono tabular-nums text-base font-bold text-slate-900 dark:text-white mt-0.5">
              {stats.troopsSent}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3">
          {isPaused && (
            <button
              type="button"
              onClick={onResume}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{t.resumeBattle}</span>
            </button>
          )}

          {isWon && hasNextLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{t.nextLevel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {isRoundComplete && nextRoundTarget && (
            <button
              type="button"
              onClick={onAdvanceRound}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>
                {nextRoundTarget.mode === difficultyMode
                  ? t.nextRoundBtn(nextRoundTarget.rivals + 1)
                  : t.nextModeBtn(getModeLabel(nextRoundTarget.mode, lang))}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {isCampaignComplete && (
            <button
              type="button"
              onClick={onOpenCampaign}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Map className="w-4 h-4" />
              <span>{t.viewUnifiedIndia}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRetry}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              isLost
                ? 'text-slate-950 bg-amber-400 hover:bg-amber-300'
                : 'text-slate-800 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isLost ? t.retryLevel : t.replayLevel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCampaign}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Map className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>{t.allStatesBtnEnd}</span>
          </button>

          <button
            type="button"
            onClick={onBackToHome}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>{t.backToMenuBtn}</span>
          </button>
        </div>

        {/* Quiet Active Account Switcher & Leaderboard */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {t.profileLabel} <strong className="text-slate-800 dark:text-slate-200">{activeProfileName}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenProfiles}
            className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t.switchAccountBtn}</span>
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>{t.leaderboardBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
