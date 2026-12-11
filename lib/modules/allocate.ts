import { safeBigInt, toSafeNumber } from "../helpers/assert.helper";
import type { AllocationMode, Widened } from "../types/scaled";

/**
 * Splits `total` in proportion to `weights` so that the shares add up to the total exactly. Each
 * share is its exact part with the fraction dropped (towards zero); the kuruş left over (fewer
 * than the shares that did not divide evenly) go one each to those shares, in the order `mode`
 * names in the call (the contract has the caller choose it every time):
 *
 * - `largestShare`: the largest weight first, the first of equals before the others (a discount
 *   at the bottom of a document spread over its lines);
 * - `lastShare`: the last share first, then the one before it (an instalment plan: 1.000,00 TL in
 *   three is 333,33 + 333,33 + 333,34).
 *
 * So every share is less than one kuruş from its exact part and on the total's side of zero, and
 * a share that divides evenly is exact. A single left-over kuruş, the usual case, goes to the
 * largest or the last share that does not divide evenly. Weights are safe integers, none below
 * zero and not all zero; a share of weight zero is zero.
 */
const allocate = <T extends number>(
  total: T,
  weights: readonly number[],
  mode: AllocationMode
): Widened<T>[] => {
  const amount = safeBigInt("allocate", "total", total);
  if (mode !== "largestShare" && mode !== "lastShare") {
    throw new RangeError(
      `allocate: mode must be "largestShare" or "lastShare", received ${String(mode)}`
    );
  }
  if (!Array.isArray(weights) || weights.length === 0) {
    throw new RangeError("allocate: weights must be a list of at least one");
  }

  // Array.from, not map: map skips the holes of a sparse list and would hand back a list with
  // holes; Array.from reads a hole as undefined, which the check refuses.
  const parts = Array.from(weights, (weight: unknown, index) => {
    const part = safeBigInt("allocate", `weights[${String(index)}]`, weight);
    if (part < 0n) {
      throw new RangeError(
        `allocate: weights[${String(index)}] is below zero (${String(weight)})`
      );
    }
    return part;
  });
  const whole = parts.reduce((sum, part) => sum + part, 0n);
  if (whole === 0n) throw new RangeError("allocate: every weight is zero");

  const sign = amount < 0n ? -1n : 1n;
  const magnitude = amount * sign;
  const shares = parts.map((part) => (magnitude * part) / whole);
  const uneven = parts
    .map((part, index) => ({ part, index }))
    .filter(({ part }) => (magnitude * part) % whole !== 0n);
  uneven.sort((a, b) =>
    mode === "lastShare"
      ? b.index - a.index
      : a.part === b.part
        ? a.index - b.index
        : a.part > b.part
          ? -1
          : 1
  );
  const leftOver = shares.reduce((rest, share) => rest - share, magnitude);
  uneven.slice(0, Number(leftOver)).forEach(({ index }) => {
    shares[index] = (shares[index] as bigint) + 1n;
  });

  return shares.map(
    (share) => toSafeNumber("allocate", share * sign) as Widened<T>
  );
};

export default allocate;
