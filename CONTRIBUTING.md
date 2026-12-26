# Contributing

## Build and test

```bash
dotnet build IraqAdminDivisions.slnx -c Release
dotnet test IraqAdminDivisions.slnx -c Release
```

## JavaScript packages (`js/`)

```bash
cd js
npm ci
npm run build   # also generates the TypeScript data from data/
npm test
```

`conformance/` holds what .NET answers, and both sides are tested against it. After a change of data or behaviour, rewrite it and review the diff:

```bash
UPDATE_CONFORMANCE=1 dotnet test IraqAdminDivisions.slnx -c Release
```

Releasing to npm is manual and separate from the `v*` tags, which publish to NuGet only:

- Release both packages together with the same version. A data change bumps the minor version, and the `iraq-admin-divisions` range in `js/boundaries/package.json` moves with it (`~x.y.0`).
- From `js/`: `npm publish -w core`, then `npm publish -w boundaries`.

## Regenerate the data

```bash
dotnet run --project tools/IraqAdminDivisions.Builder -- --refresh
```

This downloads Wikidata, reads the OCHA files committed in `data/sources/ocha-cod-ab/` (see its `SOURCE.md`), rewrites `data/divisions.json`, `data/exports/` and `reports/build-report.md`.
Run the tests afterwards; the code-stability snapshot test fails if a published code disappears.

The committed `data/divisions.json` counts as released: the builder keeps every name and alias in it (a changed name becomes an alias), keeps its Kurdish names unless `corrections.tsv` changes them, never drops an id to null, and fails if a code is missing. A source alias that is not a name goes in `data/overrides/excluded-aliases.tsv`; it stops new aliases only.

## Data pull requests

- Never edit `data/` by hand for a bulk change; change the Builder and rerun it.
- A single-name fix (for example a Kurdish name) is welcome as an issue (use the "Data correction" template) or a PR.
  It must cite a source: an official publication, a government page, or a Wikidata item.
- Names from OpenStreetMap or GADM are not accepted because of their licenses.
- Reviewers check: the source, that the code is unchanged, and that tests pass. Codes are never removed or reused;
  use `IsDeprecated` and `ReplacedBy` instead.
