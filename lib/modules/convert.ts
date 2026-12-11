import {
  minorDigits as checkMinorDigits,
  positiveBigInt,
  pow10,
  safeBigInt,
  toSafeNumber,
} from "../helpers/assert.helper";
import quotient from "../helpers/quotient.helper";
import type { Kurus, Rate6 } from "../types/scaled";
import BASE_MINOR_DIGITS from "./base-minor-digits";

/** The two sides of `convert`. */
type ConvertOptions = {
  /** The rate of the amount's currency (`BASE_RATE` for lira). */
  fromRate: Rate6;
  /** The rate of the result's currency (`BASE_RATE` for lira). */
  toRate: Rate6;
  /** Minor-unit digits of the amount's currency. Default 2. */
  fromMinorDigits?: number;
  /** Minor-unit digits of the result's currency. Default 2. */
  toMinorDigits?: number;
};

/**
 * An amount from one currency to another through their lira rates, rounded once:
 * `round(amount × fromRate × 10^toD / (toRate × 10^fromD))`. A cash desk in lira paying an account
 * in dollars, or the other way round, takes the account's amount from here.
 */
const convert = (
  amount: Kurus,
  {
    fromRate,
    toRate,
    fromMinorDigits = BASE_MINOR_DIGITS,
    toMinorDigits = BASE_MINOR_DIGITS,
  }: ConvertOptions
): Kurus => {
  const fromDigits = checkMinorDigits("convert", fromMinorDigits);
  const toDigits = checkMinorDigits("convert", toMinorDigits);
  return toSafeNumber(
    "convert",
    quotient(
      safeBigInt("convert", "amount", amount) *
        positiveBigInt("convert", "fromRate", fromRate) *
        pow10(toDigits),
      positiveBigInt("convert", "toRate", toRate) * pow10(fromDigits),
      "halfAwayFromZero"
    )
  ) as Kurus;
};

export type { ConvertOptions };
export default convert;
