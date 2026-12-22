import { describe, expect, test } from "vitest";

import ratioOf from "../lib/modules/ratio-of";
import type { Kurus, Price4, Ratio6 } from "../lib/types/scaled";
import { NON_SAFE_INTEGERS } from "./support/non-integers";

const k = (value: number): Kurus => value as Kurus;
const r = (value: number): Ratio6 => value as Ratio6;

describe("ratioOf", () => {
  test("should multiply by the ratio in the value's own scale, rounded once", () => {
    // 1.000,00 TL times 1,234567 is 1.234,567 → 1.234,57 TL.
    expect(ratioOf(k(100_000), r(1_234_567))).toBe(123_457);
    expect(ratioOf(k(-100_000), r(1_234_567))).toBe(-123_457);
    expect(ratioOf(123_456 as Price4, r(500_000))).toBe(61_728);
    expect(ratioOf(k(1), r(500_000))).toBe(1);
    expect(ratioOf(k(1), r(499_999))).toBe(0);
    expect(Object.is(ratioOf(k(-1), r(1)), 0)).toBe(true);
  });

  test("should stay exact where the product passes the safe range", () => {
    expect(ratioOf(k(Number.MAX_SAFE_INTEGER), r(1_000_000))).toBe(
      Number.MAX_SAFE_INTEGER
    );
  });

  test("should check its arguments and its result", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => ratioOf(value as Kurus, r(1))).toThrow(TypeError);
      expect(() => ratioOf(k(1), value as Ratio6)).toThrow(TypeError);
    }
    expect(() => ratioOf(k(1), r(0.5))).toThrow(
      new TypeError("ratioOf: ratio must be a safe integer, received 0.5")
    );
    expect(() => ratioOf(k(Number.MAX_SAFE_INTEGER), r(2_000_000))).toThrow(
      /^ratioOf: the result \d+ is outside the safe integer range$/
    );
  });
});
