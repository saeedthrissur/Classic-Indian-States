import { ArrowRight, Map, Shield } from 'lucide-react';
import { STATE_LEVELS } from '../data/campaignLevels';
import { CampaignSave } from '../types/game';

interface TitleScreenProps {
  save: CampaignSave;
  onPlayCurrent: () => void;
  onOpenCampaign: () => void;
}

export function TitleScreen({ save, onPlayCurrent, onOpenCampaign }: TitleScreenProps) {
  const nextLevelIdx = Math.min(28, Math.max(1, save.unlockedLevel)) - 1;
  const targetLevel = STATE_LEVELS[nextLevelIdx];
  const conqueredCount = save.completedSlugs.length;

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col justify-between px-6 py-8 lg:px-12">
      {/* Minimal Header */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2.5">
          <Shield className="w-5 h-5 text-amber-400" />
          <span className="font-display text-xl font-bold tracking-tight text-amber-400">
            Bharat Conquest
          </span>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-400">
          {conqueredCount} / 28 States Conquered
        </div>
      </div>

      {/* Main Focal Content */}
      <main className="max-w-5xl w-full mx-auto my-auto py-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="text-xs font-medium text-amber-400/90 tracking-wide">
            Classic Real-Time Strategy · 28 Indian States Campaign
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1] text-balance">
            Unify Every District Across All Twenty-Eight States
          </h1>

          <p className="text-base text-slate-300 leading-relaxed max-w-xl">
            Command regional garrisons across real Indian state and district maps. Dispatch half your
            forces with a single drag, chain multi-base strikes across friendly towns, and outmaneuver
            escalating rival commanders from Goa to Uttar Pradesh.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onPlayCurrent}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {conqueredCount > 0
                  ? `Continue · Level ${targetLevel.level}: ${targetLevel.name}`
                  : `Start Campaign · Level 1: ${targetLevel.name}`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenCampaign}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Map className="w-4 h-4 text-amber-400" />
              <span>All 28 States Map</span>
            </button>
          </div>
        </div>

        {/* Clean Rules Summary Panel */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-lg p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-white">
            Battlefield Rules
          </h2>

          <div className="space-y-4 text-sm text-slate-300">
            <div className="pb-3 border-b border-slate-800">
              <div className="font-semibold text-amber-300">01. Drag to Dispatch 50%</div>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                Drag from any saffron outpost to a neutral or rival district to march half of your
                current garrison.
              </p>
            </div>

            <div className="pb-3 border-b border-slate-800">
              <div className="font-semibold text-amber-300">02. Multi-Base Strike Chains</div>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                Sweep across multiple friendly outposts before releasing to launch a coordinated
                simultaneous assault.
              </p>
            </div>

            <div>
              <div className="font-semibold text-amber-300">03. Garrison Growth & Cap</div>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                Captured districts generate +1 troop/sec up to 65. Reinforce frontline forts above 65
                to stockpile overwhelming armies.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="max-w-5xl w-full mx-auto pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
        <span>Mouse & Touch Drag Supported · Spacebar for Mobilize Surge</span>
        <span>Official 28 States & 8 Union Territories Cartography</span>
      </footer>
    </div>
  );
}
