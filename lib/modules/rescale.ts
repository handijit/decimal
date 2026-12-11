import {
  pow10,
  roundingMode,
  safeBigInt,
  scaleDigits,
  toSafeNumber,
} from "../helpers/assert.helper";
import quotient from "../helpers/quotient.helper";
import type { RoundingOptions } from "../types/options";

/**
 * A scaled integer at another scale: more digits are exact, fewer are rounded (a quantity of
 * 2,34567 kg in `Qty4` is `23457`; shown with the kilogram's three decimals it is `2346`, 2,346).
 * A RangeError when the result is past the safe integer range.
 */
const rescale = (
  value: number,
  fromScale: number,
  toScale: number,
  { mode = "halfAwayFromZero" }: RoundingOptions = {}
): number => {
  const units = safeBigInt("rescale", "value", value);
  const from = scaleDigits("rescale", "fromScale", fromScale);
  const to = scaleDigits("rescale", "toScale", toScale);
  const rounding = roundingMode("rescale", mode);
  return toSafeNumber(
    "rescale",
    to >= from
      ? units * pow10(to - from)
      : quotient(units, pow10(from - to), rounding)
  );
};

export default rescale;
