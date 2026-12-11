// Internal: no entry exports it yet; the tests measure it.
import type { RoundingOptions } from "../types/options";
import type { Rational } from "../types/rational";
import {
  pow10,
  roundingMode,
  scaleDigits,
  toSafeNumber,
} from "./assert.helper";
import quotient from "./quotient.helper";
import { checkRational, greatestCommonDivisor } from "./rational.helper";

/**
 * Exact values rounded together to scaled integers by the largest remainder, so that they add up
 * to their total rounded once: the total is rounded (half away from zero, or half to even when
 * asked) and each value keeps its whole part (towards zero); the units left between the whole
 * parts and the rounded total go one each, away from zero, to the values on the total's side with
 * the largest fractions, the first of equals. Each result is its exact value's floor or ceiling,
 * never a unit or more away from it, however many values there are; a value without a fraction is
 * never moved. A staff member's commission lines, exact until their period total: 1/3 + 1/3 + 1/3
 * kuruş is `[1, 0, 0]`, 0,005 TL twice at scale 2 is `[1, 0]` (the total 0,01).
 *
 * `allocate` is the other split: it divides a stored total by weights and hands the units left
 * over to the shares in the order its mode names. An empty list is `[]`. A RangeError when a result is
 * past the safe integer range.
 */
const roundTogether = (
  values: readonly Rational[],
  scale: number,
  { mode = "halfAwayFromZero" }: RoundingOptions = {}
): number[] => {
  const caller = "roundTogether";
  if (!Array.isArray(values)) {
    throw new TypeError(`${caller}: values must be a list`);
  }
  const factor = pow10(scaleDigits(caller, "scale", scale));
  const rounding = roundingMode(caller, mode);
  // Array.from, not map: a hole in a sparse list is read as undefined and refused, instead of
  // being skipped and handed back as a hole.
  const exact = Array.from(values, (value: unknown, index) =>
    checkRational(caller, `values[${String(index)}]`, value)
  );

  // The exact total over the least common denominator, rounded once.
  const denominator = exact.reduce(
    (common, { denominator: next }) =>
      (common / greatestCommonDivisor(common, next)) * next,
    1n
  );
  const numerator = exact.reduce(
    (total, value) =>
      total + value.numerator * (denominator / value.denominator),
    0n
  );
  const target = quotient(numerator * factor, denominator, rounding);

  // BigInt division truncates towards zero: each value's whole part.
  const result = exact.map(
    (value) => (value.numerator * factor) / value.denominator
  );
  let left = result.reduce((rest, whole) => rest - whole, target);
  const step = left < 0n ? -1n : 1n;

  // The values with a fraction on the total's side, largest fraction first. Their fractions add
  // up to more than |left| − 1, so there are at least |left| of them.
  const order = exact
    .map((value, index) => {
      const scaled = value.numerator * factor;
      const remainder = scaled - (result[index] as bigint) * value.denominator;
      return {
        index,
        remainder: remainder < 0n ? -remainder : remainder,
        denominator: value.denominator,
        side: scaled < 0n ? -1n : 1n,
      };
    })
    .filter((item) => item.remainder > 0n && item.side === step)
    .sort((a, b) => {
      const larger = a.remainder * b.denominator - b.remainder * a.denominator;
      if (larger === 0n) return a.index - b.index;
      return larger > 0n ? -1 : 1;
    });
  for (const item of order) {
    if (left === 0n) break;
    result[item.index] = (result[item.index] as bigint) + step;
    left -= step;
  }

  return result.map((value) => toSafeNumber(caller, value));
};

export default roundTogether;
