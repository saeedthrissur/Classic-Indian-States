import { Map, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { GamePhase, GameStats, StateLevelConfig } from '../types/game';

interface TopHudProps {
  level: StateLevelConfig;
  stats: GameStats;
  phase: GamePhase;
  muted: boolean;
  onTogglePause: () => void;
  onRestart: () => void;
  onOpenCampaign: () => void;
  onToggleMute: () => void;
}

export function TopHud({
  level,
  stats,
  phase,
  muted,
  onTogglePause,
  onRestart,
  onOpenCampaign,
  onToggleMute,
}: TopHudProps) {
  return (
    <header className="h-14 sm:h-14 shrink-0 border-b border-slate-800 bg-slate-950/95 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-6 select-none z-20">
      {/* Zone 1: Brand + Current Level */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <span className="font-display text-sm sm:text-lg font-bold tracking-tight text-amber-400 whitespace-nowrap shrink-0 hidden sm:inline">
          Bharat Conquest
        </span>
        <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
          ·
        </span>
        <span className="text-xs sm:text-sm text-slate-100 font-semibold whitespace-nowrap truncate">
          L{level.level}/28 · {level.name}
        </span>
        <span className="text-slate-600 hidden xl:inline" aria-hidden="true">
          ·
        </span>
        <span className="text-xs text-slate-400 hidden xl:inline whitespace-nowrap">
          {level.difficulty}
        </span>
      </div>

      {/* Zone 2: Territory Control Bar */}
      <div className="hidden md:flex flex-col justify-center flex-1 max-w-md min-w-[200px]">
        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-300 mb-1">
          <span className="text-amber-400 font-semibold whitespace-nowrap">
            You {stats.playerPct}%
          </span>
          <span className="text-slate-400 whitespace-nowrap">
            Neutral {stats.neutralPct}%
          </span>
          <span className="text-red-400 font-semibold whitespace-nowrap">
            Rival {stats.aiPct}%
          </span>
        </div>
        <div className="h-2 w-full rounded-sm bg-slate-800 overflow-hidden flex border border-slate-700/70">
          <div
            className="bg-amber-500 transition-[width] duration-150"
            style={{ width: `${stats.playerPct}%` }}
          />
          <div
            className="bg-slate-500 transition-[width] duration-150"
            style={{ width: `${stats.neutralPct}%` }}
          />
          <div
            className="bg-red-600 transition-[width] duration-150"
            style={{ width: `${stats.aiPct}%` }}
          />
        </div>
      </div>

      {/* Zone 3: Tactical Controls (40px+ touch targets on phones with bigger icons) */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenCampaign}
          className="h-10 sm:h-9 inline-flex items-center gap-1.5 px-3 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title="Open 28-State India Campaign Map"
        >
          <Map className="w-4 h-4 text-amber-400" />
          <span className="hidden xs:inline sm:inline">States</span>
        </button>

        <button
          type="button"
          onClick={onTogglePause}
          disabled={phase !== 'PLAYING' && phase !== 'PAUSED'}
          className="w-10 h-10 sm:w-auto sm:h-9 inline-flex items-center justify-center gap-1.5 sm:px-3 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 border border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title={phase === 'PAUSED' ? 'Resume Battle' : 'Pause Battle'}
        >
          {phase === 'PAUSED' ? (
            <Play className="w-4 h-4 text-emerald-400" />
          ) : (
            <Pause className="w-4 h-4 text-slate-200" />
          )}
          <span className="hidden sm:inline">{phase === 'PAUSED' ? 'Resume' : 'Pause'}</span>
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="w-10 h-10 sm:w-auto sm:h-9 inline-flex items-center justify-center gap-1.5 sm:px-3 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title="Restart Level"
        >
          <RotateCcw className="w-4 h-4 text-slate-200" />
          <span className="hidden sm:inline">Restart</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute Sound' : 'Mute Sound'}
          className="w-10 h-10 sm:w-9 sm:h-9 inline-flex items-center justify-center text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-md transition-colors shrink-0 cursor-pointer"
          title={muted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {muted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
        </button>
      </div>
    </header>
  );
}
