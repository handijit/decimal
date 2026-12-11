import type { ScaledInteger, ScaleKind } from "../types/scaled";
import { safeBigInt } from "./assert.helper";

/**
 * A raw number as a scaled type, through a check: a fraction, NaN or a value past the safe
 * integer range is a bug at its source, and it is reported there instead of being stored.
 */
const brand = <Kind extends ScaleKind>(
  caller: string,
  value: number
): ScaledInteger<Kind> => {
  safeBigInt(caller, "value", value);
  // -0 is a safe integer, but it is not a stored value: it would print as "-0" in places.
  return (value + 0) as ScaledInteger<Kind>;
};

export default brand;
