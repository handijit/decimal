import { describeValue, roundingMode } from "../helpers/assert.helper";
import quotient from "../helpers/quotient.helper";
import type { RoundingOptions } from "../types/options";

/**
 * `numerator / denominator` as an integer, rounded half away from zero (the contract's rule) or,
 * when asked, half to even. Exact for any size: both are BigInts.
 */
const divideRounded = (
  numerator: bigint,
  denominator: bigint,
  { mode = "halfAwayFromZero" }: RoundingOptions = {}
): bigint => {
  if (typeof numerator !== "bigint" || typeof denominator !== "bigint") {
    throw new TypeError(
      `divideRounded: expected two BigInts, received ${describeValue(numerator)} and ${describeValue(denominator)}`
    );
  }
  if (denominator === 0n) {
    throw new RangeError("divideRounded: the denominator is zero");
  }
  return quotient(numerator, denominator, roundingMode("divideRounded", mode));
};

export default divideRounded;
