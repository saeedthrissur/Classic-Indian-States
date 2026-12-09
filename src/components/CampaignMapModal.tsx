import { Check, Lock, Maximize2, Minus, Plus, Settings, Trophy, Unlock, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STATE_BY_SLUG, STATE_LEVELS, UNION_TERRITORIES } from '../data/campaignLevels';
import { FACTION_PALETTES } from '../data/factions';
import { loadIndiaOverviewMap } from '../engine/mapLoader';
import {
  getDifficultyLabel,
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

interface CampaignMapModalProps {
  save: CampaignSave;
  activeProfileName: string;
  lang: Lang;
  currentSlug: string;
  onSelectLevel: (level: StateLevelConfig) => void;
  onSelectColor: (color: FactionColorId) => void;
  onSelectMode: (mode: DifficultyMode) => void;
  onSelectRivals: (rivals: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onToggleUnlockAll: () => void;
  onOpenSettings: () => void;
  onOpenProfiles: () => void;
  onClose: () => void;
}

export function CampaignMapModal({
  save,
  activeProfileName,
  lang,
  currentSlug,
  onSelectLevel,
  onSelectColor,
  onSelectMode,
  onSelectRivals,
  onToggleUnlockAll,
  onOpenSettings,
  onOpenProfiles,
  onClose,
}: CampaignMapModalProps) {
  const [regions, setRegions] = useState<IndiaOverviewRegion[]>([]);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [mapZoom, setMapZoom] = useState(1);

  const t = UI_TEXT[lang];
  const pal = FACTION_PALETTES[save.playerColor];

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
  const completedSet = new Set(roundProg.completedSlugs);
  const allConquered = completedSet.size >= STATE_LEVELS.length;

  const isUnlocked = (lvl: StateLevelConfig) =>
    save.unlockAll || lvl.level <= roundProg.unlockedLevel || completedSet.has(lvl.slug);

  const hoveredStateLevel = hoveredName
    ? STATE_LEVELS.find((s) => s.name.toLowerCase() === hoveredName.toLowerCase())
    : null;
  const hoveredIsUT = hoveredName
    ? UNION_TERRITORIES.some((u) => u.toLowerCase() === hoveredName.toLowerCase())
    : false;
  const hoveredDisplayName = hoveredName
    ? getRegionDisplayName(hoveredName, hoveredStateLevel?.slug, lang)
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 dark:bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-6">
      <div className="w-full max-w-6xl h-[92vh] bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700/80 rounded-lg shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="font-display text-base sm:text-xl font-bold whitespace-nowrap truncate">
              {t.campaignTitle}
            </h2>
            <span className="text-slate-300 dark:text-slate-600 hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-mono tabular-nums text-amber-700 dark:text-amber-400 whitespace-nowrap font-sans">
              {t.conqueredProgress(completedSet.size)}
            </span>
            {allConquered && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                <Trophy className="w-3.5 h-3.5" />
                {t.akhandAchieved}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenProfiles}
              className="h-9 inline-flex items-center gap-1.5 px-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              title={t.switchAccountBtn}
            >
              <span
                className="w-3.5 h-3.5 rounded-full border border-white shrink-0"
                style={{ backgroundColor: pal.swatchHex }}
              />
              <span className="max-w-[90px] truncate">{activeProfileName}</span>
              <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onToggleUnlockAll}
              className="h-9 inline-flex items-center gap-1.5 px-3 text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              {save.unlockAll ? (
                <>
                  <Lock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>{t.standardLock}</span>
                </>
              ) : (
                <>
                  <Unlock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{t.unlockAll}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label={t.settingsBtn}
              title={t.settingsBtn}
              className="w-9 h-9 inline-flex items-center justify-center text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="w-9 h-9 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: Left Interactive India SVG + Right 28-State List */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Full India Map (28 States + 8 Union Territories) */}
          <div className="lg:col-span-7 relative bg-[#111C31] border-b lg:border-b-0 lg:border-r border-slate-800 flex items-center justify-center p-2 sm:p-4 min-h-[290px] overflow-auto">
            {regions.length > 0 ? (
              <svg
                viewBox="0 0 760 820"
                style={{ transform: `scale(${mapZoom})`, transformOrigin: 'center center' }}
                className="w-full h-full max-h-[68vh] select-none transition-transform duration-150"
              >
                <defs>
                  <pattern
                    id="utHatch"
                    width="8"
                    height="8"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <rect width="8" height="8" fill="#1E3A4C" />
                    <line x1="0" y1="0" x2="0" y2="8" stroke="#38BDF8" strokeOpacity="0.28" strokeWidth="2" />
                  </pattern>
                </defs>

                {regions.map((reg) => {
                  const lvl = reg.slug ? STATE_BY_SLUG[reg.slug] : undefined;
                  const conquered = lvl ? completedSet.has(lvl.slug) : false;
                  const unlocked = lvl ? isUnlocked(lvl) : false;
                  const isCurrent = lvl?.slug === currentSlug;
                  const isHov = hoveredName === reg.name;

                  const dPath = reg.rings
                    .map(
                      (ring) =>
                        ring
                          .map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
                          .join(' ') + ' Z'
                    )
                    .join(' ');

                  let fill = '#1E293B';
                  let stroke = '#475569';

                  if (reg.isUT) {
                    fill = 'url(#utHatch)';
                    stroke = isHov ? '#38BDF8' : '#33658A';
                  } else if (conquered) {
                    fill = isHov ? '#F59E0B' : '#D97706';
                    stroke = '#FDE68A';
                  } else if (isCurrent) {
                    fill = isHov ? '#3B82F6' : '#2563EB';
                    stroke = '#93C5FD';
                  } else if (unlocked) {
                    fill = isHov ? '#475569' : '#334155';
                    stroke = '#94A3B8';
                  } else {
                    fill = isHov ? '#273449' : '#1E293B';
                    stroke = '#334155';
                  }

                  return (
                    <path
                      key={reg.name}
                      d={dPath}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isHov || isCurrent ? 1.8 : 1}
                      className={unlocked && !reg.isUT ? 'cursor-pointer transition-colors duration-150' : ''}
                      onMouseEnter={() => setHoveredName(reg.name)}
                      onMouseLeave={() => setHoveredName(null)}
                      onClick={() => {
                        if (lvl && unlocked) {
                          onSelectLevel(lvl);
                        }
                      }}
                    />
                  );
                })}

                {regions.map((reg) => {
                  if (reg.isUT || !reg.slug) return null;
                  const lvl = STATE_BY_SLUG[reg.slug];
                  if (!lvl) return null;
                  const conquered = completedSet.has(lvl.slug);
                  return (
                    <g key={`lbl-${reg.name}`} className="pointer-events-none">
                      <circle
                        cx={reg.centroid.x}
                        cy={reg.centroid.y}
                        r={11.5}
                        fill={conquered ? '#FEF3C7' : '#0F172A'}
                        fillOpacity={conquered ? 0.96 : 0.88}
                        stroke={conquered ? '#B45309' : '#94A3B8'}
                        strokeWidth={1.3}
                      />
                      <text
                        x={reg.centroid.x}
                        y={reg.centroid.y + 3.8}
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                        fill={conquered ? '#78350F' : '#F8FAFC'}
                      >
                        {lvl.level}
                      </text>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <div className="text-xs text-slate-400">...</div>
            )}

            {/* Hover Tooltip */}
            {hoveredDisplayName && (
              <div className="pointer-events-none absolute top-3 left-3 bg-slate-950/95 border border-slate-700 rounded-md px-3 py-2 text-xs shadow-lg max-w-[240px]">
                <div className="font-semibold text-white">
                  {hoveredDisplayName}
                  {hoveredIsUT && (
                    <span className="text-sky-400 font-normal"> · {t.utTag}</span>
                  )}
                </div>
                {hoveredStateLevel ? (
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    {hoveredStateLevel.level} · {getDifficultyLabel(hoveredStateLevel.difficulty, lang)} ·{' '}
                    {t.districtsLabel(hoveredStateLevel.officialDistrictCount)}
                  </div>
                ) : hoveredIsUT ? (
                  <div className="text-slate-400 text-[11px] mt-0.5">{t.utDesc}</div>
                ) : null}
              </div>
            )}

            {/* Overview Map Zoom Buttons */}
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-950/90 border border-slate-700/80 rounded-lg p-1 shadow-lg">
              <button
                type="button"
                onClick={() => setMapZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
                disabled={mapZoom <= 1}
                aria-label="Zoom Out"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-200 hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMapZoom(1)}
                disabled={mapZoom <= 1}
                aria-label="Reset Zoom"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-amber-400 hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMapZoom((z) => Math.min(2.4, Number((z + 0.35).toFixed(2))))}
                disabled={mapZoom >= 2.4}
                aria-label="Zoom In"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-200 hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Map Legend */}
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-slate-300 bg-slate-950/85 border border-slate-800 rounded-md px-3 py-2">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-amber-600 border border-amber-200 inline-block" />
                {t.legendConquered}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-blue-600 border border-blue-300 inline-block" />
                {t.legendActive}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-slate-700 border border-slate-400 inline-block" />
                {t.legendUnlocked}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#1E3A4C] border border-sky-400/70 inline-block" />
                {t.legendUT}
              </span>
            </div>
          </div>

          {/* Right: Scrollable 28-State Progression List */}
          <div className="lg:col-span-5 overflow-y-auto p-3 sm:p-4 space-y-2.5 bg-slate-50 dark:bg-slate-950/60">
            <div className="pb-3 border-b border-slate-200 dark:border-slate-800 space-y-3">
              <ColorPickerRow
                selectedColor={save.playerColor}
                lang={lang}
                onSelectColor={onSelectColor}
              />
              <ModeAndTeamsPicker
                save={save}
                lang={lang}
                compact
                onSelectMode={onSelectMode}
                onSelectRivals={onSelectRivals}
              />
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 pb-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span>{t.listHeaderLeft}</span>
              <span>{t.listHeaderRight}</span>
            </div>

            {STATE_LEVELS.map((lvl) => {
              const conquered = completedSet.has(lvl.slug);
              const unlocked = isUnlocked(lvl);
              const active = lvl.slug === currentSlug;
              const best = roundProg.bestTimes[lvl.slug];
              const stateDisplay = getStateDisplayName(lvl.slug, lvl.name, lang);
              const diffLabel = getDifficultyLabel(lvl.difficulty, lang);

              return (
                <button
                  key={lvl.slug}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectLevel(lvl)}
                  onMouseEnter={() => setHoveredName(lvl.name)}
                  onMouseLeave={() => setHoveredName(null)}
                  className={`w-full min-h-[54px] text-left px-3.5 py-3 rounded-md border transition-colors flex items-center justify-between gap-3 ${
                    active
                      ? 'bg-amber-50 border-amber-500 text-slate-900 dark:bg-amber-500/15 dark:border-amber-500/70 dark:text-white'
                      : conquered
                      ? 'bg-white border-amber-400/50 hover:border-amber-500 text-slate-900 dark:bg-slate-900/90 dark:border-amber-600/30 dark:hover:border-amber-500/60 dark:text-slate-100 cursor-pointer'
                      : unlocked
                      ? 'bg-white border-slate-200 hover:border-slate-400 text-slate-800 dark:bg-slate-900/70 dark:border-slate-800 dark:hover:border-slate-600 dark:text-slate-200 cursor-pointer'
                      : 'bg-slate-100/80 border-slate-200/70 text-slate-400 dark:bg-slate-950/50 dark:border-slate-900 dark:text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold truncate">
                      <span className="font-mono tabular-nums text-xs text-amber-600 dark:text-amber-400 w-6 shrink-0">
                        {String(lvl.level).padStart(2, '0')}
                      </span>
                      <span className="truncate">{stateDisplay}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 pl-8 truncate">
                      {diffLabel} · {t.teamsLabel(save.selectedRivals)} · {t.districtsLabel(lvl.officialDistrictCount)}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2 font-mono text-xs tabular-nums">
                    {best !== undefined && (
                      <span className="text-slate-500 dark:text-slate-400">{Math.round(best)}s</span>
                    )}
                    {conquered ? (
                      <Check className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    ) : !unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" />
                    ) : (
                      <span className="text-xs text-slate-600 dark:text-slate-300 font-sans">{t.play}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
