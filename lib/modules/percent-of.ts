import { safeBigInt, toSafeNumber } from "../helpers/assert.helper";
import quotient from "../helpers/quotient.helper";
import type { Kurus, Pct2, Price4 } from "../types/scaled";

// A whole in hundredths of a percent.
const PCT2_WHOLE = 10_000n;

/**
 * `rate` percent of an amount or a unit price, in the same scale: `round(value × pct2 / 10⁴)`
 * (%20 of 1.129,50 TL is 225,90 TL). A negative value gives a negative share.
 */
const percentOf = <T extends Kurus | Price4>(value: T, rate: Pct2): T =>
  toSafeNumber(
    "percentOf",
    quotient(
      safeBigInt("percentOf", "value", value) *
        safeBigInt("percentOf", "rate", rate),
      PCT2_WHOLE,
      "halfAwayFromZero"
    )
  ) as T;

export default percentOf;
