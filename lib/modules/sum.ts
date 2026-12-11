import { safeBigInt, toSafeNumber } from "../helpers/assert.helper";
import type { Widened } from "../types/scaled";

/**
 * The total of scaled integers of one kind, kept in that kind (`Kurus[]` adds up to a `Kurus`). A
 * RangeError when the total is past the safe integer range, where `+` would round silently.
 */
const sum = <T extends number>(values: readonly T[]): Widened<T> => {
  if (!Array.isArray(values)) {
    throw new TypeError("sum: expected a list of safe integers");
  }
  let total = 0n;
  // An index loop, not forEach: a hole in a sparse list is a missing value, and it must be
  // refused like `undefined` instead of being skipped as if it were zero.
  for (let index = 0; index < values.length; index += 1) {
    total += safeBigInt("sum", `values[${String(index)}]`, values[index]);
  }
  return toSafeNumber("sum", total) as Widened<T>;
};

export default sum;
