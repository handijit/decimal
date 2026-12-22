// The scaled integers of the data contract: every decimal a program stores is a safe integer at a
// declared scale. The brand exists for the type checker only; at run time each is a plain number.

declare const SCALE_KIND: unique symbol;

/** The names of the contract's scaled integer types. */
type ScaleKind =
  "kurus" | "qty4" | "price4" | "rate6" | "pct2" | "ppm" | "ratio6";

/** A safe integer that stands for a decimal at a declared scale. */
type ScaledInteger<Kind extends ScaleKind> = number & {
  readonly [SCALE_KIND]: Kind;
};

/** An amount in the minor unit of its currency: 1.234,56 TL is `123456`, 12,345 g gold `12345`. */
type Kurus = ScaledInteger<"kurus">;

/** A quantity in ten-thousandths of the product's base unit: 2,5 kg is `25000`. */
type Qty4 = ScaledInteger<"qty4">;

/** A unit price or cost in ten-thousandths of its currency: 12,3456 TL is `123456`. */
type Price4 = ScaledInteger<"price4">;

/** An exchange rate, the lira value of one foreign unit, times a million: 34,123456 is `34123456`. */
type Rate6 = ScaledInteger<"rate6">;

/** A percentage in hundredths of a percent: %20 is `2000`, %12,5 is `1250`. */
type Pct2 = ScaledInteger<"pct2">;

/** A fine ratio in parts per million: %1,7925 is `17925`. */
type Ppm = ScaledInteger<"ppm">;

/**
 * A plain ratio times a million: a coefficient, an index, a price adjustment ratio, which may be
 * above one. 1,234567 is `1234567`.
 */
type Ratio6 = ScaledInteger<"ratio6">;

/**
 * A number type without its literal: `allocate(100, …)` gives `number[]`, not `100[]`, and a
 * scaled type stays itself.
 */
type Widened<T extends number> =
  T extends ScaledInteger<infer Kind> ? ScaledInteger<Kind> : number;

/**
 * How a result exactly halfway between two integers is rounded. `halfAwayFromZero` is the
 * contract's rule for every stored value (2,5 → 3, -2,5 → -3); `halfEven` (banker's rounding:
 * 2,5 → 2, 3,5 → 4) is there for an external format whose official specification asks for it.
 */
type RoundingMode = "halfAwayFromZero" | "halfEven";

/** Which share takes the rounding difference of an allocation. */
type AllocationMode = "largestShare" | "lastShare";

/**
 * The scale of a stored column, as a table registry, an export or a screen reads it. An amount's
 * scale is the minor-unit digits of its currency: fixed (`amount_base` is always TRY) or read from
 * a sibling column of the same row (`currency`). Every other kind has a fixed scale; `scaled` is a
 * decimal at a scale the column declares (a custom number field with three decimals).
 */
type ScaleInfo =
  | { readonly kind: "kurus"; readonly currency: string }
  | { readonly kind: "kurus"; readonly currencyField: string }
  | {
      readonly kind: Exclude<ScaleKind, "kurus"> | "scaled";
      readonly scale: number;
    };

export type {
  AllocationMode,
  Kurus,
  Pct2,
  Ppm,
  Price4,
  Qty4,
  Rate6,
  Ratio6,
  RoundingMode,
  ScaledInteger,
  ScaleInfo,
  ScaleKind,
  Widened,
};
