import { json } from './generated/divisions.js';
import { normalize } from './normalize.js';
import type { AdminLevel, Division, DivisionData, KurdishNameSource, Language, LocalizedName } from './types.js';

export const LEVELS: readonly AdminLevel[] = ['governorate', 'district', 'subDistrict'];
const KURDISH_SOURCES: readonly KurdishNameSource[] = ['wikidata', 'dataset', 'transliterated', 'manual'];
const SEPARATORS: Readonly<Record<Language, string>> = { ar: '\u060C ', en: ', ', ku: '\u060C ' };
const NONE: readonly Division[] = Object.freeze([]);

type Flag = 0 | 1;

// The field order is set by scripts/build-data.mjs.
type DivisionRow = [
  code: string, level: number, parentCode: string | null, ar: string, en: string, ku: string, aliases: string[],
  latitude: number, longitude: number, areaSqKm: number, wikidataId: string | null, isoCode: string | null,
  kurdishSource: number, kurdishDataset: string | null, isDistrictCentre: Flag, isDeprecated: Flag,
  replacedBy: string | null, ochaCode: string | null, hasBoundary: Flag, carvedFrom: string | null,
];

interface Links {
  parent: Division | null;
  children: readonly Division[];
  localities: readonly Division[];
  carvedFrom: Division | null;
  carvedOut: readonly Division[];
}

export interface SearchEntry {
  readonly division: Division;
  readonly keys: readonly string[];
}

export interface Store {
  readonly byCode: ReadonlyMap<string, Division>;
  readonly all: readonly Division[];
  readonly governorates: readonly Division[];
  readonly searchEntries: readonly SearchEntry[];
}

// The links are kept off the object, so JSON.stringify and deep-equality checks never meet the parent/child cycle.
const linksOf = new WeakMap<object, Links>();

class DivisionNode implements Division {
  declare readonly code: string;
  declare readonly level: AdminLevel;
  declare readonly parentCode: string | null;
  declare readonly name: LocalizedName;
  declare readonly address: LocalizedName;
  declare readonly aliases: readonly string[];
  declare readonly latitude: number;
  declare readonly longitude: number;
  declare readonly areaSqKm: number;
  declare readonly wikidataId: string | null;
  declare readonly isoCode: string | null;
  declare readonly ochaCode: string | null;
  declare readonly kurdishNameSource: KurdishNameSource;
  declare readonly kurdishNameDataset: string | null;
  declare readonly isDistrictCentre: boolean;
  declare readonly isDeprecated: boolean;
  declare readonly replacedByCode: string | null;
  declare readonly hasBoundary: boolean;
  declare readonly carvedFromCode: string | null;

  constructor(data: DivisionData, parent: Division | null) {
    Object.assign(this, data);
    linksOf.set(this, { parent, children: NONE, localities: NONE, carvedFrom: null, carvedOut: NONE });
    Object.freeze(this);
  }

  get parent(): Division | null {
    return linksFor(this).parent;
  }

  get governorate(): Division {
    return this.parent?.governorate ?? this;
  }

  get district(): Division | null {
    return this.level === 'district' ? this : this.parent;
  }

  get children(): readonly Division[] {
    return linksFor(this).children;
  }

  get localities(): readonly Division[] {
    return linksFor(this).localities;
  }

  get carvedFrom(): Division | null {
    return linksFor(this).carvedFrom;
  }

  get carvedOut(): readonly Division[] {
    return linksFor(this).carvedOut;
  }

  toJSON(): DivisionData {
    return { ...this };
  }

  /** For example `Basrah (IQG02)`, like .NET. */
  toString(): string {
    return `${this.name.en} (${this.code})`;
  }
}

function linksFor(division: Division): Links {
  return linksOf.get(division)!;
}

let store: Store | undefined;

/** Parses the data on first use, so importing the package costs nothing. */
export function getStore(): Store {
  return (store ??= load(JSON.parse(json) as DivisionRow[]));
}

