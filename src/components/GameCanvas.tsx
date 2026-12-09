import { Gauge, Layers, Maximize2, Minus, Plus, Sparkles, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FACTION_PALETTES, getPaletteForOwner } from '../data/factions';
import {
  BattleSimulation,
  claimStartingDistrict,
  dispatchTroops,
  getBattleStats,
  stepBattleSimulation,
  triggerSurge,
} from '../engine/rtsEngine';
import { Lang, UI_TEXT } from '../i18n/translations';
import { DistrictPoly, GamePhase, GameStats, Point2D, TerritoryNode } from '../types/game';
import { pointInPolygon } from '../utils/topojson';

interface GameCanvasProps {
  simRef: React.MutableRefObject<BattleSimulation | null>;
  phase: GamePhase;
  lang: Lang;
  onStatsTick: (stats: GameStats) => void;
  onOutcome: (outcome: 'WON' | 'LOST') => void;
}

interface DragState {
  active: boolean;
  queuedIds: string[];
  pointerMap: Point2D;
  hoveredTargetId: string | null;
  startedClickOnly: boolean;
}

interface PanState {
  active: boolean;
  startClientX: number;
  startClientY: number;
  startPanX: number;
  startPanY: number;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;

export function GameCanvas({ simRef, phase, lang, onStatsTick, onOutcome }: GameCanvasProps) {
  const t = UI_TEXT[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState>({
    active: false,
    queuedIds: [],
    pointerMap: { x: 0, y: 0 },
    hoveredTargetId: null,
    startedClickOnly: false,
  });
  const panRef = useRef<PanState>({
    active: false,
    startClientX: 0,
    startClientY: 0,
    startPanX: 0,
    startPanY: 0,
  });
  const activeTouchesRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    panX: number;
    panY: number;
    midX: number;
    midY: number;
  } | null>(null);

  const viewRef = useRef({ zoom: 1, panX: 0, panY: 0 });
  const selectedIdsRef = useRef<string[]>([]);
  const hoveredDistrictRef = useRef<DistrictPoly | null>(null);
  const transformRef = useRef({
    scale: 1,
    baseScale: 1,
    offsetX: 0,
    offsetY: 0,
    cssW: 1000,
    cssH: 700,
    mapW: 1000,
    mapH: 700,
  });

  const [hoveredInfo, setHoveredInfo] = useState<{
    sectorName: string;
    districtName: string;
    ownerLabel: string;
    troops: number;
  } | null>(null);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [zoomDisplay, setZoomDisplay] = useState(1);
  const [surgeUI, setSurgeUI] = useState({ active: 0, cooldown: 0 });
  const [aiClearedBanner, setAiClearedBanner] = useState(false);
  const [awaitingStartPick, setAwaitingStartPick] = useState(true);
  const [allBasesSelected, setAllBasesSelected] = useState(false);

  // Reset zoom/pan cleanly whenever a new level loads
  useEffect(() => {
    viewRef.current = { zoom: 1, panX: 0, panY: 0 };
    setZoomDisplay(1);
    selectedIdsRef.current = [];
    setAllBasesSelected(false);
    setAwaitingStartPick(Boolean(simRef.current?.awaitingStartPick));
  }, [simRef.current?.level.slug]);

  useEffect(() => {
    if (simRef.current) {
      simRef.current.speedMultiplier = speed;
    }
  }, [speed, simRef]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && phase === 'PLAYING' && simRef.current) {
        e.preventDefault();
        triggerSurge(simRef.current);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, simRef]);

  const clampView = (zoom: number, panX: number, panY: number) => {
    const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
    const { baseScale, cssW, cssH, mapW, mapH } = transformRef.current;
    const totalW = mapW * baseScale * z;
    const totalH = mapH * baseScale * z;
    const maxPanX = Math.max(40, (totalW - cssW) * 0.55 + cssW * 0.15);
    const maxPanY = Math.max(40, (totalH - cssH) * 0.55 + cssH * 0.15);

    if (z <= 1.02) {
      return { zoom: 1, panX: 0, panY: 0 };
    }
    return {
      zoom: z,
      panX: Math.max(-maxPanX, Math.min(maxPanX, panX)),
      panY: Math.max(-maxPanY, Math.min(maxPanY, panY)),
    };
  };

