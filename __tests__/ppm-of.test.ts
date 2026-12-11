import { describe, expect, test } from "vitest";

import ppmOf from "../lib/modules/ppm-of";
import type { Kurus, Ppm, Price4 } from "../lib/types/scaled";
import { NON_SAFE_INTEGERS } from "./support/non-integers";

const k = (value: number): Kurus => value as Kurus;
const ppm = (value: number): Ppm => value as Ppm;

describe("ppmOf", () => {
  test("should take parts per million in the value's own scale, rounded once", () => {
    // A POS commission of %1,7925 on 1.000,00 TL is 17,925 → 17,93 TL.
    expect(ppmOf(k(100_000), ppm(17_925))).toBe(1793);
    expect(ppmOf(k(-100_000), ppm(17_925))).toBe(-1793);
    expect(ppmOf(123_456 as Price4, ppm(500_000))).toBe(61_728);
    expect(ppmOf(k(1), ppm(500_000))).toBe(1);
    expect(ppmOf(k(1), ppm(499_999))).toBe(0);
    expect(Object.is(ppmOf(k(-1), ppm(1)), 0)).toBe(true);
  });

  test("should stay exact where the product passes the safe range", () => {
    expect(ppmOf(k(Number.MAX_SAFE_INTEGER), ppm(1_000_000))).toBe(
      Number.MAX_SAFE_INTEGER
    );
  });

  test("should check its arguments", () => {
    for (const value of NON_SAFE_INTEGERS) {
      expect(() => ppmOf(value as Kurus, ppm(1))).toThrow(TypeError);
      expect(() => ppmOf(k(1), value as Ppm)).toThrow(TypeError);
    }
    expect(() => ppmOf(k(1), ppm(Number.NEGATIVE_INFINITY))).toThrow(
      new TypeError("ppmOf: rate must be a safe integer, received -Infinity")
    );
  });

  test("should throw a RangeError for a share past the safe range", () => {
    expect(() => ppmOf(k(Number.MAX_SAFE_INTEGER), ppm(2_000_000))).toThrow(
      /^ppmOf: the result \d+ is outside the safe integer range$/
    );
  });
});
