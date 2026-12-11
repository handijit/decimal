import { MAX_SAFE } from "../constants/limits.constants";
import { roundingMode, scaleDigits } from "../helpers/assert.helper";
import atScale from "../helpers/at-scale.helper";
import type { RoundingOptions } from "../types/options";

/** A parsed decimal text: the scaled integer, and whether digits past the scale were rounded. */
type ParsedDecimal = {
  /** The value at the requested scale. */
  value: number;
  /** True when the text had non-zero digits past the scale and the value was rounded. */
  rounded: boolean;
};

// Machine decimal text: an optional sign, digits, an optional point and fraction. No exponent, no
// grouping, no comma; a screen's Turkish input is normalised to this before it gets here.
const DECIMAL_TEXT = /^([+-]?)(\d*)(?:\.(\d*))?$/;

/**
 * Machine decimal text (`"12.5"`, `"-0.125"`, `"+3"`, `".5"`) as a scaled integer at `scale`,
 * without passing through a double. Digits past the scale are rounded (half away from zero unless
 * `mode` says otherwise) and `rounded` says so, for an import's "rounded" warning. `null` when the
 * text is not a decimal or its value is past the safe integer range.
 */
const parseDecimalText = (
  text: string,
  scale: number,
  { mode = "halfAwayFromZero" }: RoundingOptions = {}
): ParsedDecimal | null => {
  if (typeof text !== "string") {
    throw new TypeError(
      `parseDecimalText: text must be a string, received ${typeof text}`
    );
  }
  const places = scaleDigits("parseDecimalText", "scale", scale);
  const rounding = roundingMode("parseDecimalText", mode);
  const match = DECIMAL_TEXT.exec(text.trim());
  if (match === null) return null;
  const [, sign = "", whole = "", fraction = ""] = match;
  if (whole === "" && fraction === "") return null;
  const { value, exact } = atScale(
    sign === "-",
    whole + fraction,
    -fraction.length,
    places,
    rounding
  );
  if (value > MAX_SAFE || value < -MAX_SAFE) return null;
  return { value: Number(value), rounded: !exact };
};

export type { ParsedDecimal };
export default parseDecimalText;
