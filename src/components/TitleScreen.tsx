import { ArrowRight, Languages, Map, RotateCcw, Shield } from 'lucide-react';
import { useState } from 'react';
import { STATE_LEVELS } from '../data/campaignLevels';
import { getModeLabel, getStateDisplayName, Lang, UI_TEXT } from '../i18n/translations';
import { CampaignSave, DifficultyMode, FactionColorId } from '../types/game';
import { ColorPickerRow } from './ColorPickerRow';
import { ModeAndTeamsPicker } from './ModeAndTeamsPicker';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  save: CampaignSave;
  lang: Lang;
  onToggleLang: () => void;
  onSelectColor: (color: FactionColorId) => void;
  onSelectMode: (mode: DifficultyMode) => void;
  onSelectRivals: (rivals: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onPlayCurrent: () => void;
  onOpenCampaign: () => void;
  onResetGame: () => void;
}

export function TitleScreen({
  save,
  lang,
  onToggleLang,
  onSelectColor,
  onSelectMode,
  onSelectRivals,
  onPlayCurrent,
  onOpenCampaign,
  onResetGame,
}: TitleScreenProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const roundProg = save.progress[save.selectedMode][save.selectedRivals];
  const nextLevelIdx = Math.min(28, Math.max(1, roundProg.unlockedLevel)) - 1;
  const targetLevel = STATE_LEVELS[nextLevelIdx];
  const conqueredCount = roundProg.completedSlugs.length;
  const t = UI_TEXT[lang];
  const targetStateName = getStateDisplayName(targetLevel.slug, targetLevel.name, lang);
  const modeLabel = getModeLabel(save.selectedMode, lang);

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col justify-between px-5 py-6 sm:px-8 lg:px-12">
      {/* Header */}
      <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-amber-400 whitespace-nowrap">
            {t.brand}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-xs font-mono tabular-nums text-slate-400 hidden sm:inline font-sans">
            {modeLabel} · {t.teamsLabel(save.selectedRivals)} · {t.conqueredProgress(conqueredCount)}
          </span>
          <button
            type="button"
            onClick={onToggleLang}
            className="h-9 inline-flex items-center gap-1.5 px-3 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Languages className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === 'ml' ? 'English' : 'മലയാളം'}</span>
          </button>
        </div>
      </div>

      {/* Main Focal Content */}
      <main className="max-w-5xl w-full mx-auto my-auto py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="text-xs font-medium text-amber-400/90 tracking-wide">
            {t.heroKicker}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.18] text-balance">
            {t.heroTitle}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
            {t.heroDesc}
          </p>

          <div className="pt-1 space-y-4">
            <ColorPickerRow
              selectedColor={save.playerColor}
              lang={lang}
              onSelectColor={onSelectColor}
            />

            <ModeAndTeamsPicker
              save={save}
              lang={lang}
              onSelectMode={onSelectMode}
              onSelectRivals={onSelectRivals}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onPlayCurrent}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {conqueredCount > 0
                  ? t.continueLevel(targetLevel.level, targetStateName)
                  : t.startLevel(targetLevel.level, targetStateName)}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenCampaign}
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Map className="w-4 h-4 text-amber-400" />
              <span>{t.allStatesBtn}</span>
            </button>

            <PWAInstallButton lang={lang} />
          </div>

          {/* Safe 2-step Reset Game option */}
          <div className="pt-1 flex flex-wrap items-center gap-2">
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-red-300 bg-slate-900/70 hover:bg-slate-900 border border-slate-800 rounded-md transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetGame}</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 bg-slate-900 border border-red-500/50 rounded-md p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingReset(false);
                    onResetGame();
                  }}
                  className="px-3 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-sm transition-colors cursor-pointer"
                >
                  {t.confirmReset}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
                >
                  {t.cancel}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Clean Rules Summary Panel */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-lg p-5 sm:p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-white">
            {t.rulesTitle}
          </h2>

          <div className="space-y-4 text-sm text-slate-300">
            <div className="pb-3 border-b border-slate-800">
              <div className="font-semibold text-amber-300">{t.rule1Title}</div>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                {t.rule1Desc}
              </p>
            </div>

            <div className="pb-3 border-b border-slate-800">
              <div className="font-semibold text-amber-300">{t.rule2Title}</div>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                {t.rule2Desc}
              </p>
            </div>

            <div>
              <div className="font-semibold text-amber-300">{t.rule3Title}</div>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                {t.rule3Desc}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="max-w-5xl w-full mx-auto pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
        <span>{t.footerLeft}</span>
        <span>{t.footerRight}</span>
      </footer>
    </div>
  );
}
