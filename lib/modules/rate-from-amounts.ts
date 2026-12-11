import { BASE_FACTOR, RATE_FACTOR } from "../constants/factors.constants";
import {
  minorDigits as checkMinorDigits,
  pow10,
  safeBigInt,
  toSafeNumber,
} from "../helpers/assert.helper";
import quotient from "../helpers/quotient.helper";
import type { CurrencyOptions } from "../types/options";
import type { Kurus, Rate6 } from "../types/scaled";
import BASE_MINOR_DIGITS from "./base-minor-digits";

/**
 * The rate that turns a foreign amount into its lira amount: 40.000,00 TL for 1.000,00 USD is
 * 40,000000. A RangeError when the amounts do not give a rate above zero (a zero amount, or two
 * amounts of opposite signs).
 */
const rateFromAmounts = (
  amountBase: Kurus,
  amount: Kurus,
  { minorDigits = BASE_MINOR_DIGITS }: CurrencyOptions = {}
): Rate6 => {
  const d = checkMinorDigits("rateFromAmounts", minorDigits);
  const foreign = safeBigInt("rateFromAmounts", "amount", amount);
  const base = safeBigInt("rateFromAmounts", "amountBase", amountBase);
  const rate =
    foreign === 0n
      ? 0n
      : quotient(
          base * RATE_FACTOR * pow10(d),
          foreign * BASE_FACTOR,
          "halfAwayFromZero"
        );
  if (rate <= 0n) {
    throw new RangeError(
      `rateFromAmounts: ${String(amountBase)} for ${String(amount)} gives no rate above zero`
    );
  }
  return toSafeNumber("rateFromAmounts", rate) as Rate6;
};

export default rateFromAmounts;
