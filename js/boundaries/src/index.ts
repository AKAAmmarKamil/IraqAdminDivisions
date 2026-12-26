import { findDivision, type AdminLevel, type Division } from 'iraq-admin-divisions';
import { json } from './generated/boundaries.js';

export type { AdminLevel, Division } from 'iraq-admin-divisions';

const SCALE = 1e5;
const SNAP_DEGREES = 0.0005;

type EncodedBoundary = [code: string, polygons: number[][][]];

interface Polygon {
  readonly division: Division;
  /** The outer ring, then its holes. Each ring is a flat list of longitude, latitude. */
  readonly rings: readonly Float64Array[];
  readonly minLng: number;
  readonly minLat: number;
  readonly maxLng: number;
  readonly maxLat: number;
  readonly area: number;
}

let polygons: readonly Polygon[] | undefined;

/**
 * Finds the division that contains a GPS point, or `null` outside Iraq.
 * Units added from the 2024 census have no polygon: the ones taken from the returned sub-district are in its `carvedOut`.
 */
export function locate(latitude: number, longitude: number, level?: AdminLevel | null): Division | null {
  const wanted = level ?? 'subDistrict';
  assertCoordinate('latitude', latitude, 90);
  assertCoordinate('longitude', longitude, 180);
  if (wanted !== 'governorate' && wanted !== 'district' && wanted !== 'subDistrict') {
    throw new RangeError(`Unknown level '${typeof wanted === 'string' ? wanted : typeof wanted}': use 'governorate', 'district' or 'subDistrict'.`);
  }

  const subDistrict = locateSubDistrict(longitude, latitude);
  return subDistrict === null || wanted === 'subDistrict' ? subDistrict : subDistrict[wanted];
}

/** Whether a division contains a GPS point. Throws a `RangeError` when the code is unknown. */
export function containsPoint(code: string, latitude: number, longitude: number): boolean {
  const division = findDivision(code);
  if (division === null) {
    throw new RangeError(`Unknown Iraqi division code '${typeof code === 'string' ? code : typeof code}'.`);
  }

  return locate(latitude, longitude, division.level) === division;
}

function assertCoordinate(name: string, value: number, max: number): void {
  if (typeof value !== 'number' || !(Math.abs(value) <= max)) {
    throw new RangeError(`${name} must be a number between -${max} and ${max}.`);
  }
}

function locateSubDistrict(x: number, y: number): Division | null {
  polygons ??= load();
  const nearby = polygons.filter((polygon) => isInBounds(polygon, x, y, SNAP_DEGREES));
  const containing = nearby.filter((polygon) => isInBounds(polygon, x, y, 0) && polygonContains(polygon, x, y));
  if (containing.length > 0) {
    return containing.reduce((best, polygon) => (isPreferred(polygon, best) ? polygon : best)).division;
  }

  // Simplified borders leave thin gaps: a point within about 50 m of a polygon belongs to it.
  let nearest: Polygon | null = null;
  let nearestDistance = SNAP_DEGREES * SNAP_DEGREES;
  for (const polygon of nearby) {
    const distance = distanceSquared(polygon, x, y);
    if (distance < nearestDistance || (distance === nearestDistance && nearest !== null && isPreferred(polygon, nearest))) {
      nearest = polygon;
      nearestDistance = distance;
    }
  }

  return nearest === null ? null : nearest.division;
}

function isInBounds(polygon: Polygon, x: number, y: number, margin: number): boolean {
  return x >= polygon.minLng - margin && x <= polygon.maxLng + margin
    && y >= polygon.minLat - margin && y <= polygon.maxLat + margin;
}

/** Where polygons overlap, the smaller one wins, then the lower code. */
function isPreferred(candidate: Polygon, current: Polygon): boolean {
  return candidate.area === current.area
    ? candidate.division.code < current.division.code
    : candidate.area < current.area;
}

function polygonContains(polygon: Polygon, x: number, y: number): boolean {
  return polygon.rings.every((ring, index) => ringContains(ring, x, y) === (index === 0));
}

function ringContains(ring: Float64Array, x: number, y: number): boolean {
  let isInside = false;
  let xj = ring[ring.length - 2]!;
  let yj = ring[ring.length - 1]!;
  for (let i = 0; i < ring.length; i += 2) {
    const xi = ring[i]!;
    const yi = ring[i + 1]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      isInside = !isInside;
    }

    xj = xi;
    yj = yi;
  }

  return isInside;
}

function distanceSquared(polygon: Polygon, x: number, y: number): number {
  let best = Infinity;
  for (const ring of polygon.rings) {
    let ax = ring[ring.length - 2]!;
    let ay = ring[ring.length - 1]!;
    for (let i = 0; i < ring.length; i += 2) {
      const bx = ring[i]!;
      const by = ring[i + 1]!;
      best = Math.min(best, segmentDistanceSquared(x, y, ax, ay, bx, by));
      ax = bx;
      ay = by;
    }
  }

  return best;
}

function segmentDistanceSquared(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const along = lengthSquared === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / lengthSquared;
  const t = Math.min(1, Math.max(0, along));
  const ex = px - (ax + t * dx);
  const ey = py - (ay + t * dy);
  return ex * ex + ey * ey;
}

function load(): Polygon[] {
  return (JSON.parse(json) as EncodedBoundary[]).flatMap(([code, encoded]) => {
    const division = findDivision(code);
    if (division === null) {
      throw new Error(`Boundary code '${code}' is not in the installed iraq-admin-divisions version.`);
    }

    return encoded.map((rings) => toPolygon(division, rings.map(decodeRing)));
  });
}

function decodeRing(steps: number[]): Float64Array {
  const ring = new Float64Array(steps.length);
  const position = [0, 0];
  steps.forEach((step, index) => {
    const axis = index % 2;
    position[axis]! += step;
    ring[index] = position[axis]! / SCALE;
  });
  return ring;
}

function toPolygon(division: Division, rings: Float64Array[]): Polygon {
  const outer = rings[0]!;
  const longitudes = outer.filter((_, index) => index % 2 === 0);
  const latitudes = outer.filter((_, index) => index % 2 === 1);
  const holes = rings.slice(1).reduce((sum, ring) => sum + ringArea(ring), 0);
  return {
    division,
    rings,
    minLng: Math.min(...longitudes),
    minLat: Math.min(...latitudes),
    maxLng: Math.max(...longitudes),
    maxLat: Math.max(...latitudes),
    area: ringArea(outer) - holes,
  };
}

function ringArea(ring: Float64Array): number {
  let sum = 0;
  let xj = ring[ring.length - 2]!;
  let yj = ring[ring.length - 1]!;
  for (let i = 0; i < ring.length; i += 2) {
    const xi = ring[i]!;
    const yi = ring[i + 1]!;
    sum += xj * yi - xi * yj;
    xj = xi;
    yj = yi;
  }

  return Math.abs(sum / 2);
}
