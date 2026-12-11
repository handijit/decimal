import { QTY_PRICE_FACTOR } from "../constants/factors.constants";
import {
  minorDigits as checkMinorDigits,
  pow10,
  safeBigInt,
  toSafeNumber,
} from "../helpers/assert.helper";
import quotient from "../helpers/quotient.helper";
import type { CurrencyOptions } from "../types/options";
import type { Kurus, Price4, Qty4 } from "../types/scaled";
import BASE_MINOR_DIGITS from "./base-minor-digits";

/**
 * A line's amount: `qty4 × price4 × 10^d / 10⁸`, rounded half away from zero (2,5 kg × 12,3456 TL
 * is 30,86 TL). `d` is the minor-unit digits of the price's currency.
 */
const lineAmount = (
  qty: Qty4,
  price: Price4,
  { minorDigits = BASE_MINOR_DIGITS }: CurrencyOptions = {}
): Kurus => {
  const d = checkMinorDigits("lineAmount", minorDigits);
  const product =
    safeBigInt("lineAmount", "qty", qty) *
    safeBigInt("lineAmount", "price", price) *
    pow10(d);
  return toSafeNumber(
    "lineAmount",
    quotient(product, QTY_PRICE_FACTOR, "halfAwayFromZero")
  ) as Kurus;
};

export default lineAmount;
