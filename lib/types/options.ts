import type { RoundingMode } from "./scaled";

/** Options of the functions that let the caller choose the rounding. */
type RoundingOptions = {
  /** How a result exactly halfway between two integers is rounded. Default `halfAwayFromZero`. */
  mode?: RoundingMode;
};

/** Options of the functions whose amount is in a currency's minor unit. */
type CurrencyOptions = {
  /** Minor-unit digits of the amount's currency (from a currency table). Default 2, the lira's. */
  minorDigits?: number;
};

export type { CurrencyOptions, RoundingOptions };
