import { assignRivalColors, FACTION_PALETTES } from '../data/factions';
import {
  AiFactionId,
  DifficultyMode,
  Faction,
  FactionColorId,
  GameStats,
  MarchingSquad,
  StateLevelConfig,
  StateMapData,
  TerritoryNode,
  VisualPulse,
} from '../types/game';
import { soundFX } from './sound';

export interface ModeTuning {
  aiProdMult: number;
  aiThinkMult: number;
  aiTroopMult: number;
  playerBonusTroops: number;
  aiMultiMult: number;
  aggroBonus: number;
}

export const MODE_TUNING: Record<DifficultyMode, ModeTuning> = {
  beginner: {
    aiProdMult: 0.72,
    aiThinkMult: 1.48,
    aiTroopMult: 0.72,
    playerBonusTroops: 4,
    aiMultiMult: 0.35,
    aggroBonus: -8,
  },
  easy: {
    aiProdMult: 0.88,
    aiThinkMult: 1.18,
    aiTroopMult: 0.88,
    playerBonusTroops: 2,
    aiMultiMult: 0.7,
    aggroBonus: -2,
  },
  medium: {
    aiProdMult: 1.0,
    aiThinkMult: 1.0,
    aiTroopMult: 1.0,
    playerBonusTroops: 0,
    aiMultiMult: 1.0,
    aggroBonus: 4,
  },
  hard: {
    aiProdMult: 1.2,
    aiThinkMult: 0.78,
    aiTroopMult: 1.18,
    playerBonusTroops: 0,
    aiMultiMult: 1.25,
    aggroBonus: 12,
  },
};

export interface AdaptiveMemory {
  recentDispatchTimes: number[];
  multiWaveEma: number;
  recentlySpentNodes: Record<string, number>;
}

export interface BattleSimulation {
  level: StateLevelConfig;
  mapData: StateMapData;
  playerColor: FactionColorId;
  aiColors: Record<AiFactionId, FactionColorId>;
  difficultyMode: DifficultyMode;
  rivalCount: 1 | 2 | 3 | 4 | 5 | 6;
  activeAiFactions: AiFactionId[];
  nodes: TerritoryNode[];
  squads: MarchingSquad[];
  pulses: VisualPulse[];
  elapsedSec: number;
  troopsSent: number;
  captures: number;
  aiTimers: Record<AiFactionId, number>;
  adaptive: AdaptiveMemory;
  surgeRemainingSec: number;
  surgeCooldownSec: number;
  speedMultiplier: 1 | 2;
  outcome: 'PLAYING' | 'WON' | 'LOST';
  awaitingStartPick: boolean;
  aiEliminatedNotified: boolean;
  nextId: number;
}

const ALL_AI_IDS: AiFactionId[] = ['ai1', 'ai2', 'ai3', 'ai4', 'ai5', 'ai6'];

export function createBattleSimulation(
  mapData: StateMapData,
  level: StateLevelConfig,
  playerColor: FactionColorId = 'amber',
  difficultyMode: DifficultyMode = 'easy',
  rivalCount: 1 | 2 | 3 | 4 | 5 | 6 = 1
): BattleSimulation {
  const maxPossibleRivals = Math.max(1, Math.min(6, mapData.nodes.length - 1));
  const clampedRivals = Math.min(rivalCount, maxPossibleRivals) as 1 | 2 | 3 | 4 | 5 | 6;
  const activeAiFactions = ALL_AI_IDS.slice(0, clampedRivals);
  const aiColors = assignRivalColors(playerColor);
  const tuning = MODE_TUNING[difficultyMode];

  const [minNeu, maxNeu] = level.neutralTroopsRange;

  // All districts begin open until the player taps their chosen starting district
  const nodes: TerritoryNode[] = mapData.nodes.map((raw, idx) => {
    const troops =
      minNeu +
      Math.round((Math.sin(idx * 12.9898 + level.level * 7.13) * 0.5 + 0.5) * (maxNeu - minNeu));

    return {
      ...raw,
      owner: 'neutral',
      troops,
      troopFrac: 0,
      cap: 65,
      prodRate: 1.0,
      isCapital: false,
    };
  });

  const baseThink = level.aiThinkIntervalSec * tuning.aiThinkMult;
  const aiTimers: Record<AiFactionId, number> = {
    ai1: baseThink * 0.65,
    ai2: baseThink * 0.9,
    ai3: baseThink * 1.15,
    ai4: baseThink * 0.75,
    ai5: baseThink * 1.0,
    ai6: baseThink * 1.3,
  };

  return {
    level,
    mapData,
    playerColor,
    aiColors,
    difficultyMode,
    rivalCount: clampedRivals,
    activeAiFactions,
    nodes,
    squads: [],
    pulses: [],
    elapsedSec: 0,
    troopsSent: 0,
    captures: 0,
    aiTimers,
    adaptive: {
      recentDispatchTimes: [],
      multiWaveEma: 0,
      recentlySpentNodes: {},
    },
    surgeRemainingSec: 0,
    surgeCooldownSec: 0,
    speedMultiplier: 1,
    outcome: 'PLAYING',
    awaitingStartPick: true,
    aiEliminatedNotified: false,
    nextId: 1,
  };
}

