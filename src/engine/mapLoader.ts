import { STATE_LEVELS, UNION_TERRITORIES } from '../data/campaignLevels';
import { FALLBACK_INDIA, FALLBACK_STATES } from '../data/fallbackMaps';
import {
  DistrictPoly,
  IndiaOverviewRegion,
  Point2D,
  StateLevelConfig,
  StateMapData,
} from '../types/game';
import {
  createViewportProjection,
  decodeTopoObject,
  getVisualCentroid,
  pointInRing,
  projectPoint,
  TopoJSONTopology,
} from '../utils/topojson';

const VIEW_W = 1000;
const VIEW_H = 700;

interface RawDistrict {
  name: string;
  ringsLonLat: [number, number][][];
  arcIds: number[];
  fallbackNb?: number[];
}

function findPointInsideRing(
  ring: Point2D[],
  preferred: Point2D,
  others: Point2D[],
  minSeparation = 42
): Point2D {
  if (
    pointInRing(preferred, ring) &&
    others.every((o) => Math.hypot(o.x - preferred.x, o.y - preferred.y) > minSeparation)
  ) {
    return preferred;
  }
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const p of ring) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  let best = preferred;
  let bestScore = -Infinity;
  for (let iy = 1; iy <= 14; iy++) {
    for (let ix = 1; ix <= 14; ix++) {
      const cand = {
        x: minX + ((maxX - minX) * ix) / 15,
        y: minY + ((maxY - minY) * iy) / 15,
      };
      if (!pointInRing(cand, ring)) continue;
      const distPref = Math.hypot(cand.x - preferred.x, cand.y - preferred.y);
      const minOther = others.length
        ? Math.min(...others.map((o) => Math.hypot(o.x - cand.x, o.y - cand.y)))
        : 200;
      const score = Math.min(minOther, 95) - distPref * 0.25;
      if (score > bestScore) {
        bestScore = score;
        best = cand;
      }
    }
  }
  return best;
}

