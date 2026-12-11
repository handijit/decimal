import { describe, expect, test } from "vitest";

import fromNumber from "../lib/modules/from-number";
import type { RoundingMode } from "../lib/types/scaled";

describe("fromNumber", () => {
  test("should read a double from its shortest decimal form", () => {
    expect(fromNumber(0.1, 2)).toBe(10);
    expect(fromNumber(0.1 + 0.2, 2)).toBe(30);
    expect(fromNumber(1234.56, 2)).toBe(123_456);
    // Math.round(1.005 * 100) is 100: the double 1.005 is slightly below it. Its text is 1.005.
    expect(Math.round(1.005 * 100)).toBe(100);
    expect(fromNumber(1.005, 2)).toBe(101);
    expect(fromNumber(7, 4)).toBe(70_000);
  });

  test("should round half away from zero by default, half to even when asked", () => {
    expect(fromNumber(12.5, 0)).toBe(13);
    expect(fromNumber(-12.5, 0)).toBe(-13);
    expect(fromNumber(12.5, 0, { mode: "halfEven" })).toBe(12);
    expect(fromNumber(13.5, 0, { mode: "halfEven" })).toBe(14);
    expect(fromNumber(-12.5, 0, { mode: "halfEven" })).toBe(-12);
  });

  test("should read the exponent forms String() writes", () => {
    expect(fromNumber(1.5e-7, 7)).toBe(2);
    expect(fromNumber(1.5e-7, 8)).toBe(15);
    expect(fromNumber(-1e-7, 7)).toBe(-1);
    expect(fromNumber(1e-7, 6)).toBe(0);
    expect(fromNumber(5e-324, 20)).toBe(0);
    expect(fromNumber(4.5e15, 0)).toBe(4_500_000_000_000_000);
    expect(fromNumber(Number.MAX_SAFE_INTEGER, 0)).toBe(
      Number.MAX_SAFE_INTEGER
    );
  });

  test("should give 0, not -0", () => {
    expect(Object.is(fromNumber(-0, 2), 0)).toBe(true);
    expect(Object.is(fromNumber(-0.001, 2), 0)).toBe(true);
  });

  test("should throw a TypeError for NaN, the infinities and non-numbers", () => {
    expect(() => fromNumber(Number.NaN, 2)).toThrow(
      new TypeError("fromNumber: value must be a finite number, received NaN")
    );
    expect(() => fromNumber(Number.POSITIVE_INFINITY, 2)).toThrow(
      "fromNumber: value must be a finite number, received Infinity"
    );
    expect(() => fromNumber(Number.NEGATIVE_INFINITY, 2)).toThrow(
      "fromNumber: value must be a finite number, received -Infinity"
    );
    expect(() => fromNumber("1" as unknown as number, 2)).toThrow(
      "fromNumber: value must be a finite number, received string"
    );
    expect(() => fromNumber(1n as unknown as number, 2)).toThrow(
      "fromNumber: value must be a finite number, received bigint"
    );
    expect(() => fromNumber(1, 0.5)).toThrow(
      new TypeError("fromNumber: scale must be a whole number, received 0.5")
    );
  });

  test("should throw a RangeError for a scale outside 0 to 20, an unknown mode or a result past the safe range", () => {
    expect(() => fromNumber(1, 21)).toThrow(
      new RangeError("fromNumber: scale must be between 0 and 20, received 21")
    );
    expect(() => fromNumber(1, 2, { mode: "floor" as RoundingMode })).toThrow(
      RangeError
    );
    expect(() => fromNumber(1e21, 0)).toThrow(
      new RangeError(
        "fromNumber: the result 1000000000000000000000 is outside the safe integer range"
      )
    );
    expect(() => fromNumber(Number.MAX_VALUE, 0)).toThrow(RangeError);
    expect(() => fromNumber(-9_007_199_254_740_992, 0)).toThrow(RangeError);
  });
});