export function claimStartingDistrict(sim: BattleSimulation, playerNodeId: string): boolean {
  if (!sim.awaitingStartPick || sim.outcome !== 'PLAYING') return false;
  const pIdx = sim.nodes.findIndex((n) => n.id === playerNodeId);
  if (pIdx === -1) return false;

  const tuning = MODE_TUNING[sim.difficultyMode];
  const playerStart = sim.level.playerStartTroops + tuning.playerBonusTroops;
  const aiStart = Math.max(5, Math.round(sim.level.aiStartTroops * tuning.aiTroopMult));

  // Player starts with 1 hub right where they tapped
  const playerNode = sim.nodes[pIdx];
  playerNode.owner = 'player';
  playerNode.troops = playerStart;
  playerNode.troopFrac = 0;
  playerNode.isCapital = true;
  playerNode.prodRate = 1.3;

  // Each active rival starts with 1 hub spaced as far as possible from the player and each other
  const taken = new Set<number>([pIdx]);
  const usedCoords = [{ x: playerNode.x, y: playerNode.y }];

  for (const fId of sim.activeAiFactions) {
    let pick = -1;
    let bestMinD = -1;
    for (let i = 0; i < sim.nodes.length; i++) {
      if (taken.has(i)) continue;
      const cand = sim.nodes[i];
      const minD = Math.min(...usedCoords.map((u) => Math.hypot(cand.x - u.x, cand.y - u.y)));
      if (minD > bestMinD) {
        bestMinD = minD;
        pick = i;
      }
    }
    if (pick !== -1) {
      taken.add(pick);
      const aiNode = sim.nodes[pick];
      aiNode.owner = fId;
      aiNode.troops = aiStart;
      aiNode.troopFrac = 0;
      aiNode.isCapital = true;
      aiNode.prodRate = 1.3;
      usedCoords.push({ x: aiNode.x, y: aiNode.y });
    }
  }

  sim.awaitingStartPick = false;

  // Ensure rivals react reasonably early after the player picks a starting district
  sim.activeAiFactions.forEach((fId, idx) => {
    sim.aiTimers[fId] = Math.min(sim.aiTimers[fId], 2.0 + idx * 0.45);
  });

  soundFX.playDispatch(1);

  const pHex = FACTION_PALETTES[sim.playerColor].squad;
  sim.pulses.push({
    id: `p-${sim.nextId++}`,
    x: playerNode.x,
    y: playerNode.y,
    color: pHex,
    age: 0,
    duration: 1.6,
    maxRadius: playerNode.radius + 36,
    label: 'YOU_START',
  });

  return true;
}