function buildSpecialOutposts(
  slug: string,
  districtPolys: DistrictPoly[]
): StateMapData['nodes'] | null {
  if (slug === 'goa' && districtPolys.length >= 2) {
    // North Goa & South Goa official polygons with 7 coastal & interior outposts (supports up to 7 teams)
    const north = districtPolys.find((d) => d.name.toLowerCase().includes('north')) || districtPolys[0];
    const south = districtPolys.find((d) => d.name.toLowerCase().includes('south')) || districtPolys[1];

    const placed: Point2D[] = [];
    const pick = (poly: DistrictPoly, rx: number, ry: number) => {
      const box = getBox(poly.rings[0]);
      const pref = {
        x: box.minX + (box.maxX - box.minX) * rx,
        y: box.minY + (box.maxY - box.minY) * ry,
      };
      const pt = findPointInsideRing(poly.rings[0], pref, placed, 26);
      placed.push(pt);
      return pt;
    };

    const pPernem = pick(north, 0.28, 0.20);
    const pMapusa = pick(north, 0.45, 0.45);
    const pPanaji = pick(north, 0.25, 0.72);
    const pPonda = pick(north, 0.68, 0.68);
    const pVasco = pick(south, 0.22, 0.28);
    const pMargao = pick(south, 0.56, 0.52);
    const pCanacona = pick(south, 0.62, 0.85);

    return [
      { id: 'goa-0', name: 'Pernem', subDistricts: ['North Goa'], x: pPernem.x, y: pPernem.y, radius: 22, neighbors: ['goa-1', 'goa-2'] },
      { id: 'goa-1', name: 'Mapusa', subDistricts: ['North Goa'], x: pMapusa.x, y: pMapusa.y, radius: 23, neighbors: ['goa-0', 'goa-2', 'goa-3'] },
      { id: 'goa-2', name: 'Panaji', subDistricts: ['North Goa'], x: pPanaji.x, y: pPanaji.y, radius: 25, neighbors: ['goa-0', 'goa-1', 'goa-3', 'goa-4'] },
      { id: 'goa-3', name: 'Ponda', subDistricts: ['North Goa'], x: pPonda.x, y: pPonda.y, radius: 23, neighbors: ['goa-1', 'goa-2', 'goa-5'] },
      { id: 'goa-4', name: 'Vasco da Gama', subDistricts: ['South Goa'], x: pVasco.x, y: pVasco.y, radius: 23, neighbors: ['goa-2', 'goa-5'] },
      { id: 'goa-5', name: 'Margao', subDistricts: ['South Goa'], x: pMargao.x, y: pMargao.y, radius: 24, neighbors: ['goa-3', 'goa-4', 'goa-6'] },
      { id: 'goa-6', name: 'Canacona', subDistricts: ['South Goa'], x: pCanacona.x, y: pCanacona.y, radius: 22, neighbors: ['goa-5'] },
    ];
  }

  if (slug === 'sikkim' && districtPolys.length >= 4) {
    // 4 official districts -> 7 mountain outposts across North, West, South, East Sikkim (supports up to 7 teams)
    const north = districtPolys.find((d) => d.name.toLowerCase().includes('north')) || districtPolys[0];
    const west = districtPolys.find((d) => d.name.toLowerCase().includes('west')) || districtPolys[1];
    const south = districtPolys.find((d) => d.name.toLowerCase().includes('south')) || districtPolys[2];
    const east = districtPolys.find((d) => d.name.toLowerCase().includes('east')) || districtPolys[3];

    const placed: Point2D[] = [];
    const pick = (poly: DistrictPoly, rx: number, ry: number) => {
      const box = getBox(poly.rings[0]);
      const pref = {
        x: box.minX + (box.maxX - box.minX) * rx,
        y: box.minY + (box.maxY - box.minY) * ry,
      };
      const pt = findPointInsideRing(poly.rings[0], pref, placed, 26);
      placed.push(pt);
      return pt;
    };

    const pLachen = pick(north, 0.35, 0.22);
    const pChungthang = pick(north, 0.62, 0.45);
    const pMangan = pick(north, 0.46, 0.74);
    const pGyalshing = pick(west, 0.45, 0.55);
    const pNamchi = pick(south, 0.5, 0.55);
    const pGangtok = pick(east, 0.45, 0.42);
    const pPakyong = pick(east, 0.65, 0.74);

    return [
      { id: 'sk-0', name: 'Lachen', subDistricts: ['North Sikkim'], x: pLachen.x, y: pLachen.y, radius: 21, neighbors: ['sk-1', 'sk-2'] },
      { id: 'sk-1', name: 'Chungthang', subDistricts: ['North Sikkim'], x: pChungthang.x, y: pChungthang.y, radius: 22, neighbors: ['sk-0', 'sk-2'] },
      { id: 'sk-2', name: 'Mangan', subDistricts: ['North Sikkim'], x: pMangan.x, y: pMangan.y, radius: 23, neighbors: ['sk-0', 'sk-1', 'sk-3', 'sk-5'] },
      { id: 'sk-3', name: 'Gyalshing', subDistricts: ['West Sikkim'], x: pGyalshing.x, y: pGyalshing.y, radius: 23, neighbors: ['sk-2', 'sk-4'] },
      { id: 'sk-4', name: 'Namchi', subDistricts: ['South Sikkim'], x: pNamchi.x, y: pNamchi.y, radius: 23, neighbors: ['sk-3', 'sk-5', 'sk-6'] },
      { id: 'sk-5', name: 'Gangtok', subDistricts: ['East Sikkim'], x: pGangtok.x, y: pGangtok.y, radius: 24, neighbors: ['sk-2', 'sk-4', 'sk-6'] },
      { id: 'sk-6', name: 'Pakyong', subDistricts: ['East Sikkim'], x: pPakyong.x, y: pPakyong.y, radius: 21, neighbors: ['sk-4', 'sk-5'] },
    ];
  }
  return null;
}

