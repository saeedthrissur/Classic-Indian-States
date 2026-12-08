import { Lock } from 'lucide-react';
import { getModeLabel, Lang, UI_TEXT } from '../i18n/translations';
import { CampaignSave, DifficultyMode } from '../types/game';

interface ModeAndTeamsPickerProps {
  save: CampaignSave;
  lang: Lang;
  compact?: boolean;
  onSelectMode: (mode: DifficultyMode) => void;
  onSelectRivals: (rivals: 1 | 2 | 3 | 4 | 5 | 6) => void;
}

const MODES: DifficultyMode[] = ['beginner', 'easy', 'medium', 'hard'];
const RIVAL_COUNTS: (1 | 2 | 3 | 4 | 5 | 6)[] = [1, 2, 3, 4, 5, 6];

export function ModeAndTeamsPicker({
  save,
  lang,
  compact = false,
  onSelectMode,
  onSelectRivals,
}: ModeAndTeamsPickerProps) {
  const t = UI_TEXT[lang];
  const unlockedMaxRivals = save.unlockedRivalsByMode[save.selectedMode] ?? 1;

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
      {/* Difficulty Mode Selector (Beginner / Easy / Medium / Hard) */}
      <div className="space-y-1.5">
        <div className="text-xs font-medium text-slate-300">{t.modeTitle}</div>
        <div className="grid grid-cols-4 gap-1.5">
          {MODES.map((mode) => {
            const active = save.selectedMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onSelectMode(mode)}
                className={`min-h-[38px] px-2 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap truncate ${
                  active
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:border-slate-500 hover:text-white'
                }`}
              >
                {getModeLabel(mode, lang)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Team Count / Rival Progression Selector (2 Teams .. 7 Teams) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-300">{t.teamsTitle}</span>
          <span className="text-[11px] text-slate-400">
            {t.teamsLabel(save.selectedRivals)} · {t.rivalsCountLabel(save.selectedRivals)}
          </span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {RIVAL_COUNTS.map((rc) => {
            const active = save.selectedRivals === rc;
            const unlocked = save.unlockAll || rc <= unlockedMaxRivals;
            const roundDone = save.progress[save.selectedMode]?.[rc]?.completedSlugs.length ?? 0;

            return (
              <button
                key={rc}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSelectRivals(rc)}
                className={`min-h-[40px] px-2 py-1 rounded-md border text-center transition-colors flex flex-col items-center justify-center ${
                  active
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400 font-semibold cursor-pointer'
                    : unlocked
                    ? 'bg-slate-900/80 text-slate-200 border-slate-700 hover:border-slate-500 cursor-pointer'
                    : 'bg-slate-950/60 text-slate-600 border-slate-800/80 cursor-not-allowed'
                }`}
              >
                <span className="text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap">
                  {!unlocked && <Lock className="w-3 h-3 text-slate-600 shrink-0" />}
                  {t.teamsLabel(rc)}
                </span>
                <span className="text-[10px] font-mono tabular-nums text-slate-400 leading-tight">
                  {roundDone}/28
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
