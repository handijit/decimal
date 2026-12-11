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
 * An amount in a foreign currency, in lira kuruş at `rate`:
 * `round(amount × rate6 × 10² / 10^(6 + d))` (1.000,00 USD at 34,123456 is 34.123,46 TL). `d` is
 * the minor-unit digits of the foreign currency. The rate must be above zero.
 */
const toBase = (
  amount: Kurus,
  rate: Rate6,
  { minorDigits = BASE_MINOR_DIGITS }: CurrencyOptions = {}
): Kurus => {
  const d = checkMinorDigits("toBase", minorDigits);
  return toSafeNumber(
    "toBase",
    quotient(
      safeBigInt("toBase", "amount", amount) *
        positiveBigInt("toBase", "rate", rate) *
        BASE_FACTOR,
      RATE_FACTOR * pow10(d),
      "halfAwayFromZero"
    )
  ) as Kurus;
};

export default toBase;