  const applyZoomFactor = (factor: number, anchorClientX?: number, anchorClientY?: number) => {
    const cur = viewRef.current;
    const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, cur.zoom * factor));
    if (Math.abs(nextZoom - cur.zoom) < 0.005) return;

    let nextPanX = cur.panX * (nextZoom / cur.zoom);
    let nextPanY = cur.panY * (nextZoom / cur.zoom);

    if (anchorClientX !== undefined && anchorClientY !== undefined && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const relX = anchorClientX - rect.left - rect.width / 2;
      const relY = anchorClientY - rect.top - rect.height / 2;
      const ratio = nextZoom / cur.zoom;
      nextPanX = relX - (relX - cur.panX) * ratio;
      nextPanY = relY - (relY - cur.panY) * ratio;
    }

    const clamped = clampView(nextZoom, nextPanX, nextPanY);
    viewRef.current = clamped;
    setZoomDisplay(Number(clamped.zoom.toFixed(2)));
  };

  const resetZoom = () => {
    viewRef.current = { zoom: 1, panX: 0, panY: 0 };
    setZoomDisplay(1);
  };

  // Main 60fps simulation & render loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let uiTimer = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const sim = simRef.current;
      const canvas = canvasRef.current;
      const container = containerRef.current;

      if (sim && canvas && container) {
        if (phase === 'PLAYING' && sim.outcome === 'PLAYING') {
          const outcome = stepBattleSimulation(sim, dt);
          if (outcome === 'WON' || outcome === 'LOST') {
            onStatsTick(getBattleStats(sim));
            onOutcome(outcome);
          }
        }

        uiTimer += dt;
        if (uiTimer >= 0.12) {
          uiTimer = 0;
          onStatsTick(getBattleStats(sim));
          setSurgeUI({
            active: sim.surgeRemainingSec,
            cooldown: sim.surgeCooldownSec,
          });
          setAiClearedBanner(sim.aiEliminatedNotified && sim.outcome === 'PLAYING');
          setAwaitingStartPick(sim.awaitingStartPick);
          setAllBasesSelected(selectedIdsRef.current.length > 1);
          if (sim.speedMultiplier !== speed) {
            setSpeed(sim.speedMultiplier);
          }
        }

        const rect = container.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetW = Math.max(1, Math.floor(rect.width * dpr));
        const targetH = Math.max(1, Math.floor(rect.height * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawBattlefield(
            ctx,
            rect.width,
            rect.height,
            dpr,
            sim,
            dragRef.current,
            selectedIdsRef.current,
            hoveredDistrictRef.current,
            now / 1000,
            viewRef.current,
            lang,
            transformRef
          );
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, simRef, onStatsTick, onOutcome, speed, lang]);

  const clientToMap = (clientX: number, clientY: number): Point2D => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const cx = clientX - rect.left;
    const cy = clientY - rect.top;
    const { scale, offsetX, offsetY } = transformRef.current;
    return {
      x: (cx - offsetX) / scale,
      y: (cy - offsetY) / scale,
    };
  };

  const findDistrictAt = (pt: Point2D): DistrictPoly | null => {
    const sim = simRef.current;
    if (!sim) return null;
    for (const poly of sim.mapData.districtPolys) {
      if (pointInPolygon(pt, poly.rings)) return poly;
    }
    return null;
  };

  const findNodeAt = (pt: Point2D, hitExtraPx = 18): TerritoryNode | null => {
    const sim = simRef.current;
    if (!sim) return null;
    const { scale, cssW } = transformRef.current;
    const isPhone = cssW < 768;
    const visualBoost = getVisualNodeScale(cssW, viewRef.current.zoom);
    const extraInMap = hitExtraPx / Math.max(0.25, scale);

    let best: TerritoryNode | null = null;
    let bestD = Infinity;
    for (const node of sim.nodes) {
      const effRadius = node.radius * visualBoost;
      const d = Math.hypot(node.x - pt.x, node.y - pt.y);
      if (d <= effRadius + extraInMap * (isPhone ? 1.15 : 1) && d < bestD) {
        bestD = d;
        best = node;
      }
    }
    if (best) return best;

    const poly = findDistrictAt(pt);
    if (poly) {
      return sim.nodes.find((n) => n.id === poly.sectorId) || null;
    }
    return null;
  };

  const updateHoverUI = (pt: Point2D) => {
    const sim = simRef.current;
    if (!sim) return;
    const dist = findDistrictAt(pt);
    hoveredDistrictRef.current = dist;

    const node = findNodeAt(pt, 14);
    if (node) {
      const ownerLabel =
        node.owner === 'player'
          ? t.yourTerritory
          : node.owner === 'neutral'
          ? t.neutralTerritory
          : t.rivalTerritory;
      setHoveredInfo({
        sectorName: node.name,
        districtName: dist && dist.name !== node.name ? dist.name : '',
        ownerLabel,
        troops: node.troops,
      });
    } else if (dist) {
      const secNode = sim.nodes.find((n) => n.id === dist.sectorId);
      setHoveredInfo({
        sectorName: secNode ? secNode.name : dist.name,
        districtName: dist.name,
        ownerLabel:
          secNode?.owner === 'player'
            ? t.yourTerritory
            : secNode?.owner === 'neutral' || !secNode
            ? t.neutralTerritory
            : t.rivalTerritory,
        troops: secNode?.troops ?? 0,
      });
    } else {
      setHoveredInfo(null);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }

    if (e.pointerType === 'touch') {
      activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouchesRef.current.size === 2) {
        // Cancel single-finger drag/pan and start 2-finger pinch zoom
        dragRef.current.active = false;
        dragRef.current.queuedIds = [];
        panRef.current.active = false;
        const pts = Array.from(activeTouchesRef.current.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        pinchStartRef.current = {
          dist,
          zoom: viewRef.current.zoom,
          panX: viewRef.current.panX,
          panY: viewRef.current.panY,
          midX: (pts[0].x + pts[1].x) / 2,
          midY: (pts[0].y + pts[1].y) / 2,
        };
        return;
      }
    }

    if (phase !== 'PLAYING' || !simRef.current) return;

    const pt = clientToMap(e.clientX, e.clientY);
    const hitExtra = e.pointerType === 'touch' ? 26 : 18;
    const hitNode = findNodeAt(pt, hitExtra);

    // Let player tap ANY district on the map to choose their starting hub
    if (simRef.current.awaitingStartPick) {
      if (hitNode && claimStartingDistrict(simRef.current, hitNode.id)) {
        setAwaitingStartPick(false);
        onStatsTick(getBattleStats(simRef.current));
      }
      return;
    }

    // Click-then-click fallback if player already had friendly node(s) selected
    if (selectedIdsRef.current.length > 0 && hitNode && hitNode.owner !== 'player') {
      dispatchTroops(simRef.current, selectedIdsRef.current, hitNode.id, 'player');
      selectedIdsRef.current = [];
      return;
    }

    if (hitNode && hitNode.owner === 'player') {
      dragRef.current = {
        active: true,
        queuedIds: [hitNode.id],
        pointerMap: pt,
        hoveredTargetId: hitNode.id,
        startedClickOnly: true,
      };
    } else if (selectedIdsRef.current.length > 0 && hitNode) {
      dispatchTroops(simRef.current, selectedIdsRef.current, hitNode.id, 'player');
      selectedIdsRef.current = [];
    } else {
      selectedIdsRef.current = [];
      // Start map pan when dragging empty space (or zoomed in)
      if (viewRef.current.zoom > 1.01) {
        panRef.current = {
          active: true,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startPanX: viewRef.current.panX,
          startPanY: viewRef.current.panY,
        };
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch' && activeTouchesRef.current.has(e.pointerId)) {
      activeTouchesRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activeTouchesRef.current.size === 2 && pinchStartRef.current && canvasRef.current) {
        const pts = Array.from(activeTouchesRef.current.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const ps = pinchStartRef.current;

        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, ps.zoom * (dist / ps.dist)));
        const rect = canvasRef.current.getBoundingClientRect();
        const relMidX = ps.midX - rect.left - rect.width / 2;
        const relMidY = ps.midY - rect.top - rect.height / 2;
        const ratio = nextZoom / ps.zoom;
        const nextPanX = relMidX - (relMidX - ps.panX) * ratio + (midX - ps.midX);
        const nextPanY = relMidY - (relMidY - ps.panY) * ratio + (midY - ps.midY);

        const clamped = clampView(nextZoom, nextPanX, nextPanY);
        viewRef.current = clamped;
        setZoomDisplay(Number(clamped.zoom.toFixed(2)));
        return;
      }
    }

    if (panRef.current.active) {
      const dx = e.clientX - panRef.current.startClientX;
      const dy = e.clientY - panRef.current.startClientY;
      const clamped = clampView(
        viewRef.current.zoom,
        panRef.current.startPanX + dx,
        panRef.current.startPanY + dy
      );
      viewRef.current = clamped;
      return;
    }

    const pt = clientToMap(e.clientX, e.clientY);
    updateHoverUI(pt);

    const drag = dragRef.current;
    if (!drag.active || !simRef.current) return;

    drag.pointerMap = pt;
    const hitExtra = e.pointerType === 'touch' ? 24 : 16;
    const hit = findNodeAt(pt, hitExtra);
    drag.hoveredTargetId = hit ? hit.id : null;

    if (hit && hit.id !== drag.queuedIds[0]) {
      drag.startedClickOnly = false;
    }

    if (hit && hit.owner === 'player' && !drag.queuedIds.includes(hit.id)) {
      drag.queuedIds.push(hit.id);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === 'touch') {
      activeTouchesRef.current.delete(e.pointerId);
      if (activeTouchesRef.current.size < 2) {
        pinchStartRef.current = null;
      }
    }

    if (panRef.current.active) {
      panRef.current.active = false;
      return;
    }

    const drag = dragRef.current;
    const sim = simRef.current;
    if (!drag.active || !sim) return;

    const pt = clientToMap(e.clientX, e.clientY);
    const hitExtra = e.pointerType === 'touch' ? 26 : 18;
    const target = findNodeAt(pt, hitExtra);

    if (target) {
      if (drag.queuedIds.length === 1 && target.id === drag.queuedIds[0]) {
        if (selectedIdsRef.current.includes(target.id)) {
          selectedIdsRef.current = [];
        } else {
          selectedIdsRef.current = [target.id];
        }
      } else {
        const sources = drag.queuedIds.filter((id) => id !== target.id);
        if (sources.length > 0) {
          dispatchTroops(sim, sources, target.id, 'player');
          selectedIdsRef.current = [];
        }
      }
    } else {
      selectedIdsRef.current = [];
    }

    dragRef.current = {
      active: false,
      queuedIds: [],
      pointerMap: pt,
      hoveredTargetId: null,
      startedClickOnly: false,
    };
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    applyZoomFactor(factor, e.clientX, e.clientY);
  };

  return (
    <div ref={containerRef} className="relative flex-1 w-full h-full overflow-hidden bg-[#0F172A]">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onPointerLeave={() => {
          hoveredDistrictRef.current = null;
          setHoveredInfo(null);
        }}
        className="w-full h-full block touch-none cursor-crosshair"
      />

      {/* Top-left District/Sector readout (stays clear of bottom touch controls on phones) */}
      {hoveredInfo && (
        <div className="pointer-events-none absolute top-3 left-3 bg-slate-950/90 border border-slate-700/80 rounded-md px-3 py-2 text-xs text-slate-200 shadow-lg max-w-[240px]">
          <div className="font-semibold text-slate-100 truncate">
            {hoveredInfo.sectorName}
            {hoveredInfo.districtName ? (
              <span className="text-slate-400 font-normal"> · {hoveredInfo.districtName}</span>
            ) : null}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5 font-sans">
            {hoveredInfo.ownerLabel} · {t.troopsCount(hoveredInfo.troops)}
          </div>
        </div>
      )}

      {/* Tap-any-district-to-start Banner */}
      {awaitingStartPick && phase === 'PLAYING' && (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 bg-slate-950/95 border-2 border-amber-400/80 rounded-xl px-4 py-2 text-xs sm:text-sm text-white font-semibold shadow-2xl flex items-center gap-2.5 max-w-[92vw]">
          <span
            className="w-3.5 h-3.5 rounded-full border-2 border-white shrink-0"
            style={{
              backgroundColor:
                FACTION_PALETTES[simRef.current?.playerColor ?? 'amber'].swatchHex,
            }}
          />
          <span className="truncate">{t.pickStartPrompt}</span>
        </div>
      )}

      {/* Rival teams cleared reminder */}
      {aiClearedBanner && !awaitingStartPick && (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 bg-slate-950/90 border border-amber-500/40 rounded-md px-3.5 py-1.5 text-xs text-amber-300 font-medium shadow-md flex items-center gap-2 whitespace-nowrap max-w-[92vw] truncate">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">{t.rivalEliminated}</span>
        </div>
      )}

      {/* Bottom Responsive Controls Bar (prevents zoom/tactical overlap on narrow phones) */}
      <div className="pointer-events-none absolute bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-4 flex items-center justify-between gap-2 z-10">
        {/* Bottom-left Map Zoom Controls */}
        <div className="pointer-events-auto flex items-center gap-1 bg-slate-950/90 border border-slate-700/80 rounded-lg p-1 shadow-lg shrink-0">
          <button
            type="button"
            onClick={() => applyZoomFactor(1 / 1.35)}
            disabled={zoomDisplay <= MIN_ZOOM}
            aria-label="Zoom Out"
            title="Zoom Out"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-200 hover:bg-slate-800 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onClick={resetZoom}
            disabled={zoomDisplay <= MIN_ZOOM}
            aria-label="Reset Map View"
            title="Reset Zoom"
            className="h-9 px-1.5 sm:px-2 inline-flex items-center justify-center gap-1 rounded-md text-xs font-mono tabular-nums text-slate-300 hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Maximize2 className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">{Math.round(zoomDisplay * 100)}%</span>
          </button>

          <button
            type="button"
            onClick={() => applyZoomFactor(1.35)}
            disabled={zoomDisplay >= MAX_ZOOM}
            aria-label="Zoom In"
            title="Zoom In"
            className="w-9 h-9 inline-flex items-center justify-center rounded-md text-slate-200 hover:bg-slate-800 disabled:opacity-35 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Bottom-right Tactical Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const sim = simRef.current;
              if (!sim || phase !== 'PLAYING' || sim.awaitingStartPick) return;
              const playerIds = sim.nodes.filter((n) => n.owner === 'player').map((n) => n.id);
              if (playerIds.length === 0) return;
              if (selectedIdsRef.current.length === playerIds.length) {
                selectedIdsRef.current = [];
                setAllBasesSelected(false);
              } else {
                selectedIdsRef.current = playerIds;
                setAllBasesSelected(true);
              }
            }}
            disabled={phase !== 'PLAYING' || awaitingStartPick}
            className={`h-11 sm:h-10 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
              allBasesSelected
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/70'
                : 'bg-slate-950/90 text-slate-200 border-slate-700 hover:bg-slate-900'
            }`}
            title={t.allBasesBtn}
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">{t.allBasesBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
            className={`h-11 sm:h-10 inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-mono font-semibold rounded-lg border transition-colors cursor-pointer ${
              speed === 2
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/60'
                : 'bg-slate-950/90 text-slate-200 border-slate-700 hover:bg-slate-900'
            }`}
            title="Toggle Game Speed (1x / 2x)"
          >
            <Gauge className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span>{speed}x</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (simRef.current && !simRef.current.awaitingStartPick) {
                triggerSurge(simRef.current);
              }
            }}
            disabled={phase !== 'PLAYING' || awaitingStartPick || surgeUI.cooldown > 0 || surgeUI.active > 0}
            className={`h-11 sm:h-10 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
              surgeUI.active > 0
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : surgeUI.cooldown > 0
                ? 'bg-slate-950/90 text-slate-500 border-slate-800 cursor-not-allowed'
                : 'bg-slate-950/90 text-amber-400 border-amber-500/50 hover:bg-amber-500/15'
            }`}
            title="Boost movement speed +50% and unit growth +40% for 5 seconds (Space)"
          >
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            {surgeUI.active > 0 ? (
              <span className="font-mono tabular-nums">{surgeUI.active.toFixed(1)}s</span>
            ) : surgeUI.cooldown > 0 ? (
              <span className="font-mono tabular-nums">{Math.ceil(surgeUI.cooldown)}s</span>
            ) : (
              <span>{t.surge}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function getVisualNodeScale(cssW: number, zoom: number): number {
  // Make territory emblems noticeably larger & easier to tap/see on phones,
  // while scaling down gently as the user zooms in so zoomed-in maps stay crisp
  const phoneBoost = cssW < 520 ? 1.42 : cssW < 820 ? 1.24 : 1.06;
  return phoneBoost / Math.pow(zoom, 0.42);
}

function drawBattlefield(
  ctx: CanvasRenderingContext2D,
  cssW: number,
  cssH: number,
  dpr: number,
  sim: BattleSimulation,
  drag: DragState,
  selectedIds: string[],
  hoveredDist: DistrictPoly | null,
  timeSec: number,
  view: { zoom: number; panX: number; panY: number },
  lang: Lang,
  transformRef: React.MutableRefObject<{
    scale: number;
    baseScale: number;
    offsetX: number;
    offsetY: number;
    cssW: number;
    cssH: number;
    mapW: number;
    mapH: number;
  }>
) {
  const t = UI_TEXT[lang];
  ctx.save();
  ctx.scale(dpr, dpr);

  // 1. Cartographic strategy-board backdrop
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, cssW, cssH);

  const mapW = sim.mapData.viewBox.width;
  const mapH = sim.mapData.viewBox.height;
  // Tighter padding on small phones so the state map uses maximum screen area
  const padX = cssW < 640 ? 6 : Math.max(12, cssW * 0.02);
  const padY = cssW < 640 ? 12 : Math.max(12, cssH * 0.02);
  const baseScale = Math.min((cssW - padX * 2) / mapW, (cssH - padY * 2) / mapH);
  const scale = baseScale * view.zoom;

  const offsetX = cssW / 2 - (mapW * scale) / 2 + view.panX;
  const offsetY = cssH / 2 - (mapH * scale) / 2 + view.panY;

  transformRef.current = { scale, baseScale, offsetX, offsetY, cssW, cssH, mapW, mapH };

  // Subtle background coordinate graticule
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.72)';
  ctx.lineWidth = 1;
  const gridStep = 64;
  for (let gx = ((offsetX % gridStep) + gridStep) % gridStep; gx < cssW; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, cssH);
    ctx.stroke();
  }
  for (let gy = ((offsetY % gridStep) + gridStep) % gridStep; gy < cssH; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(cssW, gy);
    ctx.stroke();
  }

  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  const nodeById = new Map(sim.nodes.map((n) => [n.id, n]));
  const nodeScale = getVisualNodeScale(cssW, view.zoom);
  const squadScale = (cssW < 640 ? 1.45 : 1.15) / Math.pow(view.zoom, 0.35);

  // 2A. Render District Polygon Fills cleanly (even-odd handles enclaves & subdivided sectors)
  const buildPolyPath = (poly: DistrictPoly) => {
    ctx.beginPath();
    for (const ring of poly.rings) {
      if (ring.length === 0) continue;
      ctx.moveTo(ring[0].x, ring[0].y);
      for (let i = 1; i < ring.length; i++) {
        ctx.lineTo(ring[i].x, ring[i].y);
      }
      ctx.closePath();
    }
  };

  for (const poly of sim.mapData.districtPolys) {
    const ownerNode = nodeById.get(poly.sectorId);
    const owner = ownerNode ? ownerNode.owner : 'neutral';
    const palette = getPaletteForOwner(owner, sim.playerColor, sim.aiColors);
    const isHovered = hoveredDist?.id === poly.id;

    buildPolyPath(poly);
    ctx.fillStyle = isHovered ? palette.polyHover : palette.polyFill;
    ctx.fill('evenodd');
  }

  // 2B. Render Crisp District Borders in priority order (Neutral -> AI -> Player) so active borders are never erased
  const borderBuckets: { neutral: DistrictPoly[]; ai: DistrictPoly[]; player: DistrictPoly[] } = {
    neutral: [],
    ai: [],
    player: [],
  };
  for (const poly of sim.mapData.districtPolys) {
    const ownerNode = nodeById.get(poly.sectorId);
    const owner = ownerNode ? ownerNode.owner : 'neutral';
    if (owner === 'player') borderBuckets.player.push(poly);
    else if (owner === 'neutral') borderBuckets.neutral.push(poly);
    else borderBuckets.ai.push(poly);
  }

  ctx.lineJoin = 'round';
  for (const bucket of [borderBuckets.neutral, borderBuckets.ai, borderBuckets.player]) {
    for (const poly of bucket) {
      const ownerNode = nodeById.get(poly.sectorId);
      const owner = ownerNode ? ownerNode.owner : 'neutral';
      const palette = getPaletteForOwner(owner, sim.playerColor, sim.aiColors);
      const isHovered = hoveredDist?.id === poly.id;

      buildPolyPath(poly);
      ctx.strokeStyle = isHovered ? '#FFFFFF' : palette.polyBorder;
      ctx.lineWidth = (owner === 'player' ? 1.85 : owner === 'neutral' ? 1.25 : 1.55) / scale;
      ctx.stroke();
    }
  }

  // 3. Strategic corridor lines between neighboring territory nodes
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 1.4 / Math.pow(view.zoom, 0.4);
  ctx.setLineDash([5, 5]);
  const drawnEdges = new Set<string>();
  for (const node of sim.nodes) {
    for (const nbId of node.neighbors) {
      const key = node.id < nbId ? `${node.id}|${nbId}` : `${nbId}|${node.id}`;
      if (drawnEdges.has(key)) continue;
      drawnEdges.add(key);
      const nb = nodeById.get(nbId);
      if (!nb) continue;
      ctx.beginPath();
      ctx.moveTo(node.x, node.y);
      ctx.lineTo(nb.x, nb.y);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 4. Level 1 Gentle Tutorial Drag Hint (until first player dispatch)
  if (sim.level.level === 1 && sim.troopsSent === 0 && !drag.active && sim.outcome === 'PLAYING') {
    const pNode = sim.nodes.find((n) => n.owner === 'player');
    const nNode = sim.nodes
      .filter((n) => n.owner === 'neutral')
      .sort((a, b) => a.troops - b.troops)[0];
    if (pNode && nNode) {
      const pulseT = (timeSec * 0.85) % 1;
      const hx = pNode.x + (nNode.x - pNode.x) * pulseT;
      const hy = pNode.y + (nNode.y - pNode.y) * pulseT;

      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
      ctx.lineWidth = 3.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(pNode.x, pNode.y);
      ctx.lineTo(nNode.x, nNode.y);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(hx, hy, 7 * nodeScale, 0, Math.PI * 2);
      ctx.fill();

      const midX = (pNode.x + nNode.x) / 2;
      const midY = (pNode.y + nNode.y) / 2 - 20 * nodeScale;
      ctx.font = `700 ${Math.round(14 * nodeScale)}px "Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 4;
      ctx.strokeText(t.dragHint, midX, midY);
      ctx.fillStyle = '#FDE68A';
      ctx.fillText(t.dragHint, midX, midY);
      ctx.restore();
    }
  }

  // 5. Visual Pulses (Captures / Reinforcements / Surge)
  for (const p of sim.pulses) {
    const pt = p.age / p.duration;
    const alpha = Math.max(0, 1 - pt);
    const r = (12 + p.maxRadius * pt) * nodeScale;
    ctx.save();
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = alpha * 0.8;
    ctx.lineWidth = 3 * nodeScale;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.stroke();

    if (p.label) {
      const pulseText =
        p.label === 'Captured'
          ? t.capturedPulse
          : p.label === 'Lost'
          ? t.lostPulse
          : p.label === 'YOU_START'
          ? t.youStartPulse
          : p.label;
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${Math.round(13 * nodeScale)}px "JetBrains Mono", "Noto Sans Malayalam", monospace`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.5;
      ctx.strokeText(pulseText, p.x, p.y - 26 * nodeScale - pt * 20);
      ctx.fillStyle = p.color;
      ctx.fillText(pulseText, p.x, p.y - 26 * nodeScale - pt * 20);
    }
    ctx.restore();
  }

  // 6. Active Drag-to-Send & Multi-Base Strike Preview
  const activeQueue = drag.active ? drag.queuedIds : selectedIds;
  if (drag.active && drag.queuedIds.length > 0) {
    const targetNode = drag.hoveredTargetId ? nodeById.get(drag.hoveredTargetId) : null;
    const dest = targetNode ? { x: targetNode.x, y: targetNode.y } : drag.pointerMap;

    const sources = targetNode
      ? drag.queuedIds.filter((id) => id !== targetNode.id)
      : drag.queuedIds;

    let totalPreview = 0;
    for (const sId of sources) {
      const sNode = nodeById.get(sId);
      if (!sNode) continue;
      totalPreview += Math.floor(sNode.troops * 0.5);

      ctx.save();
      ctx.strokeStyle = targetNode
        ? targetNode.owner === 'player'
          ? '#34D399'
          : '#FBBF24'
        : 'rgba(251, 191, 36, 0.88)';
      ctx.lineWidth = 3.5 * nodeScale;
      ctx.setLineDash([9, 6]);
      ctx.lineDashOffset = -timeSec * 48;
      ctx.beginPath();
      ctx.moveTo(sNode.x, sNode.y);
      ctx.lineTo(dest.x, dest.y);
      ctx.stroke();
      ctx.restore();
    }

    if (targetNode && sources.length > 0) {
      const targetR = targetNode.radius * nodeScale;
      ctx.save();
      ctx.strokeStyle = targetNode.owner === 'player' ? '#34D399' : '#FBBF24';
      ctx.lineWidth = 3.5 * nodeScale;
      ctx.beginPath();
      ctx.arc(targetNode.x, targetNode.y, targetR + 8 * nodeScale, 0, Math.PI * 2);
      ctx.stroke();

      const actionLabel =
        targetNode.owner === 'player'
          ? t.reinforcePreview(totalPreview)
          : t.strikePreview(totalPreview);
      ctx.font = `700 ${Math.round(13 * nodeScale)}px "JetBrains Mono", "Noto Sans Malayalam", monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0F172A';
      const w = ctx.measureText(actionLabel).width + 18;
      const h = 22 * nodeScale;
      ctx.fillRect(targetNode.x - w / 2, targetNode.y - targetR - h - 12, w, h);
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(targetNode.x - w / 2, targetNode.y - targetR - h - 12, w, h);
      ctx.fillStyle = '#FDE68A';
      ctx.textBaseline = 'middle';
      ctx.fillText(actionLabel, targetNode.x, targetNode.y - targetR - h / 2 - 12);
      ctx.restore();
    }
  }

  // 7. Advancing Unit Groups (Luminous directional beacons + unit badges)
  for (const sq of sim.squads) {
    const x = sq.startX + (sq.targetX - sq.startX) * sq.progress;
    const y = sq.startY + (sq.targetY - sq.startY) * sq.progress;
    const angle = Math.atan2(sq.targetY - sq.startY, sq.targetX - sq.startX);
    const color = getPaletteForOwner(sq.owner, sim.playerColor, sim.aiColors).squad;
    const sz = squadScale;

    ctx.save();
    // Smooth glowing flow trail
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 4.5 * sz;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(angle) * 24 * sz, y - Math.sin(angle) * 24 * sz);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Luminous directional kite/orb beacon
    ctx.globalAlpha = 1;
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(11 * sz, 0);
    ctx.quadraticCurveTo(0, -8.5 * sz, -9 * sz, 0);
    ctx.quadraticCurveTo(0, 8.5 * sz, 11 * sz, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8 * sz;
    ctx.stroke();

    // Inner bright core dot
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0.5 * sz, 0, 2.5 * sz, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Clear troop count badge above marching battalion
    ctx.save();
    ctx.font = `700 ${Math.round(12 * sz)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 4;
    ctx.strokeText(String(sq.troops), x, y - 13 * sz);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(String(sq.troops), x, y - 13 * sz);
    ctx.restore();
  }

  // 8. Territory Garrison Nodes (Scaled up cleanly for phone legibility)
  for (const node of sim.nodes) {
    const palette = getPaletteForOwner(node.owner, sim.playerColor, sim.aiColors);
    const isQueued = activeQueue.includes(node.id);
    const r = node.radius * nodeScale;

    ctx.save();

    // Soft glowing beacon around every selectable district while picking start hub
    if (sim.awaitingStartPick) {
      const playerSwatch = FACTION_PALETTES[sim.playerColor].swatchHex;
      const pulse = 0.45 + 0.35 * Math.sin(timeSec * 3.8);
      ctx.save();
      ctx.strokeStyle = playerSwatch;
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 2.4 * nodeScale;
      ctx.beginPath();
      ctx.arc(node.x, node.y, r + 6 * nodeScale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Crisp bright halo around all player hubs so you always spot yourself immediately
    if (node.owner === 'player') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2.5 * nodeScale;
      ctx.beginPath();
      ctx.arc(node.x, node.y, r + 5.5 * nodeScale, 0, Math.PI * 2);
      ctx.stroke();

      // Gentle welcoming ring during the first 3.5 seconds after picking start hub
      if (sim.elapsedSec < 3.5) {
        const wave = (timeSec * 1.4) % 1;
        ctx.strokeStyle = palette.nodeRing;
        ctx.globalAlpha = Math.max(0, 1 - wave);
        ctx.lineWidth = 2.5 * nodeScale;
        ctx.beginPath();
        ctx.arc(node.x, node.y, r + (6 + wave * 18) * nodeScale, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Queued / selected outer glow ring
    if (isQueued) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.8 * nodeScale;
      ctx.beginPath();
      ctx.arc(node.x, node.y, r + 8.5 * nodeScale, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Native Cap Ring (0..65)
    const capFrac = Math.min(1, node.troops / node.cap);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.lineWidth = 4.5 * nodeScale;
    ctx.beginPath();
    ctx.arc(node.x, node.y, r + 2.5 * nodeScale, 0, Math.PI * 2);
    ctx.stroke();

    if (node.owner !== 'neutral') {
      ctx.strokeStyle = node.troops > node.cap ? '#34D399' : palette.nodeRing;
      ctx.lineWidth = 3 * nodeScale;
      ctx.beginPath();
      ctx.arc(node.x, node.y, r + 2.5 * nodeScale, -Math.PI / 2, -Math.PI / 2 + capFrac * Math.PI * 2);
      ctx.stroke();
    }

    // Distinct shape per faction (Circle player/neutral, Octagon ai1, Square ai2, Hexagon ai3, Diamond ai4, Pentagon ai5, Triangle ai6)
    ctx.fillStyle = palette.nodeFill;
    ctx.strokeStyle = palette.nodeRing;
    ctx.lineWidth = 2 * nodeScale;

    if (node.owner === 'ai1') {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = node.x + Math.cos(a) * r;
        const py = node.y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (node.owner === 'ai2') {
      const sr = r * 0.92;
      ctx.beginPath();
      ctx.roundRect(node.x - sr, node.y - sr, sr * 2, sr * 2, 5 * nodeScale);
      ctx.fill();
      ctx.stroke();
    } else if (node.owner === 'ai3') {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = node.x + Math.cos(a) * (r * 1.04);
        const py = node.y + Math.sin(a) * (r * 1.04);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (node.owner === 'ai4') {
      const dr = r * 1.12;
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - dr);
      ctx.lineTo(node.x + dr, node.y);
      ctx.lineTo(node.x, node.y + dr);
      ctx.lineTo(node.x - dr, node.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (node.owner === 'ai5') {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const px = node.x + Math.cos(a) * (r * 1.08);
        const py = node.y + Math.sin(a) * (r * 1.08);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (node.owner === 'ai6') {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
        const px = node.x + Math.cos(a) * (r * 1.18);
        const py = node.y + Math.sin(a) * (r * 1.18);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Inner medallion
    ctx.fillStyle = palette.nodeInner;
    ctx.beginPath();
    ctx.arc(node.x, node.y, r * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // Subtle faction crest watermark inside top of medallion
    if (node.owner === 'player') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - r * 0.62);
      ctx.lineTo(node.x + r * 0.22, node.y - r * 0.36);
      ctx.lineTo(node.x - r * 0.22, node.y - r * 0.36);
      ctx.closePath();
      ctx.fill();
    } else if (node.owner !== 'neutral') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.beginPath();
      ctx.moveTo(node.x, node.y - r * 0.62);
      ctx.lineTo(node.x + r * 0.18, node.y - r * 0.44);
      ctx.lineTo(node.x, node.y - r * 0.28);
      ctx.lineTo(node.x - r * 0.18, node.y - r * 0.44);
      ctx.closePath();
      ctx.fill();
    }

    // Capital crown badge (1.3x generation)
    if (node.isCapital) {
      const cw = 6.5 * nodeScale;
      const ch = 6 * nodeScale;
      const cy = node.y - r - 4 * nodeScale;
      ctx.fillStyle = '#FEF08A';
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 1 * nodeScale;
      ctx.beginPath();
      ctx.moveTo(node.x - cw, cy);
      ctx.lineTo(node.x - cw * 0.55, cy - ch);
      ctx.lineTo(node.x, cy - ch * 0.35);
      ctx.lineTo(node.x + cw * 0.55, cy - ch);
      ctx.lineTo(node.x + cw, cy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Bold tabular troop number
    const numFontSize = Math.round((node.radius > 20 ? 13.5 : 12) * nodeScale);
    ctx.font = `700 ${numFontSize}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 2.5 * nodeScale;
    ctx.strokeText(String(node.troops), node.x, node.y + 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(String(node.troops), node.x, node.y + 1);

    // Crisp readable district/sector name below node
    const lblFontSize = Math.round(11 * nodeScale);
    ctx.font = `600 ${lblFontSize}px "Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif`;
    ctx.textBaseline = 'top';
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.lineWidth = 3.5 * nodeScale;
    ctx.strokeText(node.name, node.x, node.y + r + 5 * nodeScale);
    ctx.fillStyle = palette.labelColor;
    ctx.fillText(node.name, node.x, node.y + r + 5 * nodeScale);

    ctx.restore();
  }

  ctx.restore();
}