function clipRingAgainstBisector(ring: Point2D[], a: Point2D, b: Point2D): Point2D[] {
  if (ring.length < 3) return [];
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const nx = a.x - b.x;
  const ny = a.y - b.y;
  const isInside = (p: Point2D) => (p.x - mx) * nx + (p.y - my) * ny >= 0;

  const intersect = (p1: Point2D, p2: Point2D): Point2D => {
    const d1 = (p1.x - mx) * nx + (p1.y - my) * ny;
    const d2 = (p2.x - mx) * nx + (p2.y - my) * ny;
    const denom = d1 - d2;
    if (Math.abs(denom) < 1e-9) return { x: p1.x, y: p1.y };
    const t = d1 / denom;
    return {
      x: p1.x + t * (p2.x - p1.x),
      y: p1.y + t * (p2.y - p1.y),
    };
  };

  const out: Point2D[] = [];
  for (let i = 0; i < ring.length; i++) {
    const cur = ring[i];
    const prev = ring[(i - 1 + ring.length) % ring.length];
    const curIn = isInside(cur);
    const prevIn = isInside(prev);
    if (curIn) {
      if (!prevIn) out.push(intersect(prev, cur));
      out.push(cur);
    } else if (prevIn) {
      out.push(intersect(prev, cur));
    }
  }
  return out.length >= 3 ? out : [];
}

function subdivideDistrictPolysForOutposts(
  districtPolys: DistrictPoly[],
  outposts: StateMapData['nodes']
): DistrictPoly[] {
  const result: DistrictPoly[] = [];

  for (const poly of districtPolys) {
    const pNameLower = poly.name.toLowerCase();
    // Match outposts that belong to this official district polygon
    let ownedNodes = outposts.filter((n) =>
      n.subDistricts.some((sd) => sd.toLowerCase() === pNameLower)
    );
    if (ownedNodes.length === 0) {
      ownedNodes = outposts.filter((n) => poly.rings.some((r) => pointInRing({ x: n.x, y: n.y }, r)));
    }

    if (ownedNodes.length <= 1) {
      const nearest =
        ownedNodes[0] ||
        outposts.reduce((best, cand) =>
          Math.hypot(cand.x - poly.centroid.x, cand.y - poly.centroid.y) <
          Math.hypot(best.x - poly.centroid.x, best.y - poly.centroid.y)
            ? cand
            : best
        );
      result.push({
        ...poly,
        sectorId: nearest.id,
      });
      continue;
    }

    // Clip this parent district polygon cleanly into one watertight sub-polygon per outpost hub
    for (const nodeA of ownedNodes) {
      let clippedRings = poly.rings.map((r) => [...r]);
      for (const nodeB of ownedNodes) {
        if (nodeB.id === nodeA.id) continue;
        clippedRings = clippedRings
          .map((r) => clipRingAgainstBisector(r, { x: nodeA.x, y: nodeA.y }, { x: nodeB.x, y: nodeB.y }))
          .filter((r) => r.length >= 3);
      }

      if (clippedRings.length > 0) {
        result.push({
          id: `sub-${nodeA.id}`,
          name: `${nodeA.name} (${poly.name})`,
          sectorId: nodeA.id,
          rings: clippedRings,
          centroid: { x: nodeA.x, y: nodeA.y },
        });
      }
    }
  }

  return result;
}

function getBox(ring: Point2D[]) {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity;
  for (const p of ring) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, maxX, minY, maxY };
}

function ensureConnectedGraph(nodes: StateMapData['nodes']) {
  if (nodes.length <= 1) return;
  const byId = new Map(nodes.map((n) => [n.id, n]));

  const getComponents = () => {
    const visited = new Set<string>();
    const comps: string[][] = [];
    for (const n of nodes) {
      if (visited.has(n.id)) continue;
      const comp: string[] = [];
      const queue = [n.id];
      visited.add(n.id);
      while (queue.length > 0) {
        const cur = queue.shift()!;
        comp.push(cur);
        const node = byId.get(cur)!;
        for (const nb of node.neighbors) {
          if (!visited.has(nb)) {
            visited.add(nb);
            queue.push(nb);
          }
        }
      }
      comps.push(comp);
    }
    return comps;
  };

  let comps = getComponents();
  while (comps.length > 1) {
    const main = comps[0];
    let bestA = main[0];
    let bestB = comps[1][0];
    let bestDist = Infinity;

    for (let c = 1; c < comps.length; c++) {
      for (const idA of main) {
        const a = byId.get(idA)!;
        for (const idB of comps[c]) {
          const b = byId.get(idB)!;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < bestDist) {
            bestDist = d;
            bestA = idA;
            bestB = idB;
          }
        }
      }
    }

    const nodeA = byId.get(bestA)!;
    const nodeB = byId.get(bestB)!;
    if (!nodeA.neighbors.includes(bestB)) nodeA.neighbors.push(bestB);
    if (!nodeB.neighbors.includes(bestA)) nodeB.neighbors.push(bestA);
    comps = getComponents();
  }
}

