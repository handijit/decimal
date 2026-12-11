import { safeBigInt, toSafeNumber } from "../helpers/assert.helper";
import quotient from "../helpers/quotient.helper";
import type { Kurus, Ppm, Price4 } from "../types/scaled";

// A whole in parts per million.
const PPM_WHOLE = 1_000_000n;

/**
 * `rate` parts per million of an amount or a unit price: `round(value × ppm / 10⁶)` (a POS
 * commission of %1,7925 on 1.000,00 TL is 17,93 TL).
 */
const ppmOf = <T extends Kurus | Price4>(value: T, rate: Ppm): T =>
  toSafeNumber(
    "ppmOf",
    quotient(
      safeBigInt("ppmOf", "value", value) * safeBigInt("ppmOf", "rate", rate),
      PPM_WHOLE,
      "halfAwayFromZero"
    )
  ) as T;

export default ppmOf;
