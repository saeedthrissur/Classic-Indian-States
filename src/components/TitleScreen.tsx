import { ArrowRight, Map, Settings, Shield, Trophy, Users } from 'lucide-react';
import { STATE_LEVELS } from '../data/campaignLevels';
import { FACTION_PALETTES } from '../data/factions';
import { getModeLabel, getStateDisplayName, Lang, UI_TEXT } from '../i18n/translations';
import { CampaignSave, DifficultyMode, FactionColorId } from '../types/game';
import { ColorPickerRow } from './ColorPickerRow';
import { ModeAndTeamsPicker } from './ModeAndTeamsPicker';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  save: CampaignSave;
  activeProfileName: string;
  lang: Lang;
  onOpenSettings: () => void;
  onOpenProfiles: () => void;
  onOpenLeaderboard: () => void;
  onSelectColor: (color: FactionColorId) => void;
  onSelectMode: (mode: DifficultyMode) => void;
  onSelectRivals: (rivals: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onPlayCurrent: () => void;
  onOpenCampaign: () => void;
}

export function TitleScreen({
  save,
  activeProfileName,
  lang,
  onOpenSettings,
  onOpenProfiles,
  onOpenLeaderboard,
  onSelectColor,
  onSelectMode,
  onSelectRivals,
  onPlayCurrent,
  onOpenCampaign,
}: TitleScreenProps) {
  const roundProg = save.progress[save.selectedMode][save.selectedRivals];
  const nextLevelIdx = Math.min(28, Math.max(1, roundProg.unlockedLevel)) - 1;
  const targetLevel = STATE_LEVELS[nextLevelIdx];
  const conqueredCount = roundProg.completedSlugs.length;
  const t = UI_TEXT[lang];
  const targetStateName = getStateDisplayName(targetLevel.slug, targetLevel.name, lang);
  const modeLabel = getModeLabel(save.selectedMode, lang);
  const pal = FACTION_PALETTES[save.playerColor];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 flex flex-col justify-between px-5 py-6 sm:px-8 lg:px-12 transition-colors">
      {/* Header */}
      <div className="max-w-5xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-amber-700 dark:text-amber-400 whitespace-nowrap">
            {t.brand}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="h-10 sm:h-9 inline-flex items-center gap-1.5 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            title={t.leaderboardBtn}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="hidden xs:inline sm:inline">{t.leaderboardBtn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenProfiles}
            className="h-10 sm:h-9 inline-flex items-center gap-2 px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            title={t.switchAccountBtn}
          >
            <span
              className="w-4 h-4 rounded-full border border-white shadow-xs shrink-0"
              style={{ backgroundColor: pal.swatchHex }}
            />
            <span className="max-w-[110px] truncate">{activeProfileName}</span>
            <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.settingsBtn}
            className="h-10 sm:h-9 inline-flex items-center gap-1.5 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            <Settings className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="hidden sm:inline">{t.settingsBtn}</span>
          </button>
        </div>
      </div>

      {/* Main Focal Content */}
      <main className="max-w-5xl w-full mx-auto my-auto py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="text-xs font-medium text-amber-700 dark:text-amber-400/90 tracking-wide">
            {t.heroKicker} · {modeLabel} · {t.teamsLabel(save.selectedRivals)} ·{' '}
            {t.conqueredProgress(conqueredCount)}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.18] text-balance">
            {t.heroTitle}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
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
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Map className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{t.allStatesBtn}</span>
            </button>

            <PWAInstallButton lang={lang} />
          </div>
        </div>

        {/* Clean Rules Summary Panel */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-6 space-y-5 shadow-xs dark:shadow-none">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {t.rulesTitle}
          </h2>

          <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="font-semibold text-amber-700 dark:text-amber-300">{t.rule1Title}</div>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 leading-relaxed">
                {t.rule1Desc}
              </p>
            </div>

            <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="font-semibold text-amber-700 dark:text-amber-300">{t.rule2Title}</div>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 leading-relaxed">
                {t.rule2Desc}
              </p>
            </div>

            <div>
              <div className="font-semibold text-amber-700 dark:text-amber-300">{t.rule3Title}</div>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 leading-relaxed">
                {t.rule3Desc}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="max-w-5xl w-full mx-auto pt-4 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
        <span>{t.footerLeft}</span>
        <span>{t.footerRight}</span>
      </footer>
    </div>
  );
}
