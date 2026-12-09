import { Point2D } from '../types/game';

export interface TopoGeometry {
  type: 'Polygon' | 'MultiPolygon';
  arcs: number[][] | number[][][];
  properties?: Record<string, string | number | undefined>;
}

export interface TopoJSONTopology {
  type: 'Topology';
  transform?: {
    scale: [number, number];
    translate: [number, number];
  };
  arcs: number[][][];
  objects: Record<
    string,
    {
      type: 'GeometryCollection';
      geometries: TopoGeometry[];
    }
  >;
}

export interface GeoPolygonFeature {
  properties: Record<string, string | number | undefined>;
  rings: [number, number][][]; // decoded lon/lat rings
  arcIds: number[]; // raw normalized arc indices (>=0) for exact shared-border adjacency
}

function decodeArc(
  rawArc: number[][],
  transform?: { scale: [number, number]; translate: [number, number] }
): [number, number][] {
  let x = 0;
  let y = 0;
  const pts: [number, number][] = [];
  const sx = transform ? transform.scale[0] : 1;
  const sy = transform ? transform.scale[1] : 1;
  const tx = transform ? transform.translate[0] : 0;
  const ty = transform ? transform.translate[1] : 0;

  for (let i = 0; i < rawArc.length; i++) {
    x += rawArc[i][0];
    y += rawArc[i][1];
    pts.push([x * sx + tx, y * sy + ty]);
  }
  return pts;
}

function stitchArcIndices(
  indices: number[],
  decodedArcs: [number, number][][],
  arcIdCollector: Set<number>
): [number, number][] {
  const ring: [number, number][] = [];
  for (let i = 0; i < indices.length; i++) {
    const idx = indices[i];
    const normalized = idx < 0 ? ~idx : idx;
    arcIdCollector.add(normalized);
    const arcPts = decodedArcs[normalized];
    if (!arcPts) continue;
    const pts = idx < 0 ? [...arcPts].reverse() : arcPts;
    for (let j = i === 0 ? 0 : 1; j < pts.length; j++) {
      ring.push(pts[j]);
    }
  }
  return ring;
}

export function decodeTopoObject(
  topology: TopoJSONTopology,
  objectKey: string
): GeoPolygonFeature[] {
  const obj = topology.objects[objectKey];
  if (!obj) return [];

  const decodedArcs = topology.arcs.map((a) => decodeArc(a, topology.transform));
  const features: GeoPolygonFeature[] = [];

  for (const geom of obj.geometries) {
    const rings: [number, number][][] = [];
    const arcSet = new Set<number>();

    if (geom.type === 'Polygon') {
      const polyArcs = geom.arcs as number[][];
      for (const ringArcs of polyArcs) {
        const stitched = stitchArcIndices(ringArcs, decodedArcs, arcSet);
        if (stitched.length >= 3) rings.push(stitched);
      }
    } else if (geom.type === 'MultiPolygon') {
      const multiArcs = geom.arcs as number[][][];
      for (const polyArcs of multiArcs) {
        // Only keep outer ring of each polygon part (index 0) + any holes cleanly
        for (const ringArcs of polyArcs) {
          const stitched = stitchArcIndices(ringArcs, decodedArcs, arcSet);
          if (stitched.length >= 3) rings.push(stitched);
        }
      }
    }

    if (rings.length > 0) {
      features.push({
        properties: geom.properties || {},
        rings,
        arcIds: Array.from(arcSet),
      });
    }
  }

  return features;
}

export function ringAreaAndCentroid(ring: Point2D[]): { area: number; centroid: Point2D } {
  if (ring.length < 3) {
    return { area: 0, centroid: ring[0] || { x: 0, y: 0 } };
  }
  let doubleArea = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < ring.length; i++) {
    const p1 = ring[i];
    const p2 = ring[(i + 1) % ring.length];
    const cross = p1.x * p2.y - p2.x * p1.y;
    doubleArea += cross;
    cx += (p1.x + p2.x) * cross;
    cy += (p1.y + p2.y) * cross;
  }
  const area = Math.abs(doubleArea) / 2;
  if (Math.abs(doubleArea) < 1e-9) {
    let sx = 0;
    let sy = 0;
    for (const p of ring) {
      sx += p.x;
      sy += p.y;
    }
    return { area: 0, centroid: { x: sx / ring.length, y: sy / ring.length } };
  }
  return {
    area,
    centroid: { x: cx / (3 * doubleArea), y: cy / (3 * doubleArea) },
  };
}

