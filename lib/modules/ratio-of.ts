import { safeBigInt, toSafeNumber } from "../helpers/assert.helper";
import quotient from "../helpers/quotient.helper";
import type { Kurus, Price4, Ratio6 } from "../types/scaled";

// The ratio 1 in millionths.
const RATIO_ONE = 1_000_000n;

/**
 * An amount or a unit price times a ratio: `round(value × ratio / 10⁶)` (a price adjustment
 * ratio of 1,234567 on 1.000,00 TL is 1.234,57 TL). Multiply once: a ratio of a ratio is `mulDiv`.
 */
const ratioOf = <T extends Kurus | Price4>(value: T, ratio: Ratio6): T =>
  toSafeNumber(
    "ratioOf",
    quotient(
      safeBigInt("ratioOf", "value", value) *
        safeBigInt("ratioOf", "ratio", ratio),
      RATIO_ONE,
      "halfAwayFromZero"
    )
  ) as T;

export default ratioOf;
