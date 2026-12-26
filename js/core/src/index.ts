import { normalize, trim } from './normalize.js';
import { compareCodes, getStore, LEVELS } from './store.js';
import type { AdminLevel, Division, Language, LocalizedName, SearchResult } from './types.js';

export type {
  AdminLevel, Division, DivisionData, KurdishNameSource, Language, LocalizedName, SearchResult,
} from './types.js';

const EXACT_SCORE = 100;
const PREFIX_SCORE = 80;
const CONTAINS_SCORE = 60;
const TYPO_SCORE = 40;
const MINIMUM_TYPO_QUERY_LENGTH = 5;
const DEFAULT_SEARCH_LIMIT = 10;
const EARTH_RADIUS_KM = 6371.0088;

export interface SearchOptions {
  /** The maximum number of results. Default 10. */
  limit?: number | null;
  /** Restricts the results to one level. */
  level?: AdminLevel | null;
}

/** The 19 governorates, ordered by code. */
export function getGovernorates(): readonly Division[] {
  return getStore().governorates;
}

/** Every current division of every level, ordered by code. */
export function getAllDivisions(): readonly Division[] {
  return getStore().all;
}

/** Finds a division by code (trimmed, any case), including a deprecated one. Returns `null` when the code is unknown. */
export function findDivision(code: string | null | undefined): Division | null {
  if (typeof code !== 'string') {
    return null;
  }

  // Codes are ASCII, so only ASCII letters are upper-cased: a dotless i must not become I.
  return getStore().byCode.get(trim(code).replace(/[a-z]+/g, (letters) => letters.toUpperCase())) ?? null;
}

/** Whether a code is a current division, optionally of one level. Use it to validate new input. */
export function isValidCode(code: string | null | undefined, level?: AdminLevel | null): boolean {
  // A number is the index that `codes.filter(isValidCode)` passes, not a level.
  const wanted = typeof level === 'number' ? undefined : level ?? undefined;
  assertLevel(wanted);
  const division = findDivision(code);
  return division !== null && !division.isDeprecated && (wanted === undefined || division.level === wanted);
}

/** Whether a division is the given ancestor or lies under it. `false` when either code is unknown. */
export function isWithin(code: string | null | undefined, ancestorCode: string | null | undefined): boolean {
  const ancestor = findDivision(ancestorCode);
  for (let division = findDivision(code); ancestor && division; division = division.parent) {
    if (division === ancestor) {
      return true;
    }
  }

  return false;
}

/** Every current division under a division, ordered by code. Throws a `RangeError` when the code is unknown. */
export function getDescendants(code: string): Division[] {
  return requireDivision(code).children.flatMap((child) => [child, ...child.children]).sort(compareCodes);
}

/** The full address of a code in the three languages. Throws a `RangeError` when the code is unknown. */
export function getAddress(code: string): LocalizedName {
  return requireDivision(code).address;
}

/** The full address of a code in one language. Throws a `RangeError` when the code or the language is unknown. */
export function formatAddress(code: string, language: Language): string {
  const address = getAddress(code);
  if (language !== 'ar' && language !== 'en' && language !== 'ku') {
    throw new RangeError(`Unknown language '${show(language)}': use 'ar', 'en' or 'ku'.`);
  }

  return address[language];
}

/** Searches names and aliases in the three languages, tolerating spelling variants and one typo. */
export function searchDivisions(query: string | null | undefined, options?: SearchOptions | null): SearchResult[] {
  const limit = options?.limit ?? DEFAULT_SEARCH_LIMIT;
  const level = options?.level ?? undefined;
  assertLevel(level);
  if (typeof limit !== 'number') {
    throw new RangeError(`limit must be a number, not ${typeof limit}.`);
  }

  const normalized = typeof query === 'string' ? normalize(query) : '';
  if (normalized === '' || !(limit > 0)) {
    return [];
  }

  const results: SearchResult[] = [];
  for (const { division, keys } of getStore().searchEntries) {
    if (level !== undefined && division.level !== level) {
      continue;
    }

    const score = keys.reduce((best, key) => Math.max(best, scoreKey(key, normalized)), 0);
    if (score > 0) {
      results.push({ division, score });
    }
  }

  // The sort is stable, so equal results stay ordered by code.
  return results.sort((a, b) => b.score - a.score || levelRank(a.division) - levelRank(b.division)).slice(0, limit);
}

/**
 * The division whose centre is closest to a point. Approximate near a border:
 * use `locate` from `iraq-admin-divisions-boundaries` for an exact answer.
 */
export function nearestDivision(latitude: number, longitude: number, level?: AdminLevel | null): Division {
  const wanted = level ?? 'subDistrict';
  assertCoordinate('latitude', latitude, 90);
  assertCoordinate('longitude', longitude, 180);
  assertLevel(wanted);
  let nearest: Division | undefined;
  let nearestDistance = Infinity;
  for (const division of getStore().all) {
    if (division.level !== wanted) {
      continue;
    }

    const distance = haversineKm(latitude, longitude, division.latitude, division.longitude);
    if (distance < nearestDistance) {
      nearest = division;
      nearestDistance = distance;
    }
  }

  return nearest!;
}

/** For an error message. `String(value)` itself throws for some objects. */
function show(value: unknown): string {
  return typeof value === 'string' ? value : typeof value;
}

function requireDivision(code: string): Division {
  const division = findDivision(code);
  if (division === null) {
    throw new RangeError(`Unknown Iraqi division code '${show(code)}'.`);
  }

  return division;
}

function assertLevel(level: AdminLevel | undefined): void {
  if (level !== undefined && !LEVELS.includes(level)) {
    throw new RangeError(`Unknown level '${show(level)}': use 'governorate', 'district' or 'subDistrict'.`);
  }
}

function assertCoordinate(name: string, value: number, max: number): void {
  if (typeof value !== 'number' || !(Math.abs(value) <= max)) {
    throw new RangeError(`${name} must be a number between -${max} and ${max}.`);
  }
}

function levelRank(division: Division): number {
  return LEVELS.indexOf(division.level);
}

function scoreKey(key: string, query: string): number {
  if (key === query) {
    return EXACT_SCORE;
  }

  if (key.startsWith(query)) {
    return PREFIX_SCORE;
  }

  if (key.includes(query)) {
    return CONTAINS_SCORE;
  }

  return query.length >= MINIMUM_TYPO_QUERY_LENGTH && isWithinOneEdit(key, query) ? TYPO_SCORE : 0;
}

function isWithinOneEdit(first: string, second: string): boolean {
  const [shorter, longer] = first.length <= second.length ? [first, second] : [second, first];
  if (longer.length - shorter.length > 1) {
    return false;
  }

  let index = 0;
  while (index < shorter.length && shorter[index] === longer[index]) {
    index++;
  }

  return shorter.slice(shorter.length === longer.length ? index + 1 : index) === longer.slice(index + 1);
}

function haversineKm(latitudeA: number, longitudeA: number, latitudeB: number, longitudeB: number): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const sinLatitude = Math.sin(toRadians(latitudeB - latitudeA) / 2);
  const sinLongitude = Math.sin(toRadians(longitudeB - longitudeA) / 2);
  const haversine = sinLatitude ** 2
    + Math.cos(toRadians(latitudeA)) * Math.cos(toRadians(latitudeB)) * sinLongitude ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(haversine)));
}
