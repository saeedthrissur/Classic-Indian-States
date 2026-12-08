import { Check, Lock, Maximize2, Minus, Plus, Trophy, Unlock, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STATE_LEVELS, STATE_BY_SLUG, UNION_TERRITORIES } from '../data/campaignLevels';
import { loadIndiaOverviewMap } from '../engine/mapLoader';
import { CampaignSave, IndiaOverviewRegion, StateLevelConfig } from '../types/game';

interface CampaignMapModalProps {
  save: CampaignSave;
  currentSlug: string;
  onSelectLevel: (level: StateLevelConfig) => void;
  onToggleUnlockAll: () => void;
  onClose: () => void;
}

export function CampaignMapModal({
  save,
  currentSlug,
  onSelectLevel,
  onToggleUnlockAll,
  onClose,
}: CampaignMapModalProps) {
  const [regions, setRegions] = useState<IndiaOverviewRegion[]>([]);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [mapZoom, setMapZoom] = useState(1);

  useEffect(() => {
    let active = true;
    loadIndiaOverviewMap().then((res) => {
      if (active) setRegions(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const completedSet = new Set(save.completedSlugs);
  const allConquered = completedSet.size >= STATE_LEVELS.length;

  const isUnlocked = (lvl: StateLevelConfig) =>
    save.unlockAll || lvl.level <= save.unlockedLevel || completedSet.has(lvl.slug);

  const hoveredStateLevel = hoveredName
    ? STATE_LEVELS.find((s) => s.name.toLowerCase() === hoveredName.toLowerCase())
    : null;
  const hoveredIsUT = hoveredName
    ? UNION_TERRITORIES.some((u) => u.toLowerCase() === hoveredName.toLowerCase())
    : false;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="w-full max-w-6xl h-[90vh] bg-[#0F172A] border border-slate-700/80 rounded-lg shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white whitespace-nowrap">
              All-India Campaign Map
            </h2>
            <span className="text-slate-600 hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-mono tabular-nums text-amber-400 whitespace-nowrap">
              {completedSet.size} / 28 States Unified
            </span>
            {allConquered && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 whitespace-nowrap">
                <Trophy className="w-3.5 h-3.5" />
                Akhand Bharat Achieved
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleUnlockAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
            >
              {save.unlockAll ? (
                <>
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Standard Lock</span>
                </>
              ) : (
                <>
                  <Unlock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Unlock All 28</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Map"
              className="p-1.5 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-md transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body: Left Interactive India SVG + Right 28-State List */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Full India Map (28 States + 8 Union Territories) */}
          <div className="lg:col-span-7 relative bg-[#111C31] border-b lg:border-b-0 lg:border-r border-slate-800 flex items-center justify-center p-2 sm:p-4 min-h-[300px] overflow-auto">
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

                {/* Level number badges on the 28 states */}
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
              <div className="text-xs text-slate-400">Loading India Cartography...</div>
            )}

            {/* Hover Tooltip */}
            {hoveredName && (
              <div className="pointer-events-none absolute top-4 left-4 bg-slate-950/95 border border-slate-700 rounded-md px-3 py-2 text-xs shadow-lg">
                <div className="font-semibold text-white">
                  {hoveredName}
                  {hoveredIsUT && (
                    <span className="text-sky-400 font-normal"> · Union Territory</span>
                  )}
                </div>
                {hoveredStateLevel ? (
                  <div className="text-slate-400 font-mono text-[11px] mt-0.5">
                    Level {hoveredStateLevel.level} · {hoveredStateLevel.difficulty} ·{' '}
                    {hoveredStateLevel.officialDistrictCount} Districts
                  </div>
                ) : hoveredIsUT ? (
                  <div className="text-slate-400 text-[11px] mt-0.5">
                    Administered Union Territory (non-campaign region)
                  </div>
                ) : null}
              </div>
            )}

            {/* Overview Map Zoom Buttons */}
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-950/90 border border-slate-700/80 rounded-lg p-1 shadow-lg">
              <button
                type="button"
                onClick={() => setMapZoom((z) => Math.max(1, Number((z - 0.35).toFixed(2))))}
                disabled={mapZoom <= 1}
                aria-label="Zoom Out India Map"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-200 hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMapZoom(1)}
                disabled={mapZoom <= 1}
                aria-label="Reset India Map Zoom"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-amber-400 hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMapZoom((z) => Math.min(2.4, Number((z + 0.35).toFixed(2))))}
                disabled={mapZoom >= 2.4}
                aria-label="Zoom In India Map"
                className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-200 hover:bg-slate-800 disabled:opacity-35 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Map Legend */}
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] text-slate-300 bg-slate-950/85 border border-slate-800 rounded-md px-3 py-2">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-amber-600 border border-amber-200 inline-block" />
                Conquered State
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-blue-600 border border-blue-300 inline-block" />
                Active Battle
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-slate-700 border border-slate-400 inline-block" />
                Unlocked State
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#1E3A4C] border border-sky-400/70 inline-block" />
                Union Territory (8)
              </span>
            </div>
          </div>

          {/* Right: Scrollable 28-State Progression List */}
          <div className="lg:col-span-5 overflow-y-auto p-4 space-y-2 bg-slate-950/60">
            <div className="text-xs text-slate-400 pb-2 border-b border-slate-800 flex items-center justify-between">
              <span>28 Official Indian States</span>
              <span>Select to Deploy</span>
            </div>

            {STATE_LEVELS.map((lvl) => {
              const conquered = completedSet.has(lvl.slug);
              const unlocked = isUnlocked(lvl);
              const active = lvl.slug === currentSlug;
              const best = save.bestTimes[lvl.slug];

              return (
                <button
                  key={lvl.slug}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectLevel(lvl)}
                  onMouseEnter={() => setHoveredName(lvl.name)}
                  onMouseLeave={() => setHoveredName(null)}
                  className={`w-full min-h-[52px] text-left px-3.5 py-3 rounded-md border transition-colors flex items-center justify-between gap-3 ${
                    active
                      ? 'bg-amber-500/15 border-amber-500/70 text-white'
                      : conquered
                      ? 'bg-slate-900/90 border-amber-600/30 hover:border-amber-500/60 text-slate-100 cursor-pointer'
                      : unlocked
                      ? 'bg-slate-900/70 border-slate-800 hover:border-slate-600 text-slate-200 cursor-pointer'
                      : 'bg-slate-950/50 border-slate-900 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-semibold truncate">
                      <span className="font-mono tabular-nums text-xs text-amber-400 w-6 shrink-0">
                        {String(lvl.level).padStart(2, '0')}
                      </span>
                      <span className="truncate">{lvl.name}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 pl-8 truncate">
                      {lvl.difficulty} · {lvl.officialDistrictCount} Districts · {lvl.region}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2 font-mono text-xs tabular-nums">
                    {best !== undefined && (
                      <span className="text-slate-400">{Math.round(best)}s</span>
                    )}
                    {conquered ? (
                      <Check className="w-4 h-4 text-amber-400" />
                    ) : !unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-600" />
                    ) : (
                      <span className="text-xs text-slate-300 font-sans">Play</span>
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
