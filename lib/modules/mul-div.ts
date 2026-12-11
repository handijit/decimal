import {
  roundingMode,
  safeBigInt,
  toSafeNumber,
} from "../helpers/assert.helper";
import quotient from "../helpers/quotient.helper";
import type { RoundingOptions } from "../types/options";

/**
 * `a × b ÷ divisor`, rounded once, on the exact product: the product is taken as a BigInt, where
 * a billion lira in kuruş times a six-decimal rate would already have lost digits as a double.
 * A RangeError when the result is past the safe integer range.
 */
const mulDiv = (
  a: number,
  b: number,
  divisor: number,
  { mode = "halfAwayFromZero" }: RoundingOptions = {}
): number => {
  const product = safeBigInt("mulDiv", "a", a) * safeBigInt("mulDiv", "b", b);
  const scale = safeBigInt("mulDiv", "divisor", divisor);
  if (scale === 0n) throw new RangeError("mulDiv: the divisor is zero");
  return toSafeNumber(
    "mulDiv",
    quotient(product, scale, roundingMode("mulDiv", mode))
  );
};

export default mulDiv;
