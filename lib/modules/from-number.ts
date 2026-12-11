import {
  describeValue,
  roundingMode,
  scaleDigits,
  toSafeNumber,
} from "../helpers/assert.helper";
import atScale from "../helpers/at-scale.helper";
import type { RoundingOptions } from "../types/options";

// What String() writes for a finite double: "-12.5", "1e+21", "1.5e-7".
const NUMBER_TEXT = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]\d+))?$/;

/**
 * A double from outside (a spreadsheet cell, a provider's JSON) as a scaled integer, read from
 * its shortest decimal form, so `0.1` is one tenth and not the double's binary expansion; digits
 * past the scale are rounded. A TypeError for NaN and the infinities, a RangeError past the safe
 * integer range.
 */
const fromNumber = (
  value: number,
  scale: number,
  { mode = "halfAwayFromZero" }: RoundingOptions = {}
): number => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new TypeError(
      `fromNumber: value must be a finite number, received ${describeValue(value)}`
    );
  }
  const places = scaleDigits("fromNumber", "scale", scale);
  const rounding = roundingMode("fromNumber", mode);
  // String() of a finite double always matches: digits, an optional fraction and exponent.
  const [, sign, whole, fraction = "", exponent = "0"] = NUMBER_TEXT.exec(
    String(value)
  ) as RegExpExecArray;
  const { value: scaled } = atScale(
    sign === "-",
    `${whole as string}${fraction}`,
    Number(exponent) - fraction.length,
    places,
    rounding
  );
  return toSafeNumber("fromNumber", scaled);
};

export default fromNumber;