export async function loadStateMapData(level: StateLevelConfig): Promise<StateMapData> {
  let rawDistricts: RawDistrict[] = [];
  let isFallback = false;

  try {
    const res = await fetch(`./maps/states/${level.slug}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const topo: TopoJSONTopology = await res.json();
    const features = decodeTopoObject(topo, 'districts');
    if (features.length === 0) throw new Error('Empty district geometry');

    rawDistricts = features.map((f, idx) => ({
      name: String(f.properties.district || `District ${idx + 1}`),
      ringsLonLat: f.rings,
      arcIds: f.arcIds,
    }));
  } catch {
    isFallback = true;
    const fb = FALLBACK_STATES[level.slug] || [];
    rawDistricts = fb.map((d) => ({
      name: d.n,
      ringsLonLat: [d.r],
      arcIds: [],
      fallbackNb: d.nb,
    }));
  }

  // Project all polygons cleanly into 1000x700 viewport
  const proj = createViewportProjection(
    rawDistricts.map((d) => d.ringsLonLat),
    VIEW_W,
    VIEW_H,
    56
  );

  const districtPolys: DistrictPoly[] = [];
  const districtCentroids: Point2D[] = [];
  const districtAreas: number[] = [];

  for (let i = 0; i < rawDistricts.length; i++) {
    const d = rawDistricts[i];
    const rings = d.ringsLonLat.map((ring) =>
      ring.map(([lon, lat]) => projectPoint(lon, lat, proj))
    );
    const { centroid, totalArea } = getVisualCentroid(rings);
    districtCentroids.push(centroid);
    districtAreas.push(totalArea);
    districtPolys.push({
      id: `dist-${i}`,
      name: d.name,
      sectorId: `sec-${i}`,
      rings,
      centroid,
    });
  }

  // Build district-level adjacency
  const n = rawDistricts.length;
  const adjSets: Set<number>[] = Array.from({ length: n }, () => new Set<number>());

  if (!isFallback) {
    const arcToDistricts = new Map<number, number[]>();
    for (let i = 0; i < n; i++) {
      for (const arcId of rawDistricts[i].arcIds) {
        let list = arcToDistricts.get(arcId);
        if (!list) {
          list = [];
          arcToDistricts.set(arcId, list);
        }
        list.push(i);
      }
    }
    for (const list of arcToDistricts.values()) {
      for (let a = 0; a < list.length; a++) {
        for (let b = a + 1; b < list.length; b++) {
          adjSets[list[a]].add(list[b]);
          adjSets[list[b]].add(list[a]);
        }
      }
    }
  } else {
    for (let i = 0; i < n; i++) {
      for (const nb of rawDistricts[i].fallbackNb || []) {
        adjSets[i].add(nb);
        adjSets[nb].add(i);
      }
    }
  }

  // Special outposts for Goa (2 districts -> 7 bordered sub-districts) and Sikkim (4 districts -> 7 bordered sub-districts)
  const specialNodes = buildSpecialOutposts(level.slug, districtPolys);
  if (specialNodes) {
    const subdividedPolys = subdivideDistrictPolysForOutposts(districtPolys, specialNodes);
    ensureConnectedGraph(specialNodes);
    return {
      slug: level.slug,
      stateName: level.name,
      districtPolys: subdividedPolys,
      nodes: specialNodes,
      viewBox: { width: VIEW_W, height: VIEW_H },
      isFallback,
    };
  }

  // If districts <= 22, keep 1-to-1 official districts!
  const targetK = level.targetNodeCount;
  if (n <= 22 || n <= targetK) {
    const nodes: StateMapData['nodes'] = districtPolys.map((poly, idx) => ({
      id: `sec-${idx}`,
      name: poly.name,
      subDistricts: [poly.name],
      x: poly.centroid.x,
      y: poly.centroid.y,
      radius: Math.max(15, Math.min(24, 24 - n * 0.35)),
      neighbors: Array.from(adjSets[idx]).map((j) => `sec-${j}`),
    }));

    // De-overlap very tight neighboring centroids (e.g. Delhi/Chennai/Mumbai enclaves)
    for (let iter = 0; iter < 8; iter++) {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[j].x - nodes[i].x;
          const dy = nodes[j].y - nodes[i].y;
          const d = Math.hypot(dx, dy) || 0.1;
          const minSep = nodes[i].radius + nodes[j].radius + 10;
          if (d < minSep) {
            const push = (minSep - d) * 0.45;
            const ux = dx / d;
            const uy = dy / d;
            nodes[i].x -= ux * push;
            nodes[i].y -= uy * push;
            nodes[j].x += ux * push;
            nodes[j].y += uy * push;
          }
        }
      }
    }

    ensureConnectedGraph(nodes);
    return {
      slug: level.slug,
      stateName: level.name,
      districtPolys,
      nodes,
      viewBox: { width: VIEW_W, height: VIEW_H },
      isFallback,
    };
  }

  // Cluster >22 districts into targetK well-spaced contiguous Strategic Sectors
  // Step 1: Farthest-point seeding starting from the largest district
  let firstSeed = 0;
  for (let i = 1; i < n; i++) {
    if (districtAreas[i] > districtAreas[firstSeed]) firstSeed = i;
  }
  const seeds: number[] = [firstSeed];
  const isSeed = new Set<number>([firstSeed]);

  while (seeds.length < targetK) {
    let bestIdx = -1;
    let bestMinDist = -1;
    for (let i = 0; i < n; i++) {
      if (isSeed.has(i)) continue;
      let minD = Infinity;
      for (const s of seeds) {
        const d = Math.hypot(
          districtCentroids[i].x - districtCentroids[s].x,
          districtCentroids[i].y - districtCentroids[s].y
        );
        if (d < minD) minD = d;
      }
      if (minD > bestMinDist) {
        bestMinDist = minD;
        bestIdx = i;
      }
    }
    if (bestIdx === -1) break;
    seeds.push(bestIdx);
    isSeed.add(bestIdx);
  }

  // Step 2: Balanced BFS/multi-source region growing so sectors stay contiguous and balanced
  const districtToSector = new Array<number>(n).fill(-1);
  const sectorMembers: number[][] = Array.from({ length: seeds.length }, () => []);

  for (let sIdx = 0; sIdx < seeds.length; sIdx++) {
    const dIdx = seeds[sIdx];
    districtToSector[dIdx] = sIdx;
    sectorMembers[sIdx].push(dIdx);
  }

  let unassigned = n - seeds.length;
  let guard = 0;
  while (unassigned > 0 && guard < n * 4) {
    guard++;
    let madeProgress = false;
    // Grow smallest sectors first for balanced sizes
    const order = seeds
      .map((_, idx) => idx)
      .sort((a, b) => sectorMembers[a].length - sectorMembers[b].length);

    for (const sIdx of order) {
      let bestCand = -1;
      let bestDist = Infinity;
      const seedPt = districtCentroids[seeds[sIdx]];

      for (const member of sectorMembers[sIdx]) {
        for (const nb of adjSets[member]) {
          if (districtToSector[nb] !== -1) continue;
          const d = Math.hypot(districtCentroids[nb].x - seedPt.x, districtCentroids[nb].y - seedPt.y);
          if (d < bestDist) {
            bestDist = d;
            bestCand = nb;
          }
        }
      }
      if (bestCand !== -1) {
        districtToSector[bestCand] = sIdx;
        sectorMembers[sIdx].push(bestCand);
        unassigned--;
        madeProgress = true;
      }
    }

    // Fallback for any disconnected island districts
    if (!madeProgress) {
      for (let i = 0; i < n; i++) {
        if (districtToSector[i] !== -1) continue;
        let bestS = 0;
        let bestD = Infinity;
        for (let sIdx = 0; sIdx < seeds.length; sIdx++) {
          const d = Math.hypot(
            districtCentroids[i].x - districtCentroids[seeds[sIdx]].x,
            districtCentroids[i].y - districtCentroids[seeds[sIdx]].y
          );
          if (d < bestD) {
            bestD = d;
            bestS = sIdx;
          }
        }
        districtToSector[i] = bestS;
        sectorMembers[bestS].push(i);
        unassigned--;
      }
    }
  }

  // Assign sectorIds to districtPolys
  for (let i = 0; i < n; i++) {
    districtPolys[i].sectorId = `sec-${districtToSector[i]}`;
  }

  // Build sector adjacency and sector centroids
  const sectorAdj: Set<number>[] = Array.from({ length: seeds.length }, () => new Set<number>());
  for (let i = 0; i < n; i++) {
    const sA = districtToSector[i];
    for (const nb of adjSets[i]) {
      const sB = districtToSector[nb];
      if (sA !== sB) {
        sectorAdj[sA].add(sB);
        sectorAdj[sB].add(sA);
      }
    }
  }

  const nodes: StateMapData['nodes'] = sectorMembers.map((members, sIdx) => {
    // Pick the district inside this sector closest to the sector average center as the hub
    let avgX = 0;
    let avgY = 0;
    let totalA = 0;
    for (const dIdx of members) {
      const w = Math.max(1, districtAreas[dIdx]);
      avgX += districtCentroids[dIdx].x * w;
      avgY += districtCentroids[dIdx].y * w;
      totalA += w;
    }
    avgX /= totalA || 1;
    avgY /= totalA || 1;

    let leadIdx = members[0];
    let bestLeadDist = Infinity;
    for (const dIdx of members) {
      const d = Math.hypot(districtCentroids[dIdx].x - avgX, districtCentroids[dIdx].y - avgY);
      if (d < bestLeadDist) {
        bestLeadDist = d;
        leadIdx = dIdx;
      }
    }

    return {
      id: `sec-${sIdx}`,
      name: districtPolys[leadIdx].name,
      subDistricts: members.map((dIdx) => districtPolys[dIdx].name),
      x: districtCentroids[leadIdx].x,
      y: districtCentroids[leadIdx].y,
      radius: 19,
      neighbors: Array.from(sectorAdj[sIdx]).map((nb) => `sec-${nb}`),
    };
  });

  ensureConnectedGraph(nodes);

  return {
    slug: level.slug,
    stateName: level.name,
    districtPolys,
    nodes,
    viewBox: { width: VIEW_W, height: VIEW_H },
    isFallback,
  };
}

export async function loadIndiaOverviewMap(): Promise<IndiaOverviewRegion[]> {
  const nameToSlug = new Map<string, string>();
  for (const lvl of STATE_LEVELS) {
    nameToSlug.set(lvl.name.toLowerCase(), lvl.slug);
  }
  const utSet = new Set(UNION_TERRITORIES.map((u) => u.toLowerCase()));

  let rawFeatures: { name: string; ringsLonLat: [number, number][][] }[] = [];

  try {
    const res = await fetch('./maps/india-states.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const topo: TopoJSONTopology = await res.json();
    const feats = decodeTopoObject(topo, 'states');
    if (feats.length === 0) throw new Error('Empty states geometry');
    rawFeatures = feats.map((f) => ({
      name: String(f.properties.st_nm || ''),
      ringsLonLat: f.rings,
    }));
  } catch {
    rawFeatures = FALLBACK_INDIA.map((f) => ({
      name: f.n,
      ringsLonLat: f.r,
    }));
  }

  const proj = createViewportProjection(
    rawFeatures.map((f) => f.ringsLonLat),
    760,
    820,
    36
  );

  return rawFeatures.map((f) => {
    const rings = f.ringsLonLat.map((ring) =>
      ring.map(([lon, lat]) => projectPoint(lon, lat, proj))
    );
    const { centroid } = getVisualCentroid(rings);
    const lower = f.name.toLowerCase();
    return {
      name: f.name,
      isUT: utSet.has(lower),
      slug: nameToSlug.get(lower),
      rings,
      centroid,
    };
  });
}
