# Changelog

All notable changes to this package are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and the package follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-22

### Added

- **`Ratio6`**, a plain ratio with six decimals (a price adjustment coefficient, an index): the type,
  `asRatio6`, `ratioOf`, `SCALE.ratio6`, the `ratio6` scale kind and the zod schema `ratio6`. `Ppm`
  counts in percent and `Rate6` is an exchange rate; neither stands for a ratio above one.

## [1.0.0] - 2026-12-12

First release under the `@handijitcom` scope: previously `@handijit/decimal` 0.2.0, unpublished;
API unchanged. The entries are `@handijitcom/decimal` and `@handijitcom/decimal/zod`, with the
same exports, signatures and results as 0.2.0 apart from the fixes below;
[the README's migration table](./README.md#migrating-from-handijitdecimal) lists them.

### Changed

- **Renamed** to `@handijitcom/decimal`. The zod entry imports the core by the new name, so its
  declarations read the branded types from `@handijitcom/decimal`.
- The source follows the house layout (one public unit per module, internal helpers apart); the
  build, its exports and its declarations are the same.
- The development tooling comes from `@handijitcom/config`; the vendored
  `@handijit/program-tools` and its `contract` gate are gone from the package.

### Fixed

- `sum` skipped the holes of a sparse list as if they were zero (`sum([1, , 2])` was `3`); a hole
  is now a `TypeError` naming its index, like `undefined`.
- `allocate` accepted a sparse weight list and returned shares with a hole in the same place; a
  hole is now a `TypeError` naming its index.
- `scaled` from `@handijitcom/decimal/zod` threw a `RangeError` for a scale that is not a whole
  number or not a number (`scaled(1.5)`, `scaled("2")`); it now throws a `TypeError`, as the
  documented error table and every digit count of the core entry do. A whole number outside 0 to
  20 is still a `RangeError`.

### Removed

- The exact fractions (`rational` … `rationalToScaled`) and `roundTogether`, written after 0.2.0
  but never exported or used by any function: dead code.

## [0.2.0] - 2026-11-12

### Fixed

- `allocate` no longer gives a share the opposite sign of the total or piles the rounding drift
  onto one share. It rounded every share half away from zero and handed the whole difference,
  up to half a kuruş per share and either way, to the target share: 0,05 TL in ten instalments
  ended with an instalment of -0,04 TL, and 0,03 TL of discount over six lines made one line a
  surcharge of 0,02 TL. Each share is now its exact part with the fraction dropped, and the kuruş
  left over go one each to the shares that did not divide evenly, largest weight first
  (`largestShare`) or last share first (`lastShare`). Every share is less than one kuruş from its
  exact part, on the total's side of zero, and exact where it divides evenly. Splits whose
  left-over is a single kuruş (the contract's examples among them) are unchanged; others can
  differ: 2,00 TL in three instalments is now 0,66 + 0,67 + 0,67 (was 0,67 + 0,67 + 0,66).

### Added

- `npm run verify` runs the data contract gate (`program-tools verify contract`, from the
  vendored `@handijit/program-tools` 0.5.0), and CI runs it after the build.

## [0.1.0] - 2026-11-12

First release: the scaled integers of the data contract (section 4) and every formula on them,
to replace the multiply-and-round helpers that `domain-cari`, `domain-kasa` and `connect-ebelge`
each wrote for themselves.

### Added

- Branded types `Kurus`, `Qty4`, `Price4`, `Rate6`, `Pct2`, `Ppm` (`ScaledInteger<Kind>`), their
  checks (`asKurus`, `asQty4`, `asPrice4`, `asRate6`, `asPct2`, `asPpm`), `SCALE`,
  `BASE_CURRENCY`, `BASE_MINOR_DIGITS`, `BASE_RATE` and `ScaleInfo`.
- Exact primitives through `BigInt`: `divideRounded`, `mulDiv`, `rescale`, `sum`; rounding half
  away from zero, or half to even (`{ mode: "halfEven" }`) where an outside format asks for it.
- The contract's formulas, rounded once half away from zero: `lineAmount`, `unitPrice`,
  `percentOf`, `ppmOf`, `toBase`, `fromBase`, `convert`, `rateFromAmounts`, for currencies with 0
  to 8 minor digits.
- `allocate` with the `largestShare` and `lastShare` modes, keeping the total to the kuruş.
- Exact decimal text: `toDecimalText`, `parseDecimalText` (with a `rounded` flag for imports),
  `toNumber` and `fromNumber` for spreadsheet cells and outside JSON.
- `@handijit/decimal/zod`: `kurus`, `qty4`, `price4`, `rate6`, `pct2`, `ppm`, `scaled` schemas
  that brand their output and carry their scale in Zod's global registry, and `scaleOf` to read
  it back through wrappers, refinements and pipes. Zod 4.2 or later, an optional peer.

[Unreleased]: https://github.com/handijit/decimal/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/handijit/decimal/releases/tag/v1.0.0
[0.2.0]: https://github.com/handijit/decimal/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/handijit/decimal/releases/tag/v0.1.0