export function compareCodes(first: Division, second: Division): number {
  return first.code < second.code ? -1 : first.code > second.code ? 1 : 0;
}

function load(rows: DivisionRow[]): Store {
  const byCode = new Map<string, Division>();
  // Parents first: an address is built from the parent's address.
  for (const row of [...rows].sort((a, b) => a[1] - b[1])) {
    const parent = row[2] === null ? null : byCode.get(row[2])!;
    byCode.set(row[0], new DivisionNode(toData(row, parent), parent));
  }

  const sorted = [...byCode.values()].sort(compareCodes);
  linkChildren(sorted);
  linkCarvedUnits(sorted, byCode);

  const all = Object.freeze(sorted.filter((division) => !division.isDeprecated));
  const governorates = Object.freeze(all.filter((division) => division.level === 'governorate'));
  for (const governorate of governorates) {
    linksFor(governorate).localities = buildLocalities(governorate);
  }

  return { byCode, all, governorates, searchEntries: all.map((division) => ({ division, keys: searchKeys(division) })) };
}

function toData(row: DivisionRow, parent: Division | null): DivisionData {
  const [code, level, parentCode, ar, en, ku, aliases, latitude, longitude, areaSqKm, wikidataId, isoCode,
    kurdishSource, kurdishNameDataset, isDistrictCentre, isDeprecated, replacedByCode, ochaCode, hasBoundary,
    carvedFromCode] = row;
  const name = Object.freeze({ ar, en, ku });
  return {
    code, level: LEVELS[level]!, parentCode, name, address: parent === null ? name : joinAddress(name, parent.address),
    aliases: Object.freeze(aliases), latitude, longitude, areaSqKm, wikidataId, isoCode, ochaCode,
    kurdishNameSource: KURDISH_SOURCES[kurdishSource]!, kurdishNameDataset,
    isDistrictCentre: isDistrictCentre === 1, isDeprecated: isDeprecated === 1, replacedByCode,
    hasBoundary: hasBoundary === 1, carvedFromCode,
  };
}

function joinAddress(name: LocalizedName, parent: LocalizedName): LocalizedName {
  return Object.freeze({
    ar: name.ar + SEPARATORS.ar + parent.ar,
    en: name.en + SEPARATORS.en + parent.en,
    ku: name.ku + SEPARATORS.ku + parent.ku,
  });
}

function linkChildren(divisions: readonly Division[]): void {
  // A deprecated division keeps its historical parent, but a current parent does not list it.
  const linked = divisions.filter((division) => division.parent?.isDeprecated === division.isDeprecated);
  for (const [parent, children] of groupBy(linked, (division) => division.parent!)) {
    linksFor(parent).children = Object.freeze(children);
  }
}

function linkCarvedUnits(divisions: readonly Division[], byCode: ReadonlyMap<string, Division>): void {
  const carved = divisions.filter((division) => division.carvedFromCode !== null);
  for (const division of carved) {
    linksFor(division).carvedFrom = byCode.get(division.carvedFromCode!)!;
  }

  const listed = carved.filter((division) => !division.isDeprecated && division.level === 'subDistrict');
  for (const [source, units] of groupBy(listed, (division) => division.carvedFrom!)) {
    linksFor(source).carvedOut = Object.freeze(units);
  }
}

function groupBy(divisions: readonly Division[], key: (division: Division) => Division): Map<Division, Division[]> {
  const groups = new Map<Division, Division[]>();
  for (const division of divisions) {
    const group = groups.get(key(division));
    if (group) {
      group.push(division);
    } else {
      groups.set(key(division), [division]);
    }
  }

  return groups;
}

function buildLocalities(governorate: Division): readonly Division[] {
  const localities = governorate.children.flatMap(
    (district) => [district, ...district.children.filter((child) => !child.isDistrictCentre)],
  );
  return Object.freeze(localities.sort(compareCodes));
}

function searchKeys(division: Division): string[] {
  const { ar, en, ku } = division.name;
  return [...new Set([ar, en, ku, ...division.aliases].map(normalize))].filter((key) => key !== '');
}
