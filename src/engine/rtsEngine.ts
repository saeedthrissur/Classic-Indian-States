import {
  Faction,
  GameStats,
  MarchingSquad,
  StateLevelConfig,
  StateMapData,
  TerritoryNode,
  VisualPulse,
} from '../types/game';
import { soundFX } from './sound';

export interface BattleSimulation {
  level: StateLevelConfig;
  mapData: StateMapData;
  nodes: TerritoryNode[];
  squads: MarchingSquad[];
  pulses: VisualPulse[];
  elapsedSec: number;
  troopsSent: number;
  captures: number;
  aiTimer: number;
  surgeRemainingSec: number;
  surgeCooldownSec: number;
  speedMultiplier: 1 | 2;
  outcome: 'PLAYING' | 'WON' | 'LOST';
  aiEliminatedNotified: boolean;
  nextId: number;
}

function pickStartingIndices(
  rawNodes: StateMapData['nodes'],
  playerCount: number,
  aiCount: number
): { playerIdx: number[]; aiIdx: number[] } {
  const n = rawNodes.length;
  if (n <= 1) return { playerIdx: [0], aiIdx: [] };

  // Find the pair of nodes farthest apart in map space for primary Player & AI capitals
  let bestP = 0;
  let bestA = n - 1;
  let maxDist = -1;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const d = Math.hypot(rawNodes[i].x - rawNodes[j].x, rawNodes[i].y - rawNodes[j].y);
      if (d > maxDist) {
        maxDist = d;
        bestP = i;
        bestA = j;
      }
    }
  }

  // Put player consistently toward the western/southern side when symmetric for visual comfort
  if (rawNodes[bestP].x > rawNodes[bestA].x + 80) {
    const tmp = bestP;
    bestP = bestA;
    bestA = tmp;
  }

  const playerIdx = [bestP];
  const aiIdx = [bestA];
  const taken = new Set<number>([bestP, bestA]);

  // Additional player starting bases near primary player base (not too close to AI)
  while (playerIdx.length < playerCount && taken.size < n) {
    let pick = -1;
    let bestScore = -Infinity;
    for (let i = 0; i < n; i++) {
      if (taken.has(i)) continue;
      const distToP = Math.hypot(rawNodes[i].x - rawNodes[bestP].x, rawNodes[i].y - rawNodes[bestP].y);
      const distToA = Math.hypot(rawNodes[i].x - rawNodes[bestA].x, rawNodes[i].y - rawNodes[bestA].y);
      const score = distToA - distToP * 0.7;
      if (score > bestScore) {
        bestScore = score;
        pick = i;
      }
    }
    if (pick === -1) break;
    playerIdx.push(pick);
    taken.add(pick);
  }

  // Additional AI starting bases spread on AI side
  while (aiIdx.length < aiCount && taken.size < n) {
    let pick = -1;
    let bestScore = -Infinity;
    for (let i = 0; i < n; i++) {
      if (taken.has(i)) continue;
      const distToP = Math.hypot(rawNodes[i].x - rawNodes[bestP].x, rawNodes[i].y - rawNodes[bestP].y);
      const minDistToExistingAI = Math.min(
        ...aiIdx.map((idx) => Math.hypot(rawNodes[i].x - rawNodes[idx].x, rawNodes[i].y - rawNodes[idx].y))
      );
      const score = distToP + minDistToExistingAI * 0.45;
      if (score > bestScore) {
        bestScore = score;
        pick = i;
      }
    }
    if (pick === -1) break;
    aiIdx.push(pick);
    taken.add(pick);
  }

  return { playerIdx, aiIdx };
}

export function createBattleSimulation(
  mapData: StateMapData,
  level: StateLevelConfig
): BattleSimulation {
  const { playerIdx, aiIdx } = pickStartingIndices(
    mapData.nodes,
    level.playerStartNodes,
    level.aiStartNodes
  );
  const pSet = new Set(playerIdx);
  const aSet = new Set(aiIdx);

  const [minNeu, maxNeu] = level.neutralTroopsRange;

  const nodes: TerritoryNode[] = mapData.nodes.map((raw, idx) => {
    let owner: Faction = 'neutral';
    let troops =
      minNeu + Math.round(((Math.sin(idx * 12.9898 + level.level * 7.13) * 0.5 + 0.5) * (maxNeu - minNeu)));
    let isCapital = false;

    if (pSet.has(idx)) {
      owner = 'player';
      troops = level.playerStartTroops;
      isCapital = idx === playerIdx[0];
    } else if (aSet.has(idx)) {
      owner = 'ai';
      troops = level.aiStartTroops;
      isCapital = idx === aiIdx[0];
    }

    return {
      ...raw,
      owner,
      troops,
      troopFrac: 0,
      cap: 65,
      prodRate: isCapital ? 1.3 : 1.0,
      isCapital,
    };
  });

  return {
    level,
    mapData,
    nodes,
    squads: [],
    pulses: [],
    elapsedSec: 0,
    troopsSent: 0,
    captures: 0,
    aiTimer: level.aiThinkIntervalSec * 0.6,
    surgeRemainingSec: 0,
    surgeCooldownSec: 0,
    speedMultiplier: 1,
    outcome: 'PLAYING',
    aiEliminatedNotified: false,
    nextId: 1,
  };
}

