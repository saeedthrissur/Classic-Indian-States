import { Flame, Gauge, ShieldAlert } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  BattleSimulation,
  dispatchTroops,
  getBattleStats,
  stepBattleSimulation,
  triggerSurge,
} from '../engine/rtsEngine';
import { DistrictPoly, GamePhase, GameStats, Point2D, TerritoryNode } from '../types/game';
import { pointInRing } from '../utils/topojson';

interface GameCanvasProps {
  simRef: React.MutableRefObject<BattleSimulation | null>;
  phase: GamePhase;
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

const FACTION_COLORS = {
  player: {
    polyFill: 'rgba(217, 119, 6, 0.30)',
    polyHover: 'rgba(245, 158, 11, 0.42)',
    polyBorder: 'rgba(251, 191, 36, 0.72)',
    nodeFill: '#B45309',
    nodeInner: '#F59E0B',
    nodeRing: '#FDE68A',
    squad: '#FBBF24',
  },
  ai: {
    polyFill: 'rgba(185, 28, 28, 0.30)',
    polyHover: 'rgba(220, 38, 38, 0.42)',
    polyBorder: 'rgba(248, 113, 113, 0.70)',
    nodeFill: '#991B1B',
    nodeInner: '#DC2626',
    nodeRing: '#FCA5A5',
    squad: '#F87171',
  },
  neutral: {
    polyFill: 'rgba(51, 65, 85, 0.42)',
    polyHover: 'rgba(71, 85, 105, 0.56)',
    polyBorder: 'rgba(148, 163, 184, 0.48)',
    nodeFill: '#334155',
    nodeInner: '#475569',
    nodeRing: '#94A3B8',
    squad: '#CBD5E1',
  },
};

export function GameCanvas({ simRef, phase, onStatsTick, onOutcome }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState>({
    active: false,
    queuedIds: [],
    pointerMap: { x: 0, y: 0 },
    hoveredTargetId: null,
    startedClickOnly: false,
  });
  const selectedIdsRef = useRef<string[]>([]);
  const hoveredDistrictRef = useRef<DistrictPoly | null>(null);
  const transformRef = useRef({ scale: 1, offsetX: 0, offsetY: 0, width: 1000, height: 700 });

  const [hoveredInfo, setHoveredInfo] = useState<{
    sectorName: string;
    districtName: string;
    ownerLabel: string;
    troops: number;
  } | null>(null);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [surgeUI, setSurgeUI] = useState({ active: 0, cooldown: 0 });
  const [aiClearedBanner, setAiClearedBanner] = useState(false);

  // Sync speed into sim
  useEffect(() => {
    if (simRef.current) {
      simRef.current.speedMultiplier = speed;
    }
  }, [speed, simRef]);

  // Spacebar shortcut for Mobilize Surge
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
          if (sim.speedMultiplier !== speed) {
            setSpeed(sim.speedMultiplier);
          }
        }

