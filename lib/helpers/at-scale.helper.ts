import type { RoundingMode } from "../types/scaled";
import { pow10 } from "./assert.helper";
import quotient from "./quotient.helper";

/** A scaled value and whether reaching the scale left it unchanged. */
type AtScale = { value: bigint; exact: boolean };

/** `±digits × 10^exponent` at `scale`, rounded once when the scale cuts digits off. */
const atScale = (
  negative: boolean,
  digitText: string,
  exponent: number,
  scale: number,
  mode: RoundingMode
): AtScale => {
  const magnitude = BigInt(digitText);
  const units = negative ? -magnitude : magnitude;
  const shift = exponent + scale;
  if (shift >= 0) return { value: units * pow10(shift), exact: true };
  const divisor = pow10(-shift);
  const value = quotient(units, divisor, mode);
  return { value, exact: value * divisor === units };
};

export type { AtScale };
export default atScale;
