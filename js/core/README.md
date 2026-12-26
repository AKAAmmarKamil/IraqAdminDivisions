# iraq-admin-divisions

Iraq's 19 governorates, 175 districts and 442 sub-districts in Arabic, English and Kurdish, with stable codes, tolerant search, hierarchy and address formatting. Offline, no dependencies, ESM and CommonJS, with types.

The same data and the same answers as the [.NET packages](https://github.com/AKAAmmarKamil/IraqAdminDivisions).

```bash
npm install iraq-admin-divisions
```

For GPS point to address lookup, install [`iraq-admin-divisions-boundaries`](https://www.npmjs.com/package/iraq-admin-divisions-boundaries) too.

## Quick start

Store one code per address; the library gives you the rest.

```ts
import { findDivision, formatAddress, isValidCode, searchDivisions } from 'iraq-admin-divisions';

formatAddress('IQG07Q02N02', 'ar');          // ابي غرق، الحلة، بابل
formatAddress('IQG07Q02N02', 'en');          // Abi Gharaq, Al-Hilla, Babil

const area = findDivision('IQG07Q02N02')!;
area.district?.name.ar;                      // الحلة
area.governorate.name.en;                    // Babil

isValidCode('IQG07Q02N02', 'subDistrict');   // true: use it to validate new input
searchDivisions('بغداد')[0]?.division.code;  // IQG08
```

A child's code always starts with its parent's code, so "everything in Baghdad" is `LIKE 'IQG08%'`.

## React: cascading dropdowns

Keep one value, the most specific code chosen.

```tsx
import { findDivision, getGovernorates, type Division } from 'iraq-admin-divisions';

interface Props {
  value: string | null;
  onChange: (code: string | null) => void;
}

export function AddressSelect({ value, onChange }: Props) {
  const selected = findDivision(value);
  const governorate = selected?.governorate ?? null;
  const district = selected?.district ?? null;
  const subDistrict = selected?.level === 'subDistrict' ? selected : null;

  return (
    <div dir="rtl">
      <Level label="المحافظة" options={getGovernorates()} selected={governorate} onSelect={onChange} />
      <Level
        label="القضاء"
        options={governorate?.children ?? []}
        selected={district}
        onSelect={(code) => onChange(code ?? governorate?.code ?? null)}
      />
      <Level
        label="الناحية"
        options={district?.children ?? []}
        selected={subDistrict}
        onSelect={(code) => onChange(code ?? district?.code ?? null)}
      />
    </div>
  );
}

interface LevelProps {
  label: string;
  options: readonly Division[];
  selected: Division | null;
  onSelect: (code: string | null) => void;
}

function Level({ label, options, selected, onSelect }: LevelProps) {
  return (
    <label>
      {label}
      <select
        value={selected?.code ?? ''}
        disabled={options.length === 0}
        onChange={(event) => onSelect(event.target.value || null)}
      >
        <option value="">—</option>
        {options.map((division) => (
          <option key={division.code} value={division.code}>
            {division.name.ar}
          </option>
        ))}
      </select>
    </label>
  );
}
```

For two dropdowns only (governorate, then area), use `governorate.localities`: its districts and sub-districts as one flat list.

A division has links to its parent and children. `JSON.stringify` and `toJSON()` give the plain data without them, which is what to pass to a client component.

## API

| Function | Returns |
|---|---|
| `getGovernorates()` | The 19 governorates |
| `getAllDivisions()` | Every current division |
| `findDivision(code)` | The division (trimmed, any case, deprecated codes too), or `null` |
| `isValidCode(code, level?)` | Is the code current, and of that level |
| `isWithin(code, ancestorCode)` | Is the division the ancestor or under it |
| `getDescendants(code)` | Every current division under it |
| `getAddress(code)` | Full address `{ ar, en, ku }` |
| `formatAddress(code, 'ar' \| 'en' \| 'ku')` | Full address in one language |
| `searchDivisions(query, { limit?, level? })` | `{ division, score }[]`: tolerates Arabic spelling variants, "Al-" and one typo |
| `nearestDivision(lat, lng, level?)` | Nearest division centre (approximate) |

Levels are `'governorate'`, `'district'` and `'subDistrict'`. An unknown code, level or language, or a bad coordinate, throws a `RangeError`; `findDivision`, `isValidCode`, `isWithin` and `searchDivisions` with a bad code or query just return nothing.

## Good to know

- Kurdish is `'ku'` (Sorani). Many Kurdish names are transliterations not yet reviewed by a native speaker: `division.kurdishNameSource` says where each one came from.
- Released codes are never removed. A replaced division is flagged `isDeprecated` and points to `replacedByCode`.

## License

Code: MIT. Data: CC BY-IGO 3.0 (UN OCHA), CC0 (Wikidata) and CC BY 4.0 (aryzonedev/iraq-cities); keep the attribution, see [DATA_LICENSE.md](https://github.com/AKAAmmarKamil/IraqAdminDivisions/blob/main/DATA_LICENSE.md). Not an official UN or OCHA product.
