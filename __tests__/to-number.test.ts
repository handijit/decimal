import { describe, expect, test } from "vitest";

import toNumber from "../lib/modules/to-number";

describe("toNumber", () => {
  test("should give the nearest double through the exact text", () => {
    expect(toNumber(123_456, 2)).toBe(1234.56);
    expect(toNumber(-5, 2)).toBe(-0.05);
    expect(toNumber(1, 20)).toBe(1e-20);
    expect(toNumber(12_345_678_901_234, 2)).toBe(123_456_789_012.34);
    expect(toNumber(Number.MAX_SAFE_INTEGER, 0)).toBe(Number.MAX_SAFE_INTEGER);
    expect(toNumber(7, 2)).toBe(0.07);
  });

  test("should give 0, not -0", () => {
    expect(Object.is(toNumber(-0, 2), 0)).toBe(true);
    expect(Object.is(toNumber(0, 0), 0)).toBe(true);
  });

  test("should throw for a value or scale toDecimalText refuses", () => {
    expect(() => toNumber(Number.NaN, 2)).toThrow(TypeError);
    expect(() => toNumber(1, 21)).toThrow(RangeError);
  });
});