export function pointInRing(pt: Point2D, ring: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].x;
    const yi = ring[i].y;
    const xj = ring[j].x;
    const yj = ring[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function pointInPolygon(pt: Point2D, rings: Point2D[][]): boolean {
  let inside = false;
  for (const ring of rings) {
    if (pointInRing(pt, ring)) inside = !inside;
  }
  return inside;
}

/**
 * Finds the best visual anchor point for a polygon (uses area-weighted centroid of largest ring,
 * nudging inside the polygon if the centroid falls outside a crescent/concave district).
 */
export function getVisualCentroid(rings: Point2D[][]): { centroid: Point2D; totalArea: number } {
  let bestRing = rings[0];
  let bestArea = -1;
  let totalArea = 0;

  for (const ring of rings) {
    const { area } = ringAreaAndCentroid(ring);
    totalArea += area;
    if (area > bestArea) {
      bestArea = area;
      bestRing = ring;
    }
  }

  const { centroid } = ringAreaAndCentroid(bestRing);
  if (pointInRing(centroid, bestRing)) {
    return { centroid, totalArea };
  }

  // Fallback for concave shapes: test horizontal scanline midpoints near centroid.y
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of bestRing) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  let bestPt = centroid;
  let bestScore = -1;
  const steps = 10;
  for (let iy = 1; iy < steps; iy++) {
    const py = minY + ((maxY - minY) * iy) / steps;
    for (let ix = 1; ix < steps; ix++) {
      const px = minX + ((maxX - minX) * ix) / steps;
      const cand = { x: px, y: py };
      if (pointInRing(cand, bestRing)) {
        // Distance to nearest edge
        let minEdgeDist = Infinity;
        for (let k = 0; k < bestRing.length; k++) {
          const a = bestRing[k];
          const b = bestRing[(k + 1) % bestRing.length];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const lenSq = dx * dx + dy * dy || 1e-9;
          const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / lenSq));
          const dist = Math.hypot(px - (a.x + t * dx), py - (a.y + t * dy));
          if (dist < minEdgeDist) minEdgeDist = dist;
        }
        if (minEdgeDist > bestScore) {
          bestScore = minEdgeDist;
          bestPt = cand;
        }
      }
    }
  }
  return { centroid: bestPt, totalArea };
}

export interface ProjectionBounds {
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
  cosLat: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

export function createViewportProjection(
  allRings: [number, number][][][],
  width: number,
  height: number,
  padding = 48
): ProjectionBounds {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;

  for (const poly of allRings) {
    for (const ring of poly) {
      for (const [lon, lat] of ring) {
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      }
    }
  }

  const centerLat = (minLat + maxLat) / 2;
  const cosLat = Math.cos((centerLat * Math.PI) / 180);
  const geoW = Math.max(1e-5, (maxLon - minLon) * cosLat);
  const geoH = Math.max(1e-5, maxLat - minLat);

  const availW = width - padding * 2;
  const availH = height - padding * 2;
  const scale = Math.min(availW / geoW, availH / geoH);

  const renderedW = geoW * scale;
  const renderedH = geoH * scale;
  const offsetX = (width - renderedW) / 2;
  const offsetY = (height - renderedH) / 2;

  return { minLon, maxLon, minLat, maxLat, cosLat, scale, offsetX, offsetY };
}

export function projectPoint(lon: number, lat: number, proj: ProjectionBounds): Point2D {
  return {
    x: proj.offsetX + (lon - proj.minLon) * proj.cosLat * proj.scale,
    y: proj.offsetY + (proj.maxLat - lat) * proj.scale,
  };
}