export function triggerSurge(sim: BattleSimulation): boolean {
  if (sim.outcome !== 'PLAYING' || sim.surgeCooldownSec > 0 || sim.surgeRemainingSec > 0) {
    return false;
  }
  sim.surgeRemainingSec = 5.0;
  sim.surgeCooldownSec = 18.0;
  soundFX.playBoost();

  const pHex = FACTION_PALETTES[sim.playerColor].squad;
  for (const node of sim.nodes) {
    if (node.owner === 'player') {
      sim.pulses.push({
        id: `p-${sim.nextId++}`,
        x: node.x,
        y: node.y,
        color: pHex,
        age: 0,
        duration: 0.55,
        maxRadius: node.radius + 22,
      });
    }
  }
  return true;
}

export function dispatchTroops(
  sim: BattleSimulation,
  fromIds: string[],
  toId: string,
  issuer: Exclude<Faction, 'neutral'>
): number {
  if (sim.outcome !== 'PLAYING') return 0;
  const target = sim.nodes.find((n) => n.id === toId);
  if (!target) return 0;

  let totalLaunched = 0;
  const speedBase = issuer === 'player' && sim.surgeRemainingSec > 0 ? 205 : 138;

  for (const fromId of fromIds) {
    if (fromId === toId) continue;
    const src = sim.nodes.find((n) => n.id === fromId);
    if (!src || src.owner !== issuer) continue;

    const sendCount = Math.floor(src.troops * 0.5);
    if (sendCount < 1) continue;

    src.troops -= sendCount;
    const dist = Math.max(20, Math.hypot(target.x - src.x, target.y - src.y));

    sim.squads.push({
      id: `sq-${sim.nextId++}`,
      fromId: src.id,
      toId: target.id,
      owner: issuer,
      troops: sendCount,
      startX: src.x,
      startY: src.y,
      targetX: target.x,
      targetY: target.y,
      progress: 0,
      speedPxPerSec: speedBase,
      totalDist: dist,
    });

    totalLaunched += sendCount;
  }

  if (totalLaunched > 0 && issuer === 'player') {
    sim.troopsSent += totalLaunched;
    // Record player behavior telemetry so AI can adapt to fast tempo, multi-hub sweeps & newly spent hubs
    const cutoff = sim.elapsedSec - 14;
    sim.adaptive.recentDispatchTimes = sim.adaptive.recentDispatchTimes.filter((ts) => ts >= cutoff);
    sim.adaptive.recentDispatchTimes.push(sim.elapsedSec);

    const isMulti = fromIds.filter((id) => id !== toId).length >= 2 ? 1 : 0;
    sim.adaptive.multiWaveEma = sim.adaptive.multiWaveEma * 0.72 + isMulti * 0.28;

    for (const fromId of fromIds) {
      if (fromId !== toId) {
        sim.adaptive.recentlySpentNodes[fromId] = sim.elapsedSec;
      }
    }

    soundFX.playDispatch(fromIds.length);
  }
  return totalLaunched;
}

const ADAPT_WEIGHT: Record<DifficultyMode, number> = {
  beginner: 0.15,
  easy: 0.38,
  medium: 0.75,
  hard: 1.0,
};

function getAdaptiveSignal(sim: BattleSimulation) {
  const cutoff = sim.elapsedSec - 14;
  const recentCount = sim.adaptive.recentDispatchTimes.filter((ts) => ts >= cutoff).length;
  const tempoSignal = Math.min(1, recentCount / 7);
  const skillSignal = Math.min(1, tempoSignal * 0.55 + sim.adaptive.multiWaveEma * 0.55);
  const adaptFactor = ADAPT_WEIGHT[sim.difficultyMode] * (0.35 + 0.65 * skillSignal);
  return { tempoSignal, skillSignal, adaptFactor };
}

