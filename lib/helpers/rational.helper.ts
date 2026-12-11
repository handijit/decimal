// Internal: no entry exports these yet; the tests measure them.
import type { RoundingOptions } from "../types/options";
import type { Rational, RationalOptions } from "../types/rational";
import {
  describeValue,
  pow10,
  roundingMode,
  safeBigInt,
  scaleDigits,
  toSafeNumber,
} from "./assert.helper";
import quotient from "./quotient.helper";

/** The default bound of a part, far past any amount a program stores. */
const DEFAULT_LIMIT = 1n << 512n;

const magnitude = (value: bigint): bigint => (value < 0n ? -value : value);

const greatestCommonDivisor = (left: bigint, right: bigint): bigint => {
  let a = magnitude(left);
  let b = magnitude(right);
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
};

/** Throws unless `value` is a fraction with BigInt parts and a denominator above zero. */
const checkRational = (
  caller: string,
  name: string,
  value: unknown
): Rational => {
  const candidate = value as Partial<Rational> | null;
  if (
    typeof value !== "object" ||
    candidate === null ||
    typeof candidate.numerator !== "bigint" ||
    typeof candidate.denominator !== "bigint"
  ) {
    throw new TypeError(
      `${caller}: ${name} must be a Rational with BigInt parts, received ${describeValue(value)}`
    );
  }
  if (candidate.denominator <= 0n) {
    throw new RangeError(
      `${caller}: ${name}'s denominator must be above zero, received ${String(candidate.denominator)}`
    );
  }
  return candidate as Rational;
};

/** The limit of the options, checked. */
const partLimit = (caller: string, options: RationalOptions): bigint => {
  const { limit = DEFAULT_LIMIT } = options;
  if (typeof limit !== "bigint") {
    throw new TypeError(
      `${caller}: limit must be a BigInt, received ${describeValue(limit)}`
    );
  }
  if (limit <= 1n) {
    throw new RangeError(
      `${caller}: limit must be above one, received ${String(limit)}`
    );
  }
  return limit;
};

/** `numerator / denominator` in lowest terms, denominator above zero (not zero on entry). */
const reduce = (
  caller: string,
  numerator: bigint,
  denominator: bigint,
  limit: bigint
): Rational => {
  const sign = denominator < 0n ? -1n : 1n;
  const divisor = greatestCommonDivisor(numerator, denominator);
  const top = (sign * numerator) / divisor;
  const bottom = (sign * denominator) / divisor;
  if (magnitude(top) >= limit || bottom >= limit) {
    throw new RangeError(
      `${caller}: a part of the result is past the limit of ${String(limit)}`
    );
  }
  return { numerator: top, denominator: bottom };
};

/** `numerator / denominator` as an exact fraction, in lowest terms. A RangeError for a zero denominator. */
const rational = (
  numerator: bigint,
  denominator = 1n,
  options: RationalOptions = {}
): Rational => {
  if (typeof numerator !== "bigint" || typeof denominator !== "bigint") {
    throw new TypeError(
      `rational: expected BigInts, received ${describeValue(numerator)} and ${describeValue(denominator)}`
    );
  }
  if (denominator === 0n) {
    throw new RangeError("rational: the denominator is zero");
  }
  return reduce(
    "rational",
    numerator,
    denominator,
    partLimit("rational", options)
  );
};

/** A stored scaled integer as the number it stands for: `123456` at scale 2 is 1234,56. */
const rationalFromScaled = (
  value: number,
  scale: number,
  options: RationalOptions = {}
): Rational => {
  const caller = "rationalFromScaled";
  const units = safeBigInt(caller, "value", value);
  const digits = scaleDigits(caller, "scale", scale);
  return reduce(caller, units, pow10(digits), partLimit(caller, options));
};

/**
 * Decimal digits, an optional sign first, with the last `fractionDigits` of them after the
 * point: `"125"` with 1 is 12,5, `"-5"` with 2 is -0,05. Any length, up to the limit.
 */
