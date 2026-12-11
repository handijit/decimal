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
 * The unit price behind an amount and a quantity, the line formula backwards: 30,86 TL for 2,5 kg
 * is 12,3440 TL. A RangeError for a zero quantity.
 */
const unitPrice = (
  amount: Kurus,
  qty: Qty4,
  { minorDigits = BASE_MINOR_DIGITS }: CurrencyOptions = {}
): Price4 => {
  const d = checkMinorDigits("unitPrice", minorDigits);
  const units = safeBigInt("unitPrice", "qty", qty);
  if (units === 0n) throw new RangeError("unitPrice: the quantity is zero");
  return toSafeNumber(
    "unitPrice",
    quotient(
      safeBigInt("unitPrice", "amount", amount) * QTY_PRICE_FACTOR,
      units * pow10(d),
      "halfAwayFromZero"
    )
  ) as Price4;
};

export default unitPrice;
