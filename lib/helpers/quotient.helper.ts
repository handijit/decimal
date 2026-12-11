import type { RoundingMode } from "../types/scaled";

/**
 * `numerator / denominator` rounded to an integer, both already checked and the denominator not
 * zero. The one place in the package where a quotient is rounded: every formula ends here, once,
 * on its exact result.
 */
const quotient = (
  numerator: bigint,
  denominator: bigint,
  mode: RoundingMode
): bigint => {
  const negative = numerator < 0n !== denominator < 0n;
  const dividend = numerator < 0n ? -numerator : numerator;
  const divisor = denominator < 0n ? -denominator : denominator;
  let whole = dividend / divisor;
  const twiceRemainder = (dividend % divisor) * 2n;
  if (
    twiceRemainder > divisor ||
    (twiceRemainder === divisor &&
      (mode === "halfAwayFromZero" || whole % 2n === 1n))
  ) {
    whole += 1n;
  }
  return negative ? -whole : whole;
};

export default quotient;
