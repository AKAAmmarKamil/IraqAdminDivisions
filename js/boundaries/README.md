# iraq-admin-divisions-boundaries

GPS point to Iraqi sub-district, district and governorate, offline, using simplified OCHA polygons. The add-on for [`iraq-admin-divisions`](https://www.npmjs.com/package/iraq-admin-divisions); install both.

```bash
npm install iraq-admin-divisions iraq-admin-divisions-boundaries
```

```ts
import { containsPoint, locate } from 'iraq-admin-divisions-boundaries';

const area = locate(33.334, 44.417);        // latitude, longitude: the sub-district, or null outside Iraq
area?.address.ar;
locate(33.334, 44.417, 'governorate');      // or 'district'
containsPoint('IQG08', 33.334, 44.417);     // is this point in Baghdad?
```

`containsPoint` is `IraqBoundaries.Contains` in the .NET package. An unknown code or level, or a bad coordinate, throws a `RangeError`.

## Good to know

- Units added from the 2024 census have no polygon. When some were carved out of the sub-district `locate` returns, they are in its `carvedOut`, and the point may belong to one of them. So the centre of a district can resolve to a district that was split from it.
- A point within about 50 m of a polygon belongs to it, to close the thin gaps of simplified borders.
- The polygons add about 130 kB gzipped to a browser bundle: load the package lazily (`await import(...)`) if only some screens need it.

## License

Code: MIT. Boundaries: UN OCHA COD-AB Iraq, CC BY-IGO 3.0, modified (simplified); keep the attribution, see [DATA_LICENSE.md](https://github.com/AKAAmmarKamil/IraqAdminDivisions/blob/main/DATA_LICENSE.md). Not an official UN or OCHA product.