        // Resize canvas sharply to container DPR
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
            transformRef
          );
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, simRef, onStatsTick, onOutcome, speed]);

  // Coordinate conversion helper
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

  const findNodeAt = (pt: Point2D, hitExtra = 16): TerritoryNode | null => {
    const sim = simRef.current;
    if (!sim) return null;
    let best: TerritoryNode | null = null;
    let bestD = Infinity;
    for (const node of sim.nodes) {
      const d = Math.hypot(node.x - pt.x, node.y - pt.y);
      if (d <= node.radius + hitExtra && d < bestD) {
        bestD = d;
        best = node;
      }
    }
    if (best) return best;

    // Fallback: clicking anywhere inside a district polygon targets its sector node
    const poly = findDistrictAt(pt);
    if (poly) {
      return sim.nodes.find((n) => n.id === poly.sectorId) || null;
    }
    return null;
  };

  const findDistrictAt = (pt: Point2D): DistrictPoly | null => {
    const sim = simRef.current;
    if (!sim) return null;
    for (const poly of sim.mapData.districtPolys) {
      for (const ring of poly.rings) {
        if (pointInRing(pt, ring)) return poly;
      }
    }
    return null;
  };

  const updateHoverUI = (pt: Point2D) => {
    const sim = simRef.current;
    if (!sim) return;
    const dist = findDistrictAt(pt);
    hoveredDistrictRef.current = dist;

    const node = findNodeAt(pt, 12);
    if (node) {
      const ownerLabel =
        node.owner === 'player' ? 'Your Territory' : node.owner === 'ai' ? 'Rival Force' : 'Neutral';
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
            ? 'Your Territory'
            : secNode?.owner === 'ai'
            ? 'Rival Force'
            : 'Neutral',
        troops: secNode?.troops ?? 0,
      });
    } else {
      setHoveredInfo(null);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== 'PLAYING' || !simRef.current) return;
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if unsupported
      }
    }

    const pt = clientToMap(e.clientX, e.clientY);
    const hitNode = findNodeAt(pt, 18);

    // Accessible click-then-click fallback if player already had nodes selected
    if (selectedIdsRef.current.length > 0 && hitNode && !hitNode.owner.includes('player')) {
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
      // Friendly reinforce via click-then-click
      dispatchTroops(simRef.current, selectedIdsRef.current, hitNode.id, 'player');
      selectedIdsRef.current = [];
    } else {
      selectedIdsRef.current = [];
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = clientToMap(e.clientX, e.clientY);
    updateHoverUI(pt);

    const drag = dragRef.current;
    if (!drag.active || !simRef.current) return;

    drag.pointerMap = pt;
    const hit = findNodeAt(pt, 18);
    drag.hoveredTargetId = hit ? hit.id : null;

    if (hit && hit.id !== drag.queuedIds[0]) {
      drag.startedClickOnly = false;
    }

    // Multi-base drag dispatch: dragging over other friendly bases chains them into the strike
    if (hit && hit.owner === 'player' && !drag.queuedIds.includes(hit.id)) {
      // Only add if they didn't intentionally pause on a final friendly reinforce target?
      // Standard intuitive rule: dragging across friendly nodes chains them; releasing on the last one reinforces it if it's the final target OR wait:
      // What if player wants to reinforce their own frontline node?
      // Let's handle that cleanly: if you release on a node that's already in queuedIds and queuedIds.length > 1, exclude that target from sources and send from all OTHER queued bases to reinforce it!
      drag.queuedIds.push(hit.id);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    const sim = simRef.current;
    if (!drag.active || !sim) return;

    const pt = clientToMap(e.clientX, e.clientY);
    const target = findNodeAt(pt, 20);

    if (target) {
      if (drag.queuedIds.length === 1 && target.id === drag.queuedIds[0]) {
        // Single click toggle for click-to-send accessibility
        if (selectedIdsRef.current.includes(target.id)) {
          selectedIdsRef.current = [];
        } else {
          selectedIdsRef.current = [target.id];
        }
      } else {
        // Dispatch from all queued bases (excluding target itself so multi-base reinforce works too!)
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

  return (
    <div ref={containerRef} className="relative flex-1 w-full h-full overflow-hidden bg-[#0F172A]">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          hoveredDistrictRef.current = null;
          setHoveredInfo(null);
        }}
        className="w-full h-full block touch-none cursor-crosshair"
      />

      {/* Quiet bottom-left District/Sector readout */}
      {hoveredInfo && (
        <div className="pointer-events-none absolute bottom-4 left-4 bg-slate-950/90 border border-slate-700/80 rounded-md px-3 py-2 text-xs text-slate-200 shadow-lg">
          <div className="font-semibold text-slate-100">
            {hoveredInfo.sectorName}
            {hoveredInfo.districtName ? (
              <span className="text-slate-400 font-normal"> · {hoveredInfo.districtName}</span>
            ) : null}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
            {hoveredInfo.ownerLabel} · {hoveredInfo.troops} troops
          </div>
        </div>
      )}

      {/* AI eliminated reminder so final neutral sweep is clear */}
      {aiClearedBanner && (
        <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 bg-slate-950/90 border border-amber-500/40 rounded-md px-3.5 py-1.5 text-xs text-amber-300 font-medium shadow-md flex items-center gap-2">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>Rival garrisons eliminated · Capture remaining neutral districts to unify the state</span>
        </div>
      )}

      {/* Compact bottom-right Tactical Controls (Speed + Mobilize Surge) */}
      <div className="absolute bottom-4 right-4 flex items-center gap-2 z-10">
        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
          className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-semibold rounded-md border transition-colors cursor-pointer ${
            speed === 2
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/60'
              : 'bg-slate-950/90 text-slate-300 border-slate-700 hover:bg-slate-900'
          }`}
          title="Toggle Game Speed (1x / 2x)"
        >
          <Gauge className="w-3.5 h-3.5" />
          <span>{speed}x</span>
        </button>

        <button
          type="button"
          onClick={() => simRef.current && triggerSurge(simRef.current)}
          disabled={phase !== 'PLAYING' || surgeUI.cooldown > 0 || surgeUI.active > 0}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
            surgeUI.active > 0
              ? 'bg-amber-500 text-slate-950 border-amber-400'
              : surgeUI.cooldown > 0
              ? 'bg-slate-950/90 text-slate-500 border-slate-800 cursor-not-allowed'
              : 'bg-slate-950/90 text-amber-400 border-amber-500/50 hover:bg-amber-500/15'
          }`}
          title="Boost troop march speed +50% and generation +40% for 5 seconds (Space)"
        >
          <Flame className="w-3.5 h-3.5" />
          {surgeUI.active > 0 ? (
            <span className="font-mono tabular-nums">Surge {surgeUI.active.toFixed(1)}s</span>
          ) : surgeUI.cooldown > 0 ? (
            <span className="font-mono tabular-nums">Surge {Math.ceil(surgeUI.cooldown)}s</span>
          ) : (
            <span>Mobilize Surge</span>
          )}
        </button>
      </div>
    </div>
  );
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
  transformRef: React.MutableRefObject<{
    scale: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
  }>
) {
  ctx.save();
  ctx.scale(dpr, dpr);

  // 1. Cartographic war-table backdrop
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, cssW, cssH);

  // Compute uniform fit transform from 1000x700 map space into canvas
  const mapW = sim.mapData.viewBox.width;
  const mapH = sim.mapData.viewBox.height;
  const padX = Math.max(12, cssW * 0.02);
  const padY = Math.max(12, cssH * 0.02);
  const scale = Math.min((cssW - padX * 2) / mapW, (cssH - padY * 2) / mapH);
  const offsetX = (cssW - mapW * scale) / 2;
  const offsetY = (cssH - mapH * scale) / 2;

  transformRef.current = { scale, offsetX, offsetY, width: mapW, height: mapH };

  // Subtle background coordinate graticule
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.7)';
  ctx.lineWidth = 1;
  const gridStep = 64;
  for (let gx = (offsetX % gridStep); gx < cssW; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, cssH);
    ctx.stroke();
  }
  for (let gy = (offsetY % gridStep); gy < cssH; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(cssW, gy);
    ctx.stroke();
  }

  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  const nodeById = new Map(sim.nodes.map((n) => [n.id, n]));

  // 2. Render District Polygons with Faction Shading
  for (const poly of sim.mapData.districtPolys) {
    const ownerNode = nodeById.get(poly.sectorId);
    const owner = ownerNode ? ownerNode.owner : 'neutral';
    const palette = FACTION_COLORS[owner];
    const isHovered = hoveredDist?.id === poly.id;

    ctx.beginPath();
    for (const ring of poly.rings) {
      if (ring.length === 0) continue;
      ctx.moveTo(ring[0].x, ring[0].y);
      for (let i = 1; i < ring.length; i++) {
        ctx.lineTo(ring[i].x, ring[i].y);
      }
      ctx.closePath();
    }

    ctx.fillStyle = isHovered ? palette.polyHover : palette.polyFill;
    ctx.fill();
    ctx.strokeStyle = palette.polyBorder;
    ctx.lineWidth = 1.15 / scale;
    ctx.stroke();
  }

  // 3. Strategic corridor lines between neighboring territory nodes
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 1.3;
  ctx.setLineDash([4, 5]);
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
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.moveTo(pNode.x, pNode.y);
      ctx.lineTo(nNode.x, nNode.y);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(hx, hy, 5.5, 0, Math.PI * 2);
      ctx.fill();

      const midX = (pNode.x + nNode.x) / 2;
      const midY = (pNode.y + nNode.y) / 2 - 16;
      ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('Drag to send 50% troops', midX, midY);
      ctx.restore();
    }
  }

  // 5. Visual Pulses (Captures / Reinforcements / Surge)
  for (const p of sim.pulses) {
    const t = p.age / p.duration;
    const alpha = Math.max(0, 1 - t);
    const r = 10 + p.maxRadius * t;
    ctx.save();
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = alpha * 0.75;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.stroke();

    if (p.label) {
      ctx.globalAlpha = alpha;
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = p.color;
      ctx.fillText(p.label, p.x, p.y - 24 - t * 18);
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
        : 'rgba(251, 191, 36, 0.8)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -timeSec * 45;
      ctx.beginPath();
      ctx.moveTo(sNode.x, sNode.y);
      ctx.lineTo(dest.x, dest.y);
      ctx.stroke();
      ctx.restore();
    }

    if (targetNode && sources.length > 0) {
      // Highlight target ring
      ctx.save();
      ctx.strokeStyle = targetNode.owner === 'player' ? '#34D399' : '#FBBF24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(targetNode.x, targetNode.y, targetNode.radius + 7, 0, Math.PI * 2);
      ctx.stroke();

      // Exact queued dispatch preview label
      const actionLabel =
        targetNode.owner === 'player' ? `+${totalPreview} Reinforce` : `Strike ${totalPreview}`;
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0F172A';
      const w = ctx.measureText(actionLabel).width + 14;
      ctx.fillRect(targetNode.x - w / 2, targetNode.y - targetNode.radius - 30, w, 20);
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 1;
      ctx.strokeRect(targetNode.x - w / 2, targetNode.y - targetNode.radius - 30, w, 20);
      ctx.fillStyle = '#FDE68A';
      ctx.fillText(actionLabel, targetNode.x, targetNode.y - targetNode.radius - 16);
      ctx.restore();
    }
  }

  // 7. Marching Troop Squads
  for (const sq of sim.squads) {
    const x = sq.startX + (sq.targetX - sq.startX) * sq.progress;
    const y = sq.startY + (sq.targetY - sq.startY) * sq.progress;
    const angle = Math.atan2(sq.targetY - sq.startY, sq.targetX - sq.startX);
    const color = FACTION_COLORS[sq.owner].squad;

    ctx.save();
    // Motion trail
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - Math.cos(angle) * 18, y - Math.sin(angle) * 18);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Squad chevron marker
    ctx.globalAlpha = 1;
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-7, -7);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-7, 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Troop count badge above squad
    ctx.save();
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0F172A';
    ctx.fillText(String(sq.troops), x + 1, y - 10);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(String(sq.troops), x, y - 11);
    ctx.restore();
  }

  // 8. Territory Garrison Nodes
  for (const node of sim.nodes) {
    const palette = FACTION_COLORS[node.owner];
    const isQueued = activeQueue.includes(node.id);
    const r = node.radius;

    ctx.save();

    // Queued / selected outer glow ring
    if (isQueued) {
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(node.x, node.y, r + 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Native Cap Ring (0..65)
    const capFrac = Math.min(1, node.troops / node.cap);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(node.x, node.y, r + 2, 0, Math.PI * 2);
    ctx.stroke();

    if (node.owner !== 'neutral') {
      ctx.strokeStyle = node.troops > node.cap ? '#34D399' : palette.nodeRing;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(node.x, node.y, r + 2, -Math.PI / 2, -Math.PI / 2 + capFrac * Math.PI * 2);
      ctx.stroke();
    }

    // Distinct shape per faction (Non-Hue-Only signaling)
    ctx.fillStyle = palette.nodeFill;
    ctx.strokeStyle = palette.nodeRing;
    ctx.lineWidth = 1.6;

    if (node.owner === 'ai') {
      // Bastion Octagon for AI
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
    } else {
      // Crisp Shield Circle for Player & Neutral
      ctx.beginPath();
      ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Inner fill
    ctx.fillStyle = palette.nodeInner;
    ctx.beginPath();
    ctx.arc(node.x, node.y, r * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // Capital crown dot if key hub (1.3x generation)
    if (node.isCapital) {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.moveTo(node.x - 5, node.y - r - 3);
      ctx.lineTo(node.x - 3, node.y - r - 8);
      ctx.lineTo(node.x, node.y - r - 4);
      ctx.lineTo(node.x + 3, node.y - r - 8);
      ctx.lineTo(node.x + 5, node.y - r - 3);
      ctx.closePath();
      ctx.fill();
    }

    // Tabular troop number centered inside node
    ctx.font = `700 ${r > 20 ? 13 : 11}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(String(node.troops), node.x, node.y + 0.5);

    // Territory / District name label below node
    ctx.font = '600 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillText(node.name, node.x + 1, node.y + r + 5);
    ctx.fillStyle = node.owner === 'player' ? '#FEF3C7' : node.owner === 'ai' ? '#FECACA' : '#CBD5E1';
    ctx.fillText(node.name, node.x, node.y + r + 4);

    ctx.restore();
  }

  ctx.restore();
}
