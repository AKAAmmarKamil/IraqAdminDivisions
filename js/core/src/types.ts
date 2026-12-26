/** The level of an administrative division: muhafazah, qada or nahiyah. */
export type AdminLevel = 'governorate' | 'district' | 'subDistrict';

/** Arabic, English or Kurdish (Sorani). */
export type Language = 'ar' | 'en' | 'ku';

/** Where a Kurdish name came from. `transliterated` names have not been reviewed by a native speaker. */
export type KurdishNameSource = 'wikidata' | 'dataset' | 'transliterated' | 'manual';

/** A name or an address in the three languages. */
export type LocalizedName = Readonly<Record<Language, string>>;

/** The plain data of a division: what `JSON.stringify(division)` contains. */
export interface DivisionData {
  /** The stable hierarchical code to store, for example `IQG07Q02N02`. */
  readonly code: string;
  readonly level: AdminLevel;
  readonly parentCode: string | null;
  readonly name: LocalizedName;
  /** The full address, from the division up to its governorate. */
  readonly address: LocalizedName;
  readonly aliases: readonly string[];
  /** Latitude of the centre, in degrees. */
  readonly latitude: number;
  /** Longitude of the centre, in degrees. */
  readonly longitude: number;
  /** 0 when the division has no boundary of its own. */
  readonly areaSqKm: number;
  readonly wikidataId: string | null;
  /** ISO 3166-2 code of a governorate, for example `IQ-BG`. */
  readonly isoCode: string | null;
  /** The original OCHA P-code, or `null` for a division OCHA does not list. */
  readonly ochaCode: string | null;
  readonly kurdishNameSource: KurdishNameSource;
  /** The dataset that supplied the Kurdish name, when the source is `dataset`. */
  readonly kurdishNameDataset: string | null;
  /** Whether this is the "Markaz X" sub-district of its district. */
  readonly isDistrictCentre: boolean;
  readonly isDeprecated: boolean;
  /** The code that replaces a deprecated division. */
  readonly replacedByCode: string | null;
  /** Whether the division has its own polygon in `iraq-admin-divisions-boundaries`. */
  readonly hasBoundary: boolean;
  /** The OCHA sub-district this unit was taken from, for a unit without a boundary. */
  readonly carvedFromCode: string | null;
}

/** An Iraqi governorate, district or sub-district, linked to its parent and children. */
export interface Division extends DivisionData {
  readonly parent: Division | null;
  /** The division itself for a governorate. */
  readonly governorate: Division;
  /** The division itself for a district, `null` for a governorate. */
  readonly district: Division | null;
  /** Direct children, ordered by code. */
  readonly children: readonly Division[];
  /** For a governorate: its districts and sub-districts as one flat list, without the "Markaz X" duplicates. */
  readonly localities: readonly Division[];
  readonly carvedFrom: Division | null;
  /** Units without a boundary that were taken from this sub-district. */
  readonly carvedOut: readonly Division[];
  /** A plain copy without the links, safe to serialize or pass to a React client component. */
  toJSON(): DivisionData;
}

export interface SearchResult {
  readonly division: Division;
  /** 100 exact, 80 prefix, 60 contains, 40 one typo. */
  readonly score: number;
}