export function triggerSurge(sim: BattleSimulation): boolean {
  if (sim.outcome !== 'PLAYING' || sim.surgeCooldownSec > 0 || sim.surgeRemainingSec > 0) {
    return false;
  }
  sim.surgeRemainingSec = 5.0;
  sim.surgeCooldownSec = 18.0;
  soundFX.playBoost();

  for (const node of sim.nodes) {
    if (node.owner === 'player') {
      sim.pulses.push({
        id: `p-${sim.nextId++}`,
        x: node.x,
        y: node.y,
        color: '#FBBF24',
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
    soundFX.playDispatch(fromIds.length);
  }
  return totalLaunched;
}

function stepAI(sim: BattleSimulation) {
  const aiNodes = sim.nodes.filter((n) => n.owner === 'ai');
  if (aiNodes.length === 0) return;

  const readySources = aiNodes
    .filter((n) => n.troops >= sim.level.aiMinReserve)
    .sort((a, b) => b.troops - a.troops);
  if (readySources.length === 0) return;

  const byId = new Map(sim.nodes.map((n) => [n.id, n]));

  // Incoming player threats to AI nodes
  const incomingHostile = new Map<string, number>();
  for (const sq of sim.squads) {
    if (sq.owner === 'player') {
      incomingHostile.set(sq.toId, (incomingHostile.get(sq.toId) || 0) + sq.troops);
    }
  }

  // Evaluate candidate targets from strongest ready AI source
  const primary = readySources[0];
  const neighborSet = new Set(primary.neighbors);

  interface TargetScore {
    node: TerritoryNode;
    score: number;
  }

  const candidates: TargetScore[] = [];
  for (const target of sim.nodes) {
    if (target.id === primary.id) continue;
    const dist = Math.hypot(target.x - primary.x, target.y - primary.y);
    const isNeighbor = neighborSet.has(target.id);

    if (target.owner === 'ai') {
      // Reinforce threatened frontline AI node
      const threat = incomingHostile.get(target.id) || 0;
      const borderEnemy = target.neighbors.some((nbId) => byId.get(nbId)?.owner === 'player');
      if (threat > target.troops * 0.6 || (borderEnemy && target.troops < 18 && primary.troops > 28)) {
        const urgency = threat > 0 ? 45 + threat : 18;
        candidates.push({
          node: target,
          score: urgency - dist * 0.08 + (isNeighbor ? 12 : 0),
        });
      }
      continue;
    }

    // Hostile or neutral target
    const effectiveAttack = Math.floor(primary.troops * 0.5);
    const canMulti =
      readySources.length >= 2 &&
      Math.random() < sim.level.aiMultiStrikeChance;
    const combinedAttack = canMulti
      ? effectiveAttack + Math.floor(readySources[1].troops * 0.5)
      : effectiveAttack;

    if (combinedAttack <= target.troops + 1) continue;

    let score = 0;
    if (target.owner === 'neutral') {
      score = 42 - target.troops * 1.4 - dist * 0.09 + (isNeighbor ? 18 : 0) + (target.isCapital ? 15 : 0);
    } else {
      // Player target
      const aggressionBonus = sim.level.difficulty === 'Very Hard' ? 36 : sim.level.difficulty === 'Hard' ? 28 : 16;
      score =
        aggressionBonus +
        (combinedAttack - target.troops) * 1.1 -
        dist * 0.075 +
        (isNeighbor ? 16 : 0) +
        (target.isCapital ? 20 : 0);
    }

    candidates.push({ node: target, score });
  }

  if (candidates.length === 0) return;
  candidates.sort((a, b) => b.score - a.score);
  const chosen = candidates[0].node;

  // Decide single or coordinated multi-base AI strike
  const launchIds: string[] = [primary.id];
  if (
    chosen.owner !== 'ai' &&
    readySources.length >= 2 &&
    Math.random() < sim.level.aiMultiStrikeChance
  ) {
    // Add up to 2 nearby ready AI bases if needed or to overwhelm player
    const needed = chosen.troops + 6;
    let accum = Math.floor(primary.troops * 0.5);
    for (let i = 1; i < readySources.length && launchIds.length < 3; i++) {
      const aux = readySources[i];
      if (aux.id === chosen.id) continue;
      const d = Math.hypot(aux.x - chosen.x, aux.y - chosen.y);
      if (d < 420 && (accum < needed || chosen.owner === 'player')) {
        launchIds.push(aux.id);
        accum += Math.floor(aux.troops * 0.5);
      }
    }
  }

  dispatchTroops(sim, launchIds, chosen.id, 'ai');
}

export function stepBattleSimulation(sim: BattleSimulation, rawDtSec: number) {
  if (sim.outcome !== 'PLAYING') return;

  const dt = Math.min(0.05, rawDtSec) * sim.speedMultiplier;
  sim.elapsedSec += dt;

  if (sim.surgeRemainingSec > 0) {
    sim.surgeRemainingSec = Math.max(0, sim.surgeRemainingSec - dt);
  }
  if (sim.surgeCooldownSec > 0) {
    sim.surgeCooldownSec = Math.max(0, sim.surgeCooldownSec - dt);
  }

  // 1. Passive troop generation (neutral does not regenerate; player & AI regenerate up to native cap 65)
  for (const node of sim.nodes) {
    if (node.owner === 'neutral') continue;
    if (node.troops >= node.cap) {
      node.troopFrac = 0;
      continue;
    }

    let rate = node.prodRate;
    if (node.owner === 'ai') {
      rate *= sim.level.aiProdMult;
    } else if (node.owner === 'player' && sim.surgeRemainingSec > 0) {
      rate *= 1.4;
    }

    node.troopFrac += rate * dt;
    if (node.troopFrac >= 1) {
      const whole = Math.floor(node.troopFrac);
      node.troopFrac -= whole;
      node.troops = Math.min(node.cap, node.troops + whole);
    }
  }

  // 2. Advance marching squads & resolve 1-to-1 combat on arrival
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
        if (target.owner === sq.owner) {
          // Friendly reinforcement (can stack above native cap 65)
          target.troops += sq.troops;
          sim.pulses.push({
            id: `p-${sim.nextId++}`,
            x: target.x,
            y: target.y,
            color: sq.owner === 'player' ? '#FBBF24' : '#F87171',
            age: 0,
            duration: 0.35,
            maxRadius: target.radius + 10,
            label: `+${sq.troops}`,
          });
        } else {
          // 1-to-1 combat attrition
          const remaining = target.troops - sq.troops;
          if (remaining < 0) {
            target.owner = sq.owner;
            target.troops = Math.max(1, -remaining);
            target.troopFrac = 0;
            if (sq.owner === 'player') sim.captures += 1;
            soundFX.playCapture(sq.owner === 'player');
            sim.pulses.push({
              id: `p-${sim.nextId++}`,
              x: target.x,
              y: target.y,
              color: sq.owner === 'player' ? '#F59E0B' : '#DC2626',
              age: 0,
              duration: 0.65,
              maxRadius: target.radius + 28,
              label: sq.owner === 'player' ? 'Captured' : 'Lost',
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

  // 4. AI decision loop
  sim.aiTimer -= dt;
  if (sim.aiTimer <= 0) {
    sim.aiTimer = sim.level.aiThinkIntervalSec * (0.85 + Math.random() * 0.3);
    stepAI(sim);
  }

  // 5. Win / Loss evaluation
  const playerNodes = sim.nodes.filter((n) => n.owner === 'player').length;
  const aiNodes = sim.nodes.filter((n) => n.owner === 'ai').length;
  const playerSquads = sim.squads.filter((s) => s.owner === 'player').length;
  const aiSquads = sim.squads.filter((s) => s.owner === 'ai').length;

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
  const aCount = sim.nodes.filter((n) => n.owner === 'ai').length;
  const nCount = total - pCount - aCount;

  return {
    elapsedSec: sim.elapsedSec,
    troopsSent: sim.troopsSent,
    captures: sim.captures,
    playerPct: Math.round((pCount / total) * 100),
    aiPct: Math.round((aCount / total) * 100),
    neutralPct: Math.max(0, 100 - Math.round((pCount / total) * 100) - Math.round((aCount / total) * 100)),
  };
}