function stepAIForFaction(sim: BattleSimulation, aiId: AiFactionId) {
  const aiNodes = sim.nodes.filter((n) => n.owner === aiId);
  if (aiNodes.length === 0) return;

  const tuning = MODE_TUNING[sim.difficultyMode];
  const { adaptFactor } = getAdaptiveSignal(sim);
  const multiChance = Math.min(
    0.96,
    sim.level.aiMultiStrikeChance * tuning.aiMultiMult +
      adaptFactor * sim.adaptive.multiWaveEma * 0.42
  );
  const byId = new Map(sim.nodes.map((n) => [n.id, n]));
  const playerCount = sim.nodes.filter((n) => n.owner === 'player').length;
  const playerLeading = playerCount / Math.max(1, sim.nodes.length) >= 0.4;

  // A hub is ready if it meets aiMinReserve, OR if it has >= 8 units and can already claim an open neighbor
  const readySources = aiNodes
    .filter((n) => {
      if (n.troops >= sim.level.aiMinReserve) return true;
      if (n.troops < 8) return false;
      const send = Math.floor(n.troops * 0.5);
      return n.neighbors.some((nbId) => {
        const nb = byId.get(nbId);
        return nb && nb.owner === 'neutral' && send > nb.troops;
      });
    })
    .sort((a, b) => b.troops - a.troops);
  if (readySources.length === 0) return;

  const incomingHostile = new Map<string, number>();
  for (const sq of sim.squads) {
    if (sq.owner !== aiId) {
      incomingHostile.set(sq.toId, (incomingHostile.get(sq.toId) || 0) + sq.troops);
    }
  }

  const primary = readySources[0];
  const neighborSet = new Set(primary.neighbors);
  const isPrimaryNearCap = primary.troops >= primary.cap - 5;

  interface TargetScore {
    node: TerritoryNode;
    score: number;
  }

  const candidates: TargetScore[] = [];
  for (const target of sim.nodes) {
    if (target.id === primary.id) continue;
    const dist = Math.hypot(target.x - primary.x, target.y - primary.y);
    const isNeighbor = neighborSet.has(target.id);

    if (target.owner === aiId) {
      const threat = incomingHostile.get(target.id) || 0;
      const borderEnemy = target.neighbors.some((nbId) => {
        const nb = byId.get(nbId);
        return nb && nb.owner !== aiId && nb.owner !== 'neutral';
      });
      const borderOpen = target.neighbors.some((nbId) => {
        const nb = byId.get(nbId);
        return nb && nb.owner !== aiId;
      });

      if (
        (threat > target.troops * 0.6 && target.troops < 85) ||
        (borderEnemy && target.troops < 18 && primary.troops > 28) ||
        (isPrimaryNearCap && borderOpen && target.troops < 80)
      ) {
        const threatBoost = threat > 0 ? Math.round(adaptFactor * 16) : 0;
        const urgency = (threat > 0 ? 45 + threat + threatBoost : borderEnemy ? 20 : 12);
        candidates.push({
          node: target,
          score: urgency - dist * 0.08 + (isNeighbor ? 12 : 0),
        });
      }
      continue;
    }

    const effectiveAttack = Math.floor(primary.troops * 0.5);
    const allowCoordinated = readySources.length >= 2 && (isPrimaryNearCap || Math.random() < multiChance);
    let combinedAttack = effectiveAttack;
    if (allowCoordinated) {
      for (let i = 1; i < readySources.length && i < 4; i++) {
        if (Math.hypot(readySources[i].x - target.x, readySources[i].y - target.y) < 460) {
          combinedAttack += Math.floor(readySources[i].troops * 0.5);
        }
      }
    }

    if (combinedAttack <= target.troops + 1) continue;

    let score = 0;
    if (target.owner === 'neutral') {
      score =
        44 -
        target.troops * 1.35 -
        dist * 0.09 +
        (isNeighbor ? 18 : 0) +
        (target.isCapital ? 15 : 0);
    } else {
      const baseAggro =
        (sim.level.difficulty === 'Very Hard'
          ? 34
          : sim.level.difficulty === 'Hard'
          ? 26
          : 18) + tuning.aggroBonus;
      const playerBias =
        target.owner === 'player' ? 4 + (playerLeading ? Math.round(adaptFactor * 12) : 0) : 0;
      const spentAge =
        target.owner === 'player' && sim.adaptive.recentlySpentNodes[target.id] !== undefined
          ? sim.elapsedSec - sim.adaptive.recentlySpentNodes[target.id]
          : 99;
      const counterPunchBonus = spentAge < 4.5 ? Math.round(adaptFactor * 18) : 0;
      score =
        baseAggro +
        playerBias +
        counterPunchBonus +
        (combinedAttack - target.troops) * 1.1 -
        dist * 0.075 +
        (isNeighbor ? 16 : 0) +
        (target.isCapital ? 18 : 0);
    }

    candidates.push({ node: target, score });
  }

  // Anti-stalemate safeguard: if primary is maxed near cap and all standard checks returned empty,
  // either feed an allied border hub or probe the weakest hostile/open target so matches never freeze.
  if (candidates.length === 0 && primary.troops >= primary.cap - 3) {
    const nonOwned = sim.nodes
      .filter((n) => n.owner !== aiId)
      .sort((a, b) => {
        const aCost = a.troops + Math.hypot(a.x - primary.x, a.y - primary.y) * 0.05;
        const bCost = b.troops + Math.hypot(b.x - primary.x, b.y - primary.y) * 0.05;
        return aCost - bCost;
      });
    if (nonOwned.length > 0) {
      candidates.push({ node: nonOwned[0], score: 1 });
    }
  }

  if (candidates.length === 0) return;
  candidates.sort((a, b) => b.score - a.score);
  const chosen = candidates[0].node;

  const launchIds: string[] = [primary.id];
  if (
    chosen.owner !== aiId &&
    readySources.length >= 2 &&
    (isPrimaryNearCap || Math.random() < multiChance)
  ) {
    const needed = chosen.troops + 6;
    let accum = Math.floor(primary.troops * 0.5);
    for (let i = 1; i < readySources.length && launchIds.length < 4; i++) {
      const aux = readySources[i];
      if (aux.id === chosen.id) continue;
      const d = Math.hypot(aux.x - chosen.x, aux.y - chosen.y);
      if (d < 460 && (accum < needed || chosen.owner !== 'neutral')) {
        launchIds.push(aux.id);
        accum += Math.floor(aux.troops * 0.5);
      }
    }
  }

  dispatchTroops(sim, launchIds, chosen.id, aiId);
}

