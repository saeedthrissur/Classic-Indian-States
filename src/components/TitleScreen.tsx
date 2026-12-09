import { HelpCircle, Map, Play, Settings, Trophy, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STATE_BY_SLUG, STATE_LEVELS } from '../data/campaignLevels';
import { FACTION_PALETTES } from '../data/factions';
import { loadIndiaOverviewMap } from '../engine/mapLoader';
import {
  getDifficultyLabel,
  getModeLabel,
  getRegionDisplayName,
  getStateDisplayName,
  Lang,
  UI_TEXT,
} from '../i18n/translations';
import {
  CampaignSave,
  DifficultyMode,
  FactionColorId,
  IndiaOverviewRegion,
  StateLevelConfig,
} from '../types/game';
import { BrandLogo } from './BrandLogo';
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
  onPlayLevel?: (level: StateLevelConfig) => void;
  onOpenCampaign: () => void;
}

// Vivid, joyful classic board-game atlas palette so each Indian state pops with rich color
const ATLAS_VIBRANT_TONES = [
  { fill: '#0284C7', hover: '#38BDF8', stroke: '#BAE6FD' }, // Sky Blue
  { fill: '#059669', hover: '#34D399', stroke: '#A7F3D0' }, // Emerald
  { fill: '#7C3AED', hover: '#A78BFA', stroke: '#DDD6FE' }, // Violet
  { fill: '#EA580C', hover: '#FB923C', stroke: '#FED7AA' }, // Saffron Orange
  { fill: '#0D9488', hover: '#2DD4BF', stroke: '#99F6E4' }, // Turquoise Teal
  { fill: '#DB2777', hover: '#F472B6', stroke: '#FBCFE8' }, // Rose Magenta
  { fill: '#4F46E5', hover: '#818CF8', stroke: '#C7D2FE' }, // Indigo
  { fill: '#D97706', hover: '#FBBF24', stroke: '#FDE68A' }, // Marigold Gold
];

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
  onPlayLevel,
  onOpenCampaign,
}: TitleScreenProps) {
  const [regions, setRegions] = useState<IndiaOverviewRegion[]>([]);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [showRulesModal, setShowRulesModal] = useState(false);

  useEffect(() => {
    let active = true;
    loadIndiaOverviewMap().then((res) => {
      if (active) setRegions(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const roundProg = save.progress[save.selectedMode][save.selectedRivals];
  const nextLevelIdx = Math.min(28, Math.max(1, roundProg.unlockedLevel)) - 1;
  const targetLevel = STATE_LEVELS[nextLevelIdx];
  const completedSet = new Set(roundProg.completedSlugs);
  const conqueredCount = completedSet.size;
  const t = UI_TEXT[lang];
  const targetStateName = getStateDisplayName(targetLevel.slug, targetLevel.name, lang);
  const modeLabel = getModeLabel(save.selectedMode, lang);
  const pal = FACTION_PALETTES[save.playerColor];

  const isUnlocked = (lvl: StateLevelConfig) =>
    save.unlockAll || lvl.level <= roundProg.unlockedLevel || completedSet.has(lvl.slug);

  const hoveredStateLevel = hoveredName
    ? STATE_LEVELS.find((s) => s.name.toLowerCase() === hoveredName.toLowerCase())
    : null;
  const hoveredDisplayName = hoveredName
    ? getRegionDisplayName(hoveredName, hoveredStateLevel?.slug, lang)
    : null;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-sky-50 via-amber-50/40 to-emerald-50/50 dark:from-[#091024] dark:via-[#0F172A] dark:to-[#0C192C] text-slate-900 dark:text-slate-100 flex flex-col px-3.5 py-3.5 sm:px-8 sm:py-5 lg:px-10 transition-colors">
      {/* Soft colorful ambient game glows */}
      <div
        className="pointer-events-none fixed -top-28 -left-24 w-96 h-96 rounded-full blur-3xl opacity-25 dark:opacity-20"
        style={{ backgroundColor: '#F59E0B' }}
      />
      <div
        className="pointer-events-none fixed -bottom-32 -right-24 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-20 dark:opacity-20"
        style={{ backgroundColor: pal.swatchHex }}
      />

      {/* Compact Game Top Bar */}
      <header className="relative z-10 max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <BrandLogo className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 drop-shadow-sm" />
          <span className="font-display text-base sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
            {t.brand}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowRulesModal(true)}
            aria-label={t.rulesTitle}
            title={t.rulesTitle}
            className="w-9 h-9 sm:w-auto sm:h-9 inline-flex items-center justify-center gap-1.5 sm:px-3 text-xs font-semibold text-sky-700 dark:text-sky-300 bg-white/90 hover:bg-sky-50 dark:bg-slate-900/90 dark:hover:bg-slate-800 border border-sky-200 dark:border-sky-800/70 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span className="hidden md:inline">{t.rulesTitle}</span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            aria-label={t.leaderboardBtn}
            title={t.leaderboardBtn}
            className="w-9 h-9 sm:w-auto sm:h-9 inline-flex items-center justify-center gap-1.5 sm:px-3 text-xs font-semibold text-amber-800 dark:text-amber-300 bg-white/90 hover:bg-amber-50 dark:bg-slate-900/90 dark:hover:bg-slate-800 border border-amber-200 dark:border-amber-800/60 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="hidden sm:inline">{t.leaderboardBtn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenProfiles}
            title={t.switchAccountBtn}
            className="h-9 inline-flex items-center gap-1.5 px-2 sm:px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white/90 hover:bg-slate-50 dark:bg-slate-900/90 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer max-w-[130px] sm:max-w-[170px]"
          >
            <span
              className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-white shadow-xs shrink-0"
              style={{ backgroundColor: pal.swatchHex }}
            />
            <span className="truncate">{activeProfileName}</span>
            <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 hidden sm:inline" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.settingsBtn}
            title={t.settingsBtn}
            className="w-9 h-9 inline-flex items-center justify-center text-slate-700 dark:text-slate-200 bg-white/90 hover:bg-slate-50 dark:bg-slate-900/90 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <Settings className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          </button>
        </div>
      </header>

      {/* Main Game Lobby: Interactive Colorful India Board + Setup Console */}
      <main className="relative z-10 max-w-6xl w-full mx-auto flex-1 flex items-center py-4 sm:py-6">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* Left Focal Centerpiece: Live Colorful India Strategy Map */}
          <section className="lg:col-span-7 min-w-0 relative rounded-2xl bg-gradient-to-b from-[#0E1E40] via-[#102447] to-[#0B152C] border-2 border-indigo-200/80 dark:border-indigo-500/30 shadow-2xl overflow-hidden flex flex-col justify-between min-h-[300px] sm:min-h-[430px]">
            {/* Ambient multi-color atlas glow behind India */}
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                background: `radial-gradient(circle at 48% 48%, ${pal.swatchHex} 0%, rgba(56,189,248,0.22) 45%, transparent 72%)`,
              }}
            />

            {/* Top Map Strip */}
            <div className="relative z-10 px-4 pt-3.5 flex items-center justify-between gap-2 text-xs text-slate-200">
              <div className="font-medium truncate">
                <span className="text-amber-300 font-semibold">{modeLabel}</span>
                <span className="mx-1.5 text-slate-400">·</span>
                <span className="text-sky-200">{t.teamsLabel(save.selectedRivals)}</span>
              </div>
              <div className="font-mono tabular-nums text-emerald-300 font-bold shrink-0">
                {t.conqueredProgress(conqueredCount)}
              </div>
            </div>

            {/* Interactive SVG India Map */}
            <div className="relative z-10 flex-1 flex items-center justify-center p-2 sm:p-4">
              {regions.length > 0 ? (
                <svg
                  viewBox="0 0 760 820"
                  className="w-full h-full max-h-[420px] sm:max-h-[480px] select-none drop-shadow-[0_12px_28px_rgba(0,0,0,0.5)]"
                >
                  <defs>
                    <pattern
                      id="titleUtHatch"
                      width="8"
                      height="8"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(45)"
                    >
                      <rect width="8" height="8" fill="#164E63" />
                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="8"
                        stroke="#67E8F9"
                        strokeOpacity="0.35"
                        strokeWidth="2"
                      />
                    </pattern>
                  </defs>

                  {regions.map((reg, idx) => {
                    const lvl = reg.slug ? STATE_BY_SLUG[reg.slug] : undefined;
                    const claimed = lvl ? completedSet.has(lvl.slug) : false;
                    const unlocked = lvl ? isUnlocked(lvl) : false;
                    const isTarget = lvl?.slug === targetLevel.slug;
                    const isHov = hoveredName === reg.name;
                    const tone = ATLAS_VIBRANT_TONES[idx % ATLAS_VIBRANT_TONES.length];

                    const dPath = reg.rings
                      .map(
                        (ring) =>
                          ring
                            .map(
                              (pt, i) =>
                                `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
                            )
                            .join(' ') + ' Z'
                      )
                      .join(' ');

                    let fill = tone.fill;
                    let stroke = tone.stroke;
                    let fillOpacity = 0.88;

                    if (reg.isUT) {
                      fill = 'url(#titleUtHatch)';
                      stroke = isHov ? '#67E8F9' : '#38BDF8';
                      fillOpacity = 0.92;
                    } else if (claimed) {
                      fill = pal.swatchHex;
                      stroke = '#FFFFFF';
                      fillOpacity = 1;
                    } else if (isTarget) {
                      fill = '#FBBF24';
                      stroke = '#FFFFFF';
                      fillOpacity = 0.98;
                    } else if (unlocked) {
                      fill = isHov ? tone.hover : tone.fill;
                      stroke = isHov ? '#FFFFFF' : tone.stroke;
                      fillOpacity = 0.92;
                    } else {
                      fill = isHov ? tone.hover : tone.fill;
                      stroke = tone.stroke;
                      fillOpacity = 0.72;
                    }

                    return (
                      <path
                        key={reg.name}
                        d={dPath}
                        fill={fill}
                        fillOpacity={fillOpacity}
                        stroke={stroke}
                        strokeWidth={isTarget || isHov ? 2.2 : 1.15}
                        className="cursor-pointer transition-colors duration-150"
                        onMouseEnter={() => setHoveredName(reg.name)}
                        onMouseLeave={() => setHoveredName(null)}
                        onClick={() => {
                          if (lvl && unlocked && onPlayLevel) {
                            onPlayLevel(lvl);
                          } else {
                            onOpenCampaign();
                          }
                        }}
                      />
                    );
                  })}

                  {/* Active Target Beacon Marker */}
                  {regions.map((reg) => {
                    if (!reg.slug || reg.slug !== targetLevel.slug) return null;
                    return (
                      <g key="target-beacon" className="pointer-events-none">
                        <circle
                          cx={reg.centroid.x}
                          cy={reg.centroid.y}
                          r={17}
                          fill="#FFFFFF"
                          fillOpacity={0.35}
                          stroke="#FEF08A"
                          strokeWidth={1.8}
                        />
                        <circle
                          cx={reg.centroid.x}
                          cy={reg.centroid.y}
                          r={11}
                          fill="#0F172A"
                          stroke="#FBBF24"
                          strokeWidth={2.2}
                        />
                        <text
                          x={reg.centroid.x}
                          y={reg.centroid.y + 3.8}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="700"
                          fontFamily="JetBrains Mono, monospace"
                          fill="#FEF08A"
                        >
                          {targetLevel.level}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              ) : (
                <div className="text-xs text-slate-300">...</div>
              )}

              {/* Hover State Chip */}
              {hoveredDisplayName && (
                <div className="pointer-events-none absolute top-3 left-3 bg-slate-950/95 border border-sky-400/50 rounded-lg px-3 py-2 text-xs shadow-lg max-w-[220px]">
                  <div className="font-semibold text-white truncate">{hoveredDisplayName}</div>
                  {hoveredStateLevel && (
                    <div className="text-sky-200 text-[11px] mt-0.5 font-mono tabular-nums font-sans">
                      {hoveredStateLevel.level}/28 · {getDifficultyLabel(hoveredStateLevel.difficulty, lang)} ·{' '}
                      {t.districtsLabel(hoveredStateLevel.officialDistrictCount)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Map Strip */}
            <div className="relative z-10 px-4 py-3 bg-slate-950/75 border-t border-indigo-400/20 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
              <span>{t.quickHowTo}</span>
              <button
                type="button"
                onClick={onOpenCampaign}
                className="inline-flex items-center gap-1.5 font-semibold text-amber-300 hover:text-amber-200 cursor-pointer whitespace-nowrap"
              >
                <Map className="w-3.5 h-3.5" />
                <span>{t.allStatesBtn}</span>
              </button>
            </div>
          </section>

          {/* Right Game Setup & Play Console */}
          <section className="lg:col-span-5 min-w-0 bg-white/95 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-2xl overflow-hidden shadow-xl flex flex-col justify-between">
            {/* Vibrant Tricolor-inspired Top Accent Bar */}
            <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-sky-400 to-emerald-400" />

            <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4 sm:gap-5 min-w-0">
              {/* Game Title Crest */}
              <div className="space-y-1.5 sm:space-y-2 min-w-0">
                <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  {t.heroKicker}
                </div>
                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 dark:from-amber-300 dark:via-orange-300 dark:to-sky-300 bg-clip-text text-transparent leading-[1.28] py-0.5">
                  {t.heroTitle}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t.heroDesc}
                </p>
              </div>

              {/* Colorful Team Palette + Mode & Teams Controls */}
              <div className="space-y-4 min-w-0">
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

              {/* Primary Play Action + Map / Install */}
              <div className="space-y-3 pt-1 min-w-0">
                <button
                  type="button"
                  onClick={onPlayCurrent}
                  className="w-full min-w-0 min-h-[50px] inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm sm:text-base font-bold text-slate-950 bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 rounded-xl shadow-lg shadow-amber-500/25 transition-all cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-slate-950 shrink-0" />
                  <span className="truncate">
                    {conqueredCount > 0
                      ? t.continueLevel(targetLevel.level, targetStateName)
                      : t.startLevel(targetLevel.level, targetStateName)}
                  </span>
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onOpenCampaign}
                    className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-sky-800 dark:text-sky-200 bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/50 dark:hover:bg-sky-900/60 border border-sky-200 dark:border-sky-800/70 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Map className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>{t.allStatesBtn}</span>
                  </button>

                  <PWAInstallButton lang={lang} />
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Clean Rules Modal (opened via top help button) */}
      {showRulesModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowRulesModal(false);
          }}
          className="fixed inset-0 z-50 bg-slate-950/75 dark:bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                <h2 className="font-display text-lg font-bold">{t.rulesTitle}</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                aria-label={t.close}
                className="w-9 h-9 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="font-semibold text-amber-700 dark:text-amber-300">
                  {t.rule1Title}
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs mt-1 leading-relaxed">
                  {t.rule1Desc}
                </p>
              </div>
              <div className="pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="font-semibold text-sky-700 dark:text-sky-300">
                  {t.rule2Title}
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs mt-1 leading-relaxed">
                  {t.rule2Desc}
                </p>
              </div>
              <div>
                <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                  {t.rule3Title}
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs mt-1 leading-relaxed">
                  {t.rule3Desc}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowRulesModal(false)}
              className="w-full h-11 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
