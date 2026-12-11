import { digits, safeBigInt, scaleDigits } from "../helpers/assert.helper";

/** Options of `toDecimalText`. */
type DecimalTextOptions = {
  /** Fraction digits kept even when they are trailing zeros, up to the scale. Default 0. */
  minFractionDigits?: number;
};

/**
 * A scaled integer as machine decimal text: `123456` at scale 2 is `"1234.56"`, `125000` at scale
 * 4 is `"12.5"`. Trailing zeros of the fraction are dropped down to `minFractionDigits` (a UBL
 * amount keeps 2: `"1234.50"`). No grouping, a point, `-` for negatives; display text for a locale
 * starts from this.
 */
const toDecimalText = (
  value: number,
  scale: number,
  { minFractionDigits = 0 }: DecimalTextOptions = {}
): string => {
  const units = safeBigInt("toDecimalText", "value", value);
  const places = scaleDigits("toDecimalText", "scale", scale);
  const kept = digits(
    "toDecimalText",
    "minFractionDigits",
    minFractionDigits,
    places
  );
  const text = (units < 0n ? -units : units)
    .toString()
    .padStart(places + 1, "0");
  const whole = text.slice(0, text.length - places);
  let fraction = text.slice(text.length - places);
  while (fraction.length > kept && fraction.endsWith("0")) {
    fraction = fraction.slice(0, -1);
  }
  const sign = units < 0n ? "-" : "";
  return fraction === "" ? `${sign}${whole}` : `${sign}${whole}.${fraction}`;
};

export type { DecimalTextOptions };
export default toDecimalText;