const rationalFromDigits = (
  digits: string,
  fractionDigits: number,
  options: RationalOptions = {}
): Rational => {
  const caller = "rationalFromDigits";
  if (typeof digits !== "string" || !/^[+-]?\d+$/.test(digits)) {
    throw new TypeError(
      `${caller}: digits must be decimal digits with an optional sign, received ${describeValue(digits)}`
    );
  }
  const scale = scaleDigits(caller, "fractionDigits", fractionDigits);
  return reduce(
    caller,
    BigInt(digits),
    pow10(scale),
    partLimit(caller, options)
  );
};

/** `left + right`, exact. */
const addRational = (
  left: Rational,
  right: Rational,
  options: RationalOptions = {}
): Rational => {
  const caller = "addRational";
  const a = checkRational(caller, "left", left);
  const b = checkRational(caller, "right", right);
  return reduce(
    caller,
    a.numerator * b.denominator + b.numerator * a.denominator,
    a.denominator * b.denominator,
    partLimit(caller, options)
  );
};

/** `left − right`, exact. */
const subtractRational = (
  left: Rational,
  right: Rational,
  options: RationalOptions = {}
): Rational => {
  const caller = "subtractRational";
  const a = checkRational(caller, "left", left);
  const b = checkRational(caller, "right", right);
  return reduce(
    caller,
    a.numerator * b.denominator - b.numerator * a.denominator,
    a.denominator * b.denominator,
    partLimit(caller, options)
  );
};

/** `left × right`, exact. */
const multiplyRational = (
  left: Rational,
  right: Rational,
  options: RationalOptions = {}
): Rational => {
  const caller = "multiplyRational";
  const a = checkRational(caller, "left", left);
  const b = checkRational(caller, "right", right);
  return reduce(
    caller,
    a.numerator * b.numerator,
    a.denominator * b.denominator,
    partLimit(caller, options)
  );
};

/** `left ÷ right`, exact. A RangeError when `right` is zero. */
const divideRational = (
  left: Rational,
  right: Rational,
  options: RationalOptions = {}
): Rational => {
  const caller = "divideRational";
  const a = checkRational(caller, "left", left);
  const b = checkRational(caller, "right", right);
  if (b.numerator === 0n) throw new RangeError(`${caller}: right is zero`);
  return reduce(
    caller,
    a.numerator * b.denominator,
    a.denominator * b.numerator,
    partLimit(caller, options)
  );
};

/** -1, 0 or 1 as `left` is below, equal to or above `right`. */
const compareRational = (left: Rational, right: Rational): -1 | 0 | 1 => {
  const a = checkRational("compareRational", "left", left);
  const b = checkRational("compareRational", "right", right);
  const difference = a.numerator * b.denominator - b.numerator * a.denominator;
  if (difference === 0n) return 0;
  return difference < 0n ? -1 : 1;
};

/**
 * The fraction as a scaled integer, rounded once with `divideRounded`'s rule (half away from
 * zero, or half to even when asked): 1/3 at scale 2 is `33`, 2/3 is `67`. A RangeError when the
 * result is past the safe integer range.
 */
const rationalToScaled = (
  value: Rational,
  scale: number,
  { mode = "halfAwayFromZero" }: RoundingOptions = {}
): number => {
  const caller = "rationalToScaled";
  const exact = checkRational(caller, "value", value);
  const digits = scaleDigits(caller, "scale", scale);
  const rounding = roundingMode(caller, mode);
  return toSafeNumber(
    caller,
    quotient(exact.numerator * pow10(digits), exact.denominator, rounding)
  );
};

export {
  addRational,
  checkRational,
  compareRational,
  divideRational,
  greatestCommonDivisor,
  multiplyRational,
  rational,
  rationalFromDigits,
  rationalFromScaled,
  rationalToScaled,
  subtractRational,
};
