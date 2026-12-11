import { BASE_FACTOR, RATE_FACTOR } from "../constants/factors.constants";
import {
  minorDigits as checkMinorDigits,
  positiveBigInt,
  pow10,
  safeBigInt,
  toSafeNumber,
} from "../helpers/assert.helper";
import quotient from "../helpers/quotient.helper";
import type { CurrencyOptions } from "../types/options";
import type { Kurus, Rate6 } from "../types/scaled";
import BASE_MINOR_DIGITS from "./base-minor-digits";

/**
 * A lira amount in a foreign currency at `rate`, the other way round:
 * `round(amountBase × 10^(6 + d) / (rate6 × 10²))`.
 */
const fromBase = (
  amountBase: Kurus,
  rate: Rate6,
  { minorDigits = BASE_MINOR_DIGITS }: CurrencyOptions = {}
): Kurus => {
  const d = checkMinorDigits("fromBase", minorDigits);
  return toSafeNumber(
    "fromBase",
    quotient(
      safeBigInt("fromBase", "amountBase", amountBase) * RATE_FACTOR * pow10(d),
      positiveBigInt("fromBase", "rate", rate) * BASE_FACTOR,
      "halfAwayFromZero"
    )
  ) as Kurus;
};

export default fromBase;
