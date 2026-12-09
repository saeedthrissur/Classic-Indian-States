import { Compass, HelpCircle, Map, Play, Settings, Trophy, Users, X } from 'lucide-react';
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

// Harmonious classic board-game atlas palette for non-claimed Indian states
const ATLAS_JEWEL_TONES = [
  { fill: '#1B4965', hover: '#27658A', stroke: '#5FA8D3' },
  { fill: '#2B3A67', hover: '#3C508B', stroke: '#8196D6' },
  { fill: '#1F514C', hover: '#2D736C', stroke: '#62B6CB' },
  { fill: '#43386B', hover: '#584B8C', stroke: '#A594F9' },
  { fill: '#244A6E', hover: '#336594', stroke: '#74A5D9' },
  { fill: '#334E58', hover: '#476C7A', stroke: '#88B4C4' },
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
    <div className="min-h-screen bg-slate-100 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 flex flex-col px-4 py-4 sm:px-8 sm:py-5 lg:px-10 transition-colors">
      {/* Compact Game Top Bar */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800/80">
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center shadow-sm border border-white/40"
            style={{ backgroundColor: pal.swatchHex }}
          >
            <Compass className="w-5 h-5 text-slate-950 stroke-[2.3]" />
          </div>
          <span className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            {t.brand}
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowRulesModal(true)}
            aria-label={t.rulesTitle}
            title={t.rulesTitle}
            className="h-10 sm:h-9 inline-flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            <span className="hidden md:inline">{t.rulesTitle}</span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            title={t.leaderboardBtn}
            className="h-10 sm:h-9 inline-flex items-center gap-1.5 px-2.5 sm:px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="hidden sm:inline">{t.leaderboardBtn}</span>
          </button>

          <button
            type="button"
            onClick={onOpenProfiles}
            title={t.switchAccountBtn}
            className="h-10 sm:h-9 inline-flex items-center gap-2 px-2.5 sm:px-3 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <span
              className="w-3.5 h-3.5 rounded-full border border-white shadow-xs shrink-0"
              style={{ backgroundColor: pal.swatchHex }}
            />
            <span className="max-w-[90px] sm:max-w-[120px] truncate">{activeProfileName}</span>
            <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={t.settingsBtn}
            title={t.settingsBtn}
            className="w-10 h-10 sm:w-9 sm:h-9 inline-flex items-center justify-center text-slate-700 dark:text-slate-200 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <Settings className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </button>
        </div>
      </header>

      {/* Main Game Lobby: Interactive Colorful India Board + Setup Console */}
      <main className="max-w-6xl w-full mx-auto flex-1 flex items-center py-4 sm:py-6">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* Left Focal Centerpiece: Live Colorful India Strategy Map */}
          <section className="lg:col-span-7 relative rounded-2xl bg-[#0F1B35] border border-slate-300 dark:border-slate-700/80 shadow-xl overflow-hidden flex flex-col justify-between min-h-[320px] sm:min-h-[430px]">
            {/* Ambient player-color radial aura behind India */}
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                background: `radial-gradient(circle at 50% 48%, ${pal.swatchHex} 0%, transparent 66%)`,
              }}
            />

            {/* Top Map Strip */}
            <div className="relative z-10 px-4 pt-3.5 flex items-center justify-between gap-2 text-xs text-slate-300">
              <div className="font-medium truncate">
                <span className="text-amber-300 font-semibold">{modeLabel}</span>
                <span className="mx-1.5 text-slate-500">·</span>
                <span>{t.teamsLabel(save.selectedRivals)}</span>
              </div>
              <div className="font-mono tabular-nums text-amber-300 font-semibold shrink-0">
                {t.conqueredProgress(conqueredCount)}
              </div>
            </div>

            {/* Interactive SVG India Map */}
            <div className="relative z-10 flex-1 flex items-center justify-center p-2 sm:p-4">
              {regions.length > 0 ? (
                <svg
                  viewBox="0 0 760 820"
                  className="w-full h-full max-h-[420px] sm:max-h-[470px] select-none drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]"
                >
                  <defs>
                    <pattern
                      id="titleUtHatch"
                      width="8"
                      height="8"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(45)"
                    >
                      <rect width="8" height="8" fill="#18364A" />
                      <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="8"
                        stroke="#38BDF8"
                        strokeOpacity="0.25"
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
                    const tone = ATLAS_JEWEL_TONES[idx % ATLAS_JEWEL_TONES.length];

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
                    let fillOpacity = 0.92;

                    if (reg.isUT) {
                      fill = 'url(#titleUtHatch)';
                      stroke = isHov ? '#38BDF8' : '#33658A';
                    } else if (claimed) {
                      fill = pal.swatchHex;
                      stroke = '#FFFFFF';
                      fillOpacity = isHov ? 1 : 0.9;
                    } else if (isTarget) {
                      fill = isHov ? '#F59E0B' : '#D97706';
                      stroke = '#FEF08A';
                      fillOpacity = 0.95;
                    } else if (unlocked) {
                      fill = isHov ? tone.hover : tone.fill;
                      stroke = isHov ? '#FDE68A' : tone.stroke;
                      fillOpacity = 0.92;
                    } else {
                      fill = isHov ? tone.hover : tone.fill;
                      stroke = tone.stroke;
                      fillOpacity = 0.56;
                    }

                    return (
                      <path
                        key={reg.name}
                        d={dPath}
                        fill={fill}
                        fillOpacity={fillOpacity}
                        stroke={stroke}
                        strokeWidth={isTarget || isHov ? 2 : 1}
                        className={
                          lvl && unlocked
                            ? 'cursor-pointer transition-colors duration-150'
                            : 'cursor-pointer'
                        }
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
                          r={16}
                          fill="#FBBF24"
                          fillOpacity={0.28}
                          stroke="#FEF08A"
                          strokeWidth={1.5}
                        />
                        <circle
                          cx={reg.centroid.x}
                          cy={reg.centroid.y}
                          r={10.5}
                          fill="#0F172A"
                          stroke="#FBBF24"
                          strokeWidth={2}
                        />
                        <text
                          x={reg.centroid.x}
                          y={reg.centroid.y + 3.8}
                          textAnchor="middle"
                          fontSize="10"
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
                <div className="text-xs text-slate-400">...</div>
              )}

              {/* Hover State Chip */}
              {hoveredDisplayName && (
                <div className="pointer-events-none absolute top-3 left-3 bg-slate-950/95 border border-slate-700 rounded-lg px-3 py-2 text-xs shadow-lg max-w-[220px]">
                  <div className="font-semibold text-white truncate">{hoveredDisplayName}</div>
                  {hoveredStateLevel && (
                    <div className="text-slate-300 text-[11px] mt-0.5 font-mono tabular-nums font-sans">
                      {hoveredStateLevel.level}/28 · {getDifficultyLabel(hoveredStateLevel.difficulty, lang)} ·{' '}
                      {t.districtsLabel(hoveredStateLevel.officialDistrictCount)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Map Strip */}
            <div className="relative z-10 px-4 py-3 bg-slate-950/75 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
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
          <section className="lg:col-span-5 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm dark:shadow-xl flex flex-col justify-between gap-5">
            {/* Game Title Crest */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                {t.heroKicker}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                {t.heroTitle}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.heroDesc}
              </p>
            </div>

            {/* Colorful Team Palette + Mode & Teams Controls */}
            <div className="space-y-4">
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
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={onPlayCurrent}
                className="w-full min-h-[50px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl shadow-md shadow-amber-500/20 transition-colors cursor-pointer"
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
                  className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Map className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{t.allStatesBtn}</span>
                </button>

                <PWAInstallButton lang={lang} />
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Clean Rules Modal (opened via top help button) */}
      {showRulesModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 dark:bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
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
                <div className="font-semibold text-amber-700 dark:text-amber-300">
                  {t.rule2Title}
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs mt-1 leading-relaxed">
                  {t.rule2Desc}
                </p>
              </div>
              <div>
                <div className="font-semibold text-amber-700 dark:text-amber-300">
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
