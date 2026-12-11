import {
  MAX_MINOR_DIGITS,
  MAX_SAFE,
  MAX_SCALE,
} from "../constants/limits.constants";
import type { RoundingMode } from "../types/scaled";

/** A value as an error message shows it: numbers as written, anything else by its type. */
const describeValue = (value: unknown): string =>
  typeof value === "number" ? String(value) : typeof value;

/** Throws unless `value` is a safe integer; returns it as a BigInt for the arithmetic. */
const safeBigInt = (caller: string, name: string, value: unknown): bigint => {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new TypeError(
      `${caller}: ${name} must be a safe integer, received ${describeValue(value)}`
    );
  }
  return BigInt(value);
};

/** Throws unless `value` is a safe integer above zero; returns it as a BigInt. */
const positiveBigInt = (
  caller: string,
  name: string,
  value: unknown
): bigint => {
  const big = safeBigInt(caller, name, value);
  if (big <= 0n) {
    throw new RangeError(
      `${caller}: ${name} must be above zero, received ${describeValue(value)}`
    );
  }
  return big;
};

/** Throws unless `value` is a whole number of digits between 0 and `max`. */
const digits = (
  caller: string,
  name: string,
  value: unknown,
  max: number
): number => {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new TypeError(
      `${caller}: ${name} must be a whole number, received ${describeValue(value)}`
    );
  }
  if (value < 0 || value > max) {
    throw new RangeError(
      `${caller}: ${name} must be between 0 and ${String(max)}, received ${String(value)}`
    );
  }
  return value;
};

/** A scale, 0 to 20 decimal digits. */
const scaleDigits = (caller: string, name: string, value: unknown): number =>
  digits(caller, name, value, MAX_SCALE);

/** A currency's minor-unit digits, 0 to 8. */
const minorDigits = (caller: string, value: unknown): number =>
  digits(caller, "minorDigits", value, MAX_MINOR_DIGITS);

/** Throws unless `mode` is a rounding mode. A misspelt mode must not round the other way. */
const roundingMode = (caller: string, mode: unknown): RoundingMode => {
  if (mode !== "halfAwayFromZero" && mode !== "halfEven") {
    throw new RangeError(
      `${caller}: mode must be "halfAwayFromZero" or "halfEven", received ${String(mode)}`
    );
  }
  return mode;
};

/** A result as a number; a RangeError when it is past the safe integer range. */
const toSafeNumber = (caller: string, value: bigint): number => {
  if (value > MAX_SAFE || value < -MAX_SAFE) {
    throw new RangeError(
      `${caller}: the result ${String(value)} is outside the safe integer range`
    );
  }
  return Number(value);
};

/** 10 to the power of `exponent`, a non-negative whole number. */
const pow10 = (exponent: number): bigint => 10n ** BigInt(exponent);

export {
  describeValue,
  digits,
  minorDigits,
  positiveBigInt,
  pow10,
  roundingMode,
  safeBigInt,
  scaleDigits,
  toSafeNumber,
};