export function stepBattleSimulation(sim: BattleSimulation, rawDtSec: number) {
  if (sim.outcome !== 'PLAYING' || sim.awaitingStartPick) return sim.outcome;

  const dt = Math.min(0.05, rawDtSec) * sim.speedMultiplier;
  sim.elapsedSec += dt;
  const tuning = MODE_TUNING[sim.difficultyMode];

  if (sim.surgeRemainingSec > 0) {
    sim.surgeRemainingSec = Math.max(0, sim.surgeRemainingSec - dt);
  }
  if (sim.surgeCooldownSec > 0) {
    sim.surgeCooldownSec = Math.max(0, sim.surgeCooldownSec - dt);
  }

  // 1. Passive troop generation up to native cap 65
  for (const node of sim.nodes) {
    if (node.owner === 'neutral') continue;
    if (node.troops >= node.cap) {
      node.troopFrac = 0;
      continue;
    }

    let rate = node.prodRate;
    if (node.owner !== 'player') {
      rate *= sim.level.aiProdMult * tuning.aiProdMult;
    } else if (sim.surgeRemainingSec > 0) {
      rate *= 1.4;
    }

    node.troopFrac += rate * dt;
    if (node.troopFrac >= 1) {
      const whole = Math.floor(node.troopFrac);
      node.troopFrac -= whole;
      node.troops = Math.min(node.cap, node.troops + whole);
    }
  }

  // 2. Advance marching squads & resolve 1-to-1 combat
  const survivingSquads: MarchingSquad[] = [];
  for (const sq of sim.squads) {
    const stepSpeed =
      sq.owner === 'player' && sim.surgeRemainingSec > 0
        ? Math.max(sq.speedPxPerSec, 205)
        : sq.speedPxPerSec;
    sq.progress += (stepSpeed * dt) / sq.totalDist;

    if (sq.progress >= 1) {
      const target = sim.nodes.find((n) => n.id === sq.toId);
      if (target) {
        const ownerColorHex =
          sq.owner === 'player'
            ? FACTION_PALETTES[sim.playerColor].squad
            : FACTION_PALETTES[sim.aiColors[sq.owner]].squad;

        if (target.owner === sq.owner) {
          target.troops += sq.troops;
          sim.pulses.push({
            id: `p-${sim.nextId++}`,
            x: target.x,
            y: target.y,
            color: ownerColorHex,
            age: 0,
            duration: 0.35,
            maxRadius: target.radius + 10,
            label: `+${sq.troops}`,
          });
        } else {
          const remaining = target.troops - sq.troops;
          if (remaining < 0) {
            const wasPlayer = target.owner === 'player';
            target.owner = sq.owner;
            target.troops = Math.max(1, -remaining);
            target.troopFrac = 0;
            if (sq.owner === 'player') {
              sim.captures += 1;
              soundFX.playCapture(true);
            } else if (wasPlayer) {
              soundFX.playCapture(false);
            }
            sim.pulses.push({
              id: `p-${sim.nextId++}`,
              x: target.x,
              y: target.y,
              color: ownerColorHex,
              age: 0,
              duration: 0.65,
              maxRadius: target.radius + 28,
              label: sq.owner === 'player' ? 'Captured' : wasPlayer ? 'Lost' : undefined,
            });
          } else {
            target.troops = remaining;
            sim.pulses.push({
              id: `p-${sim.nextId++}`,
              x: target.x,
              y: target.y,
              color: '#CBD5E1',
              age: 0,
              duration: 0.32,
              maxRadius: target.radius + 8,
              label: `-${sq.troops}`,
            });
          }
        }
      }
    } else {
      survivingSquads.push(sq);
    }
  }
  sim.squads = survivingSquads;

  // 3. Age visual pulses
  sim.pulses = sim.pulses
    .map((p) => ({ ...p, age: p.age + dt }))
    .filter((p) => p.age < p.duration);

  // 4. Independent AI decision loops for each active rival faction (adapts cadence to player tempo)
  const { tempoSignal, adaptFactor } = getAdaptiveSignal(sim);
  const cadenceAdapt = 1 - 0.22 * adaptFactor * tempoSignal;
  for (const aiId of sim.activeAiFactions) {
    sim.aiTimers[aiId] -= dt;
    if (sim.aiTimers[aiId] <= 0) {
      sim.aiTimers[aiId] =
        sim.level.aiThinkIntervalSec *
        tuning.aiThinkMult *
        cadenceAdapt *
        (0.85 + Math.random() * 0.3);
      stepAIForFaction(sim, aiId);
    }
  }

  // 5. Win / Loss evaluation
  const playerNodes = sim.nodes.filter((n) => n.owner === 'player').length;
  const aiNodes = sim.nodes.filter((n) => n.owner !== 'player' && n.owner !== 'neutral').length;
  const playerSquads = sim.squads.filter((s) => s.owner === 'player').length;
  const aiSquads = sim.squads.filter((s) => s.owner !== 'player').length;

  if (aiNodes === 0 && aiSquads === 0) {
    sim.aiEliminatedNotified = true;
  }

  if (playerNodes === sim.nodes.length) {
    sim.outcome = 'WON';
    soundFX.playVictory();
  } else if (playerNodes === 0 && playerSquads === 0) {
    sim.outcome = 'LOST';
    soundFX.playDefeat();
  }

  return sim.outcome;
}

export function getBattleStats(sim: BattleSimulation): GameStats {
  const total = Math.max(1, sim.nodes.length);
  const pCount = sim.nodes.filter((n) => n.owner === 'player').length;

  const aiBreakdown = sim.activeAiFactions.map((aiId) => {
    const cnt = sim.nodes.filter((n) => n.owner === aiId).length;
    return {
      owner: aiId,
      colorId: sim.aiColors[aiId],
      pct: Math.round((cnt / total) * 100),
    };
  });

  const playerPct = Math.round((pCount / total) * 100);
  const aiPct = aiBreakdown.reduce((sum, r) => sum + r.pct, 0);
  const neutralPct = Math.max(0, 100 - playerPct - aiPct);

  return {
    elapsedSec: sim.elapsedSec,
    troopsSent: sim.troopsSent,
    captures: sim.captures,
    playerPct,
    aiPct,
    aiBreakdown,
    neutralPct,
  };
}
