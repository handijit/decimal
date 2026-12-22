# @handijitcom/decimal

[![npm](https://img.shields.io/npm/v/@handijitcom/decimal)](https://www.npmjs.com/package/@handijitcom/decimal)
[![downloads](https://img.shields.io/npm/dm/@handijitcom/decimal)](https://www.npmjs.com/package/@handijitcom/decimal)
[![license](https://img.shields.io/npm/l/@handijitcom/decimal)](./LICENSE)

> Formerly `@handijit/decimal` 0.2.0 (never published to npm). See
> [Migrating from @handijit/decimal](#migrating-from-handijitdecimal).

Fixed-point arithmetic for Han Dijit's desktop programs. Every decimal a program stores, money,
quantities, unit prices, exchange rates and percentages, is a safe integer at a declared scale;
this package holds the types, the one rounding rule and every formula that touches them, so no
package writes its own multiply-and-round again.

- **Branded scaled integers**: `Kurus`, `Qty4`, `Price4`, `Rate6`, `Pct2`, `Ppm`, `Ratio6`. A quantity
  cannot be passed where an amount is expected, and a raw number becomes one only through a check.
- **Exact**: every intermediate product is a `BigInt`, rounded once, on the exact result. A
  result past the safe integer range is a `RangeError`, never a silently rounded double.
- **One rounding rule**: half away from zero (2,5 → 3, −2,5 → −3) for everything stored;
  banker's rounding (half to even) only on the primitives, for an outside format whose
  specification asks for it.
- **The formulas**: a line (`qty × price`), a percentage, parts per million, currency conversion
  for currencies with 0 to 8 minor digits (JPY, KWD and a gram of gold included), the rate behind
  two amounts, and allocation that keeps every kuruş in two explicit modes.
- **Exact decimal text**: machine text in and out (`"1234.50"`, never through a double), the hook
  a program's localised formatting and parsing build on.
- **Zod schemas that carry their scale** (`@handijitcom/decimal/zod`): a table registry, an export
  and a screen read a column's scale from its schema.
- **Zero dependencies.** Zod is an optional peer, needed only by the zod entry.
- **189 tests, 100 % coverage** of statements, branches, functions and lines.
- **Size**: 6.49 kB gzip for the core entry as shipped (unminified ESM, with comments), 1.81 kB
  for `zod`.

## Table of contents

- [Requirements](#requirements)
- [Installation](#installation)
- [Quick start](#quick-start)
- [When to use it](#when-to-use-it)
- [The scaled types](#the-scaled-types)
- [Rounding](#rounding)
- [API reference](#api-reference)
- [Guides](#guides)
- [Errors](#errors)
- [Bundle size](#bundle-size)
- [TypeScript](#typescript)
- [FAQ](#faq)
- [Replacing hand-written helpers](#replacing-hand-written-helpers)
- [Migrating from @handijit/decimal](#migrating-from-handijitdecimal)
- [Contributing](#contributing)
- [Releasing](#releasing)
- [License](#license)

## Requirements

- Node.js 24 or later, Electron's main process, a renderer, a browser or a worker: the core entry
  uses nothing but the language and `BigInt`.
- Zod 4.2 or later for `@handijitcom/decimal/zod`. From 4.2 Zod keeps its global registry on
  `globalThis`, so a schema's scale is found even when two copies of Zod are loaded.

| Entry                      | Needs      |
| -------------------------- | ---------- |
| `@handijitcom/decimal`     | nothing    |
| `@handijitcom/decimal/zod` | `zod` 4.2+ |

## Installation

```sh
npm install @handijitcom/decimal
# or
yarn add @handijitcom/decimal
# or
pnpm add @handijitcom/decimal

# the schemas need Zod as well
npm install zod
```

## Quick start

```ts
import {
  asPct2,
  asPrice4,
  asQty4,
  lineAmount,
  percentOf,
  sum,
  toDecimalText,
} from "@handijitcom/decimal";

// 2,5 kg at 12,3456 TL is 30,864 TL, rounded once: 30,86 TL.
const net = lineAmount(asQty4(25_000), asPrice4(123_456)); // 3086
const vat = percentOf(net, asPct2(2000)); // 617, %20
const gross = sum([net, vat]); // 3703
toDecimalText(gross, 2, { minFractionDigits: 2 }); // "37.03"
```

A record's schema validates, brands and declares the scale in one place:

```ts
import { lineAmount } from "@handijitcom/decimal";
import { kurus, price4, qty4, rate6, scaleOf } from "@handijitcom/decimal/zod";
import { z } from "zod";

const line = z.object({
  qty: qty4({ min: 1 }),
  price: price4({ min: 0 }),
  amount: kurus(), // scale: the minor digits of the row's `currency`
  currency: z.string(),
  rate: rate6().nullable(),
});

const parsed = line.parse(row); // parsed.qty is a Qty4, parsed.amount a Kurus
lineAmount(parsed.qty, parsed.price) === parsed.amount;

scaleOf(line.shape.amount); // { kind: "kurus", currencyField: "currency" }
scaleOf(line.shape.rate); // { kind: "rate6", scale: 6 }
```

## When to use it

Use it wherever a program stores or computes money, quantities, prices, rates or percentages:
documents, cash and account movements, imports and exports, invoices. The values stay plain
numbers (SQLite `INTEGER`, JSON, CSV), so nothing is converted at a boundary.

Do not use it for measurements that are not stored at a fixed scale (a sensor reading, a chart
coordinate) or for arbitrary-precision science: every result is a safe integer, and a value
past 2⁵³ − 1 at its scale is a `RangeError` by design.

## The scaled types

| Type     | What                                                   | Scale                            | Example                                    |
| -------- | ------------------------------------------------------ | -------------------------------- | ------------------------------------------ |
| `Kurus`  | An amount, in the minor unit of its currency           | the currency's minor digits `d`  | 1.234,56 TL → `123456`; 12,345 g → `12345` |
| `Qty4`   | A quantity, in ten-thousandths of the base unit        | 4                                | 2,5 kg → `25000`; 3 pieces → `30000`       |
| `Price4` | A unit price or cost, in ten-thousandths of a currency | 4                                | 12,3456 TL → `123456`                      |
| `Rate6`  | An exchange rate: one foreign unit in lira             | 6                                | 34,123456 → `34123456`                     |
| `Pct2`   | A percentage (VAT, discount, withholding, increase)    | 2 (in percent)                   | %20 → `2000`; %12,5 → `1250`               |
| `Ppm`    | A fine ratio (POS commission, a threshold)             | parts per million (4 in percent) | %1,7925 → `17925`                          |
| `Ratio6` | A plain ratio (a coefficient, an index), above 1 too   | 6                                | 1,234567 → `1234567`                       |

At run time each is a plain number; the brand exists for the type checker only. `SCALE` holds the
fixed scales (`{ qty4: 4, price4: 4, rate6: 6, pct2: 2, ppm: 4, ratio6: 6 }`), counted from the unit a value
is shown in. An amount's minor digits come from the program's currency table (TRY, USD, EUR 2;
JPY 0; KWD 3; a gram of gold 3); every function that takes an amount takes them as
`minorDigits`, 2 (the lira's) by default.

The base currency is always the lira: `BASE_CURRENCY` is `"TRY"`, `BASE_MINOR_DIGITS` is 2 and
`BASE_RATE` (one lira in lira) is `1000000`.

## Rounding

Every formula rounds once, on its exact result, **half away from zero**: 2,5 → 3, −2,5 → −3,
0,135 TL → 0,14 TL, −0,135 TL → −0,14 TL. The formulas (`lineAmount`, `unitPrice`, `percentOf`,
`ppmOf`, `ratioOf`, `toBase`, `fromBase`, `convert`, `rateFromAmounts`, `allocate`) always do; they take no
mode, so a stored value cannot be rounded another way by mistake.

The primitives (`divideRounded`, `mulDiv`, `rescale`, `parseDecimalText`, `fromNumber`) take
`{ mode: "halfEven" }` as well, banker's rounding (2,5 → 2, 3,5 → 4, −2,5 → −2), for an outside
format whose official specification asks for it. A mode they do not know is a `RangeError`: a
misspelt mode must not round the other way silently.

```ts
mulDiv(5, 1, 2); // 3
mulDiv(5, 1, 2, { mode: "halfEven" }); // 2
```

## API reference

### Types (`@handijitcom/decimal`)

- `Kurus`, `Qty4`, `Price4`, `Rate6`, `Pct2`, `Ppm`, `Ratio6`, and `ScaledInteger<Kind>` behind them;
  `ScaleKind` is the union of their names.
- `RoundingMode`: `"halfAwayFromZero" | "halfEven"`. `AllocationMode`: `"largestShare" | "lastShare"`.
- `ScaleInfo`: a column's scale, `{ kind: "kurus", currencyField }`, `{ kind: "kurus", currency }`
  or `{ kind, scale }` for the fixed kinds and `"scaled"`.
- Options: `RoundingOptions` (`mode`), `CurrencyOptions` (`minorDigits`), `ConvertOptions`,
  `DecimalTextOptions` (`minFractionDigits`); the result type `ParsedDecimal` (`value`, `rounded`).

### Constants

| Constant            | Value                                                                  |
| ------------------- | ---------------------------------------------------------------------- |
| `SCALE`             | `{ qty4: 4, price4: 4, rate6: 6, pct2: 2, ppm: 4, ratio6: 6 }`, frozen |
| `BASE_CURRENCY`     | `"TRY"`                                                                |
| `BASE_MINOR_DIGITS` | `2`                                                                    |
| `BASE_RATE`         | `1000000` (a `Rate6`: one lira per lira)                               |

### Checks

`asKurus`, `asQty4`, `asPrice4`, `asRate6`, `asPct2`, `asPpm`, `asRatio6` `(value: number)`: the value as the
type, or a `TypeError` when it is not a safe integer. `-0` becomes `0`.

### Arithmetic

| Function                                                           | Result                                                             |
| ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `divideRounded(numerator: bigint, denominator: bigint, { mode }?)` | `bigint` quotient, rounded                                         |
| `mulDiv(a, b, divisor, { mode }?)`                                 | `a × b ÷ divisor`, rounded once, through `BigInt`                  |
| `rescale(value, fromScale, toScale, { mode }?)`                    | the value at another scale (0–20); fewer digits are rounded        |
| `sum(values)`                                                      | the total, in the values' type; a `RangeError` past the safe range |

### Formulas

| Function                                                                                   | Formula                                                   |
| ------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| `lineAmount(qty: Qty4, price: Price4, { minorDigits }?)` → `Kurus`                         | `round(qty × price × 10^d / 10⁸)`                         |
| `unitPrice(amount: Kurus, qty: Qty4, { minorDigits }?)` → `Price4`                         | `round(amount × 10⁸ / (qty × 10^d))`                      |
| `percentOf(value: Kurus \| Price4, rate: Pct2)` → same type                                | `round(value × pct2 / 10⁴)`                               |
| `ppmOf(value: Kurus \| Price4, rate: Ppm)` → same type                                     | `round(value × ppm / 10⁶)`                                |
| `ratioOf(value: Kurus \| Price4, ratio: Ratio6)` → same type                               | `round(value × ratio / 10⁶)`                              |
| `toBase(amount: Kurus, rate: Rate6, { minorDigits }?)` → lira `Kurus`                      | `round(amount × rate × 10² / 10^(6 + d))`                 |
| `fromBase(amountBase: Kurus, rate: Rate6, { minorDigits }?)` → `Kurus`                     | `round(amountBase × 10^(6 + d) / (rate × 10²))`           |
| `convert(amount: Kurus, { fromRate, toRate, fromMinorDigits?, toMinorDigits? })` → `Kurus` | `round(amount × fromRate × 10^toD / (toRate × 10^fromD))` |
| `rateFromAmounts(amountBase: Kurus, amount: Kurus, { minorDigits }?)` → `Rate6`            | `round(amountBase × 10^(6 + d) / (amount × 10²))`         |
| `allocate(total, weights, mode)` → shares                                                  | in proportion to `weights`, adding up to `total`          |

`allocate` drops each share's fraction (towards zero) and hands the kuruş left over, one each,
to the shares that did not divide evenly, in the order the mode names: `largestShare`, the largest
weight first and the first of equals before the others (a discount at the bottom of a document
spread over its lines), or `lastShare`, the last share first (an instalment plan). Every share is
less than one kuruş from its exact part and never on the other side of zero from the total, and a
share that divides evenly stays exact: 0,05 TL in ten instalments is five of 0,00 and five of
0,01, never an instalment of -0,04. A single left-over kuruş, the usual case, goes to the largest
or the last share. The caller names the mode in every call. Weights are safe integers, none below
zero and not all zero.

```ts
toBase(asKurus(100_000), asRate6(34_123_456)); // 3412346: 1.000,00 USD is 34.123,46 TL
toBase(asKurus(12_345), asRate6(3_050_000_000), { minorDigits: 3 }); // 3765225: 12,345 g gold
convert(asKurus(340_000), { fromRate: BASE_RATE, toRate: asRate6(34_000_000) }); // 10000: 100,00 USD
rateFromAmounts(asKurus(4_000_000), asKurus(100_000)); // 40000000
ppmOf(asKurus(100_000), asPpm(17_925)); // 1793: %1,7925 of 1.000,00 TL
ratioOf(asKurus(100_000), asRatio6(1_234_567)); // 123457: 1.000,00 TL times 1,234567
allocate(asKurus(100_000), [1, 1, 1], "lastShare"); // [33333, 33333, 33334]
allocate(asKurus(1000), [5000, 3000, 2000], "largestShare"); // [500, 300, 200]
allocate(asKurus(200), [1, 1, 1], "lastShare"); // [66, 67, 67]
```

### Decimal text

| Function                                              | Result                                                                                        |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `toDecimalText(value, scale, { minFractionDigits }?)` | machine text: `123456` at 2 → `"1234.56"`; trailing zeros dropped down to `minFractionDigits` |
| `parseDecimalText(text, scale, { mode }?)`            | `{ value, rounded }`, or `null` for text that is not a decimal or is past the safe range      |
| `toNumber(value, scale)`                              | the nearest double, through the exact text (a spreadsheet cell)                               |
| `fromNumber(value, scale, { mode }?)`                 | a double from outside, read from its shortest decimal form (`0.1` is one tenth)               |

Machine text is an optional sign, digits and an optional point with a fraction: `"12.5"`,
`"-0.125"`, `"+3"`, `".5"`, `"5."`. No exponent, no grouping, no comma; Turkish input is
normalised to it first (see the guides). Digits past the scale are rounded, and `rounded` says so.

### Schemas (`@handijitcom/decimal/zod`)

| Function                                                              | Schema                                                                                                                                 |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `kurus({ currencyField?, currency?, min?, max? })`                    | an amount; its scale from the row's `currencyField` (default `"currency"`) or a fixed `currency` (`"TRY"` for `amount_base`), not both |
| `qty4({ min?, max? })`, `price4(…)`, `pct2(…)`, `ppm(…)`, `ratio6(…)` | the fixed-scale kinds                                                                                                                  |
| `rate6({ min?, max? })`                                               | a rate; `min` defaults to 1, since a rate is above zero                                                                                |
| `scaled(scale, { min?, max? })`                                       | a decimal at a scale the column declares, 0 to 20 (a custom number field)                                                              |
| `scaleOf(schema)`                                                     | the `ScaleInfo` of a schema made here, or `undefined`                                                                                  |

Each schema is a Zod 4 `int()` (a safe integer; NaN, the infinities and fractions fail) whose
output is the branded type (`ScaledSchema<T>`, a `z.ZodType<T, number>`). Bounds are in the
schema's own scale. The scale is kept in Zod's global registry under `handijitDecimal`, so
`z.toJSONSchema` writes it out, and `scaleOf` finds it through `optional`, `nullable`, `default`,
`readonly`, `catch`, refinements, descriptions and a pipe's output. A `transform` makes a new
value, so `scaleOf` of a transformed schema is `undefined`. The options types are
`ScaledSchemaOptions` (`min`, `max`) and `KurusSchemaOptions`.

## Guides

### The formatting hook

Display text is the job of the program's formatting layer; it builds on `rescale` and
`toDecimalText`, so no formatter rounds or splits digits on its own:

```ts
const formatScaled = (
  value,
  scale,
  { minDecimals = 0, maxDecimals = scale } = {}
) => {
  const text = toDecimalText(rescale(value, scale, maxDecimals), maxDecimals, {
    minFractionDigits: minDecimals,
  });
  const [whole = "", fraction] = text.split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return fraction === undefined ? grouped : `${grouped},${fraction}`;
};

formatScaled(23_457, SCALE.qty4, { maxDecimals: 3 }); // "2,346": a kilogram shows 3 decimals
formatScaled(30_000, SCALE.qty4, { maxDecimals: 0 }); // "3": a piece shows none
formatScaled(1_234_500, SCALE.price4, { minDecimals: 2, maxDecimals: 4 }); // "123,45"
```

### The parsing hook

A screen's Turkish input becomes machine text, then a scaled integer, never a double:

```ts
const parseDecimal = (input, scale) => {
  const machine = input.trim().replaceAll(".", "").replace(",", ".");
  return parseDecimalText(machine, scale)?.value ?? null;
};

parseDecimal("12,5", 4); // 125000
parseDecimal("1.250", 4); // 12500000: the point groups thousands
parseDecimal("12,5,1", 4); // null
```

### An import that warns when it rounds

```ts
parseDecimalText("12.34567", SCALE.price4); // { value: 123457, rounded: true }
```

The import keeps the value and lists the row under "rounded" in its dry-run report.

### A spreadsheet cell, a UBL amount

```ts
toNumber(123_456, 2); // 1234.56, a real number for the cell; its format comes from the scale
toDecimalText(lineAmount(asQty4(30_000), asPrice4(450)), 2, {
  minFractionDigits: 2,
}); // "0.14"
toDecimalText(asQty4(25_000), SCALE.qty4); // "2.5", an InvoicedQuantity
parseDecimalText("1234.50", 2)?.value; // 123450, a received invoice's total
```

## Errors

| Case                                                                                     | Behaviour                                                 |
| ---------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| An argument that is not a safe integer (a fraction, NaN, a string, a value past 2⁵³ − 1) | `TypeError` naming the function and the argument          |
| A list with a hole (`[1, , 2]`) where values or weights are expected                     | `TypeError` naming the missing index                      |
| A digit count outside its range (`minorDigits` 0–8, a scale 0–20) or a fractional one    | `RangeError` (`TypeError` for a fraction or a non-number) |
| A zero divisor, quantity or foreign amount; a rate not above zero; an unknown mode       | `RangeError`                                              |
| A result past the safe integer range                                                     | `RangeError` with the exact result in the message         |
| Text that is not a decimal, or is past the safe range                                    | `parseDecimalText` returns `null`                         |

Errors are programmer errors: a value from a user or a file is checked (by a schema,
`parseDecimalText`) before it reaches the arithmetic.

## Bundle size

Measured by `npm run size` on the unminified builds (Node 26):

| File              | Raw      | Gzip    | Brotli  |
| ----------------- | -------- | ------- | ------- |
| `build/index.mjs` | 21.55 kB | 6.49 kB | 5.64 kB |
| `build/index.cjs` | 22.12 kB | 6.58 kB | 5.74 kB |
| `build/zod.mjs`   | 4.70 kB  | 1.81 kB | 1.51 kB |
| `build/zod.cjs`   | 4.91 kB  | 1.86 kB | 1.55 kB |

The gzip budgets are 7 kB for the core entry and 2 kB for the zod entry; `npm run verify` fails
past them. The package has no module-level state and declares `"sideEffects": false`, so a
bundler drops what a program does not import.

| Use        | Entry                                                                                 |
| ---------- | ------------------------------------------------------------------------------------- |
| ES module  | `import { lineAmount } from "@handijitcom/decimal"` → `build/index.mjs`               |
| CommonJS   | `require("@handijitcom/decimal")` → `build/index.cjs`                                 |
| TypeScript | `build/index.d.mts` (ES module) and `build/index.d.ts` (CommonJS), the same for `zod` |
| Schemas    | `@handijitcom/decimal/zod` → `build/zod.mjs` / `build/zod.cjs`                        |

## TypeScript

The types ship with the package, one bundled declaration per entry, for bundler, Node CommonJS
and Node ES module resolution. The zod entry imports the core by its published name, in its code
and in its declarations, so a `Kurus` parsed by a schema is the `Kurus` the arithmetic takes and
an app that uses both entries loads one copy of the core.

`allocate` and `sum` keep a scaled type (`Kurus[]` adds up to a `Kurus`) and widen a raw literal
(`sum([1, 2])` is a `number`).

## FAQ

**Why integers and not a decimal library?** Stored values are integers at a declared scale
(SQLite `INTEGER`, JSON numbers, CSV cells); a decimal object would be converted at every
boundary. `BigInt` covers the intermediate products, and the results fit a double exactly.

**Why does `lineAmount` not take a rounding mode?** The contract rounds every stored value one
way. Banker's rounding is on the primitives, where an outside format can ask for it explicitly.

**Why is `minorDigits` a parameter and not looked up?** This package has no dependencies and no
currency table. The caller passes the digits of the amount's currency; the default, 2, is the
lira's.

**Why does `percentOf` round a VAT on a document line, and not the total?** It rounds what it is
given. Which amounts a document rounds, line by line or by rate, is the tax rule's decision.

## Replacing hand-written helpers

Programs that kept their own copies of these helpers map them one to one:

| Hand-written helper                              | Here                                                          |
| ------------------------------------------------ | ------------------------------------------------------------- |
| `RATE_SCALE`                                     | `BASE_RATE` (`10 ** SCALE.rate6`)                             |
| `toBaseAmount(amount, rate, { decimals })`       | `toBase(amount, rate, { minorDigits })`                       |
| `divideRounded`                                  | `divideRounded`                                               |
| `parseRate(text)`                                | `parseDecimalText(text, SCALE.rate6)`, after the parsing hook |
| `mulDiv`, `toBase`, `rateFromAmounts`            | `mulDiv`, `toBase`, `rateFromAmounts`                         |
| `commissionOf(gross, ppm)`                       | `ppmOf(gross, ppm)`                                           |
| `lineAmount(quantityMilli, price)`               | `lineAmount(qty4, price4)`                                    |
| `percentOf(hundredths, percent)`                 | `percentOf(amount, pct2)`                                     |
| `formatHundredths(amount)`                       | `toDecimalText(amount, 2, { minFractionDigits: 2 })`          |
| `decimalToHundredths(text)`                      | `parseDecimalText(text, 2)?.value ?? null`                    |
| `decimalToMilli(text)`, `isFinerThanMilli(text)` | `parseDecimalText(text, SCALE.qty4)` and its `rounded`        |
| `milliToDecimal(milli)`                          | `toDecimalText(qty4, SCALE.qty4)`                             |
| `formatRate`, `formatPpm`, `formatAmount`        | the program's formatters, on the formatting hook              |

## Migrating from @handijit/decimal

`@handijit/decimal` 0.2.0 was never published to npm; this is the same API under the
`@handijitcom` scope. Change the imports and the dependency:

| `@handijit/decimal` 0.2.0                         | `@handijitcom/decimal` 1.0.0                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------ |
| `import … from "@handijit/decimal"`               | `import … from "@handijitcom/decimal"`                                   |
| `import … from "@handijit/decimal/zod"`           | `import … from "@handijitcom/decimal/zod"`                               |
| `sum([1, , 2])` → `3` (the hole skipped)          | `TypeError`: `sum: values[1] must be a safe integer, received undefined` |
| `allocate(100, [1, , 1], …)` → `[50, <hole>, 50]` | `TypeError`: `allocate: weights[1] must be a safe integer, …`            |
| `scaled(1.5)`, `scaled("2")` → `RangeError`       | `TypeError` (a whole number out of range is still a `RangeError`)        |

Every other input gives the same result, value for value and error for error.

## Contributing

```sh
npm install
npm run verify       # lint + Prettier, typecheck, tests with coverage, build, build checks, size, publint + attw, tarball smoke test
npm run test:smoke   # the smoke test alone: installs the packed tarball in a temporary project (needs the network)
```

The ESLint, Prettier, TypeScript and Vitest settings come from
[`@handijitcom/config`](https://github.com/handijit/config)'s library presets; `eslint.config.mjs`
adds the entry layering (the core entry imports neither Zod nor the zod entry; the zod entry
reaches the core only through `@handijitcom/decimal`). CI runs the gate on Node 24 (the engines
floor) and 26 (the Active LTS).

The 179 tests run in Node; coverage must stay at 100 %. Each module has its own test file,
`index.test.ts` and `zod.test.ts` pin each entry's exports, `types.test.ts` the type surface,
`regression.test.ts` the fixed bugs and `readme.test.ts` the examples of this README.
`scripts/verify-build.mjs` checks that each built entry imports only what its consumers have,
that ES modules and CommonJS export the same names, and that every path `package.json` promises
exists.

## Releasing

1. Add the version's section to `CHANGELOG.md`.
2. Bump `version` in `package.json`.
3. Push to `master`. The publish workflow runs every gate and the tarball smoke test, publishes
   with provenance using the repository's npm token (`NPM_ACCESS_TOKEN`), tags `v<version>` and
   creates the GitHub Release from the changelog section. A push without a version bump publishes
   nothing.

## License

[MIT](./LICENSE)
